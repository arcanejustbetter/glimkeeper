// Keeping the game up to date. The program carries one copy of the game inside it. When it opens it asks GitHub whether a newer one is out,
// fetches it, checks it, and keeps it beside the save. The program file itself never changes: only the game inside it is swapped.
// Nothing here can stop you playing: with no internet, or a download that is damaged, you simply play the copy you have.
package main

import (
	"archive/zip"
	"bytes"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"io/fs"
	"net/http"
	"os"
	"path/filepath"
	"regexp"
	"slices"
	"strings"
	"sync"
	"time"
)

// SHELL counts up whenever a new game needs something from this program that older copies of it do not have.
const SHELL = 1

const most = 64 << 20 // no update is ever bigger than this

type about struct {
	V     int64  `json:"v"`     // when it was made, as 202612260912
	Shell int    `json:"shell"` // the SHELL it needs
	From  string `json:"from"`  // owner/repository on GitHub, or nothing
}

// game is one whole copy of the game, held in memory
type game struct {
	about
	files map[string][]byte
}

func read(f fs.FS) (*game, error) {
	g, left := &game{files: map[string][]byte{}}, int64(most)
	err := fs.WalkDir(f, ".", func(p string, d fs.DirEntry, err error) error {
		if err != nil || d.IsDir() {
			return err
		}
		r, err := f.Open(p)
		if err != nil {
			return err
		}
		defer r.Close()
		b, err := io.ReadAll(io.LimitReader(r, left+1))
		if left -= int64(len(b)); err == nil && left < 0 {
			err = errors.New("too big")
		}
		g.files[p] = b
		return err
	})
	if err == nil {
		err = json.Unmarshal(g.files["version.json"], &g.about)
	}
	if err == nil && (g.V <= 0 || len(g.files["index.html"]) == 0 || len(g.files["js/game.js"]) == 0) {
		err = errors.New("not a whole game")
	}
	return g, err
}

func unzip(b []byte) (*game, error) {
	z, err := zip.NewReader(bytes.NewReader(b), int64(len(b)))
	if err != nil {
		return nil, err
	}
	return read(z)
}

type keeper struct {
	mu        sync.Mutex
	looking   sync.Mutex // one check at a time
	dir, base string
	now, next *game
	inside    *game  // the copy the program came with
	how       string // off, checking, current, offline, getting, ready, exe
	note      struct {
		V     int64   `json:"v"`     // the version in game.zip
		Tries int     `json:"tries"` // times it was opened before it was known to work
		Fine  bool    `json:"fine"`  // it has started properly at least once
		Bad   []int64 `json:"bad"`   // versions that did not start
	}
}

var repo = regexp.MustCompile(`^[A-Za-z0-9-]+/[A-Za-z0-9._-]+$`)

func newKeeper(dir string, inside *game) *keeper {
	k := &keeper{dir: filepath.Join(dir, "update"), now: inside, inside: inside, how: "off"}
	if b, err := os.ReadFile(k.at("state.json")); err == nil {
		json.Unmarshal(b, &k.note)
	}
	if !k.note.Fine && k.note.V > 0 && k.note.Tries >= 3 { // opened three times and never got going
		k.spoil()
	}
	if g := k.stored(); g != nil {
		k.now = g
		k.opened()
	}
	if repo.MatchString(k.now.From) {
		k.base = "https://github.com/" + k.now.From + "/releases/"
	}
	return k
}

func (k *keeper) at(name string) string { return filepath.Join(k.dir, name) }

func (k *keeper) save() {
	if b, err := json.Marshal(k.note); err == nil && os.MkdirAll(k.dir, 0o755) == nil {
		put(k.at("state.json"), b)
	}
}

// put writes a file whole or not at all
func put(file string, b []byte) error {
	if err := os.WriteFile(file+".new", b, 0o644); err != nil {
		return err
	}
	return os.Rename(file+".new", file)
}

// stored is the downloaded game, if there is one worth playing
func (k *keeper) stored() *game {
	b, err := os.ReadFile(k.at("game.zip"))
	if err != nil {
		return nil
	}
	g, err := unzip(b)
	if err != nil || g.V <= k.inside.V || g.Shell > SHELL || slices.Contains(k.note.Bad, g.V) {
		return nil
	}
	return g
}

func (k *keeper) opened() {
	if k.note.V != k.now.V {
		k.note.V, k.note.Tries, k.note.Fine = k.now.V, 0, false
	}
	if !k.note.Fine {
		k.note.Tries++
		k.save()
	}
}

