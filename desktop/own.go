package main

import "bytes"

// ownWindow tells the page whether the program looks after full screen or the browser does.
func ownWindow(a *app, own bool) {
	v := []byte("false")
	if own {
		v = []byte("true")
	}
	a.index, _ = packed.ReadFile("web/index.html")
	a.index = bytes.Replace(a.index, []byte("__OWN_WINDOW__"), v, 1)
}
