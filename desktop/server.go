// Glimkeeper for the desktop. The whole game is packed inside the program; this part hands it to the window and keeps the save file.
package main

import (
	"bytes"
	"crypto/rand"
	"embed"
	"encoding/hex"
	"encoding/json"
	"io"
	"io/fs"
	"mime"
	"net"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"time"
)

//go:embed web
var packed embed.FS

type app struct {
	mu         sync.Mutex
	dir        string            // where the save lives
	store      map[string]string // exactly what the game keeps: the save and the options
	fullscreen func()
	browse     func(url string)
	own        bool // the program looks after full screen, not the browser
	full       bool
	game       *keeper
}

func newApp(dir string) *app {
	a := &app{dir: dir, store: map[string]string{}}
	for _, name := range []string{"save.json", "save.backup.json"} { // if the newest file was cut short, use the one before it
		if b, err := os.ReadFile(filepath.Join(dir, name)); err == nil && json.Unmarshal(b, &a.store) == nil && len(a.store) > 0 {
			break
		}
		a.store = map[string]string{}
	}
	files, _ := fs.Sub(packed, "web")
	inside, err := read(files)
	if err != nil {
		panic(err)
	}
	a.game = newKeeper(dir, inside)
	return a
}

func (a *app) write() error {
	b, err := json.MarshalIndent(a.store, "", " ")
	if err != nil {
		return err
	}
	if err := os.MkdirAll(a.dir, 0o755); err != nil {
		return err
	}
	file, next := filepath.Join(a.dir, "save.json"), filepath.Join(a.dir, "save.new.json")
	if err := os.WriteFile(next, b, 0o644); err != nil {
		return err
	}
	if old, err := os.ReadFile(file); err == nil && json.Valid(old) {
		_ = os.WriteFile(filepath.Join(a.dir, "save.backup.json"), old, 0o644)
	}
	return os.Rename(next, file)
}

// start listens on this computer only, behind a secret path, so nothing else can read or change the save.
func (a *app) start() (string, error) {
	l, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		return "", err
	}
	key := make([]byte, 16)
	if _, err := rand.Read(key); err != nil {
		return "", err
	}
	root, host := "/"+hex.EncodeToString(key)+"/", l.Addr().String()
	mime.AddExtensionType(".css", "text/css; charset=utf-8")
	mime.AddExtensionType(".js", "text/javascript; charset=utf-8")
	mime.AddExtensionType(".woff2", "font/woff2")
	mux := http.NewServeMux()
	mux.HandleFunc(root, func(w http.ResponseWriter, r *http.Request) {
		if r.Host != host {
			http.Error(w, "no", http.StatusForbidden)
			return
		}
		w.Header().Set("Cache-Control", "no-store")
		switch p := strings.TrimPrefix(r.URL.Path, root); {
		case p == "":
			a.mu.Lock()
			kept, _ := json.Marshal(a.store) // Marshal escapes < and >, so this is safe inside a script tag
			a.mu.Unlock()
			w.Header().Set("Content-Type", "text/html; charset=utf-8")
			yes := func(v any) []byte { b, _ := json.Marshal(v); return b }
			page := bytes.Replace(a.game.current().files["index.html"], []byte("__OWN_WINDOW__"), yes(a.own), 1)
			page = bytes.Replace(page, []byte("__IS_FULL__"), yes(a.full), 1)
			page = bytes.Replace(page, []byte("__VERSION__"), yes(a.game.current().V), 1)
			w.Write(bytes.Replace(page, []byte("/*KEPT*/{}"), kept, 1))
		case p == "update" && r.Method == http.MethodGet:
			a.game.mu.Lock()
			next := int64(0)
			if a.game.next != nil {
				next = a.game.next.V
			}
			b, _ := json.Marshal(map[string]any{"v": a.game.now.V, "how": a.game.how, "next": next})
			a.game.mu.Unlock()
			w.Header().Set("Content-Type", "application/json")
			w.Write(b)
		case p == "update" && r.Method == http.MethodPost:
			if !a.game.take() {
				http.Error(w, "nothing new", http.StatusConflict)
			}
		case p == "check" && r.Method == http.MethodPost: // the page met somebody with a newer game
			go a.game.check()
		case p == "fine" && r.Method == http.MethodPost:
			a.game.fine()
		case p == "bad" && r.Method == http.MethodPost:
			a.game.bad()
		case p == "exe" && r.Method == http.MethodPost:
			if a.browse != nil && a.game.base != "" {
				a.browse(a.game.base + "latest")
			}
		case p == "keep" && r.Method == http.MethodPost:
			b, err := io.ReadAll(io.LimitReader(r.Body, 4<<20))
			next := map[string]string{}
			if err != nil || json.Unmarshal(b, &next) != nil {
				http.Error(w, "bad save", http.StatusBadRequest)
				return
			}
			a.mu.Lock()
			for k, v := range next {
				if strings.HasPrefix(k, "glimkeeper-") {
					a.store[k] = v
				}
			}
			err = a.write()
			a.mu.Unlock()
			if err != nil {
				http.Error(w, err.Error(), http.StatusInternalServerError)
			}
		case p == "full" && r.Method == http.MethodPost:
			if a.fullscreen == nil {
				http.Error(w, "the page can do it itself", http.StatusNotImplemented)
				return
			}
			a.full = !a.full
			a.fullscreen()
		default:
			b, ok := a.game.current().files[p]
			if !ok {
				http.NotFound(w, r)
				return
			}
			http.ServeContent(w, r, p, time.Time{}, bytes.NewReader(b))
		}
	})
	go http.Serve(l, mux)
	go a.game.watch(3 * time.Minute)
	return "http://" + host + root, nil
}
