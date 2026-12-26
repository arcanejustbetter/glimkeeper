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
	a.own = a.fullscreen != nil
	a.browse = func(url string) { fmt.Println("BROWSE", url) }
	if u := os.Getenv("GLIM_UPDATES"); u != "" { // the tests stand in for GitHub
		a.game.base = u
	}
	url, err := a.start()
	if err != nil {
		panic(err)
	}
	fmt.Println(url)
	select {}
}
