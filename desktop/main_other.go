//go:build !windows

package main

import (
	"fmt"
	"os"
)

// Off Windows this only serves the game, which is how the tests drive it.
func main() {
	a := newApp(os.Args[1])
	if len(os.Args) > 2 {
		a.fullscreen = func() { fmt.Println("FULLSCREEN") }
	}
	ownWindow(a, a.fullscreen != nil)
	url, err := a.start()
	if err != nil {
		panic(err)
	}
	fmt.Println(url)
	select {}
}
