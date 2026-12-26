package main

import (
	"archive/zip"
	"bytes"
	"crypto/sha256"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"os"
	"strings"
	"testing"
)

func packOf(v int64) []byte {
	var b bytes.Buffer
	z := zip.NewWriter(&b)
	for _, f := range [][2]string{{"version.json", fmt.Sprintf(`{"v":%d,"shell":1,"from":"a/b"}`, v)}, {"index.html", "hi"}, {"js/game.js", fmt.Sprint(v)}} {
		w, _ := z.Create(f[0])
		w.Write([]byte(f[1]))
	}
	z.Close()
	return b.Bytes()
}

// The files on disk, step by step. Also worth running on Windows (go test -c with GOOS=windows), where renaming follows other rules.
func TestKeeper(t *testing.T) {
	out := int64(0)
	s := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if strings.HasSuffix(r.URL.Path, "latest.json") {
			json.NewEncoder(w).Encode(map[string]any{"v": out, "shell": 1, "sha256": fmt.Sprintf("%x", sha256.Sum256(packOf(out)))})
			return
		}
		w.Write(packOf(out))
	}))
	defer s.Close()
	dir := t.TempDir()
	open := func() *keeper {
		g, err := unzip(packOf(10))
		if err != nil {
			t.Fatal(err)
		}
		k := newKeeper(dir, g)
		k.base = s.URL + "/"
		return k
	}
	want := func(k *keeper, v int64, how string) {
		t.Helper()
		if k.now.V != v || k.how != how {
			t.Fatalf("playing %d (%s), wanted %d (%s)", k.now.V, k.how, v, how)
		}
	}
	for _, v := range []int64{11, 12, 13} { // each over the last
		out = v
		k := open()
		k.check()
		want(k, max(10, v-1), "ready")
		if !k.take() {
			t.Fatal("not taken")
		}
		want(k, v, "current")
		k.fine()
	}
	out = 14
	k := open()
	k.check()
	k.take()
	k.bad() // did not start: back to 13
	want(k, 13, "current")
	k.check()
	want(k, 13, "current")
	out = 15
	k = open()
	k.check()
	open()
	open()
	open() // opened three times, never heard from
	want(open(), 13, "off")
	if left, _ := os.ReadDir(k.dir); len(left) > 3 {
		t.Fatal("left rubbish behind", left)
	}
}