// spoil throws away the downloaded game and goes back to the one before it
func (k *keeper) spoil() {
	k.note.Bad = append(k.note.Bad, k.note.V)
	if len(k.note.Bad) > 20 {
		k.note.Bad = k.note.Bad[1:]
	}
	os.Remove(k.at("game.zip"))
	os.Rename(k.at("before.zip"), k.at("game.zip"))
	k.note.V, k.note.Tries, k.note.Fine = 0, 0, false
	if g := k.stored(); g != nil { // only a game that had started properly is ever kept as the one before
		k.note.V, k.note.Fine = g.V, true
	}
	k.save()
}

func (k *keeper) current() *game { k.mu.Lock(); defer k.mu.Unlock(); return k.now }

func (k *keeper) say(how string) { k.mu.Lock(); k.how = how; k.mu.Unlock() }

// fine: the page says it started. bad: it says it did not
func (k *keeper) fine() {
	k.mu.Lock()
	defer k.mu.Unlock()
	if k.now != k.inside && !k.note.Fine && k.note.V == k.now.V {
		k.note.Fine = true
		k.save()
	}
}

func (k *keeper) bad() {
	k.mu.Lock()
	defer k.mu.Unlock()
	if k.now == k.inside || k.note.V != k.now.V {
		return
	}
	k.spoil()
	k.now = k.inside
	if g := k.stored(); g != nil {
		k.now = g
		k.opened()
	}
}

// take puts the waiting update into play. The page asks for this when nobody is in the middle of anything
func (k *keeper) take() bool {
	k.mu.Lock()
	defer k.mu.Unlock()
	if k.next == nil {
		return false
	}
	k.now, k.next, k.how = k.next, nil, "current"
	k.opened()
	return true
}

func fetch(url string, limit int64, patience time.Duration) ([]byte, error) {
	r, err := (&http.Client{Timeout: patience}).Get(url)
	if err != nil {
		return nil, err
	}
	defer r.Body.Close()
	if r.StatusCode != http.StatusOK {
		return nil, errors.New(r.Status)
	}
	b, err := io.ReadAll(io.LimitReader(r.Body, limit+1))
	if err == nil && int64(len(b)) > limit {
		err = errors.New("too big")
	}
	return b, err
}

func (k *keeper) check() {
	if k.base == "" || !k.looking.TryLock() {
		return
	}
	defer k.looking.Unlock()
	k.mu.Lock()
	have, waiting := k.now.V, k.next != nil
	if waiting {
		have = k.next.V
	}
	bad := slices.Clone(k.note.Bad)
	k.mu.Unlock()
	rest := func(how string) {
		if waiting {
			how = "ready"
		}
		k.say(how)
	}
	if !waiting {
		k.say("checking")
	}
	var out struct {
		about
		Sum string `json:"sha256"`
	}
	b, err := fetch(k.base+"latest/download/latest.json", 4096, 15*time.Second)
	if err != nil || json.Unmarshal(b, &out) != nil {
		rest("offline")
		return
	}
	if out.V <= have || slices.Contains(bad, out.V) {
		rest("current")
		return
	}
	if out.Shell > SHELL {
		rest("exe")
		return
	}
	k.say("getting")
	b, err = fetch(fmt.Sprintf("%sdownload/v%d/game.zip", k.base, out.V), most, 10*time.Minute)
	if err != nil {
		rest("offline")
		return
	}
	sum := sha256.Sum256(b)
	g, err := unzip(b)
	if !strings.EqualFold(hex.EncodeToString(sum[:]), out.Sum) || err != nil || g.V != out.V || g.Shell > SHELL {
		rest("offline") // damaged on the way. Try again later
		return
	}
	k.mu.Lock()
	defer k.mu.Unlock()
	if os.MkdirAll(k.dir, 0o755) == nil {
		if k.note.Fine {
			os.Remove(k.at("before.zip"))
			os.Rename(k.at("game.zip"), k.at("before.zip"))
		}
		if put(k.at("game.zip"), b) == nil {
			k.note.V, k.note.Tries, k.note.Fine = g.V, 0, false
			k.save()
		}
	}
	k.next, k.how = g, "ready"
}

// watch looks once when the program opens and then every few minutes
func (k *keeper) watch(every time.Duration) {
	for k.base != "" {
		k.check()
		time.Sleep(every)
	}
}
