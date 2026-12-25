module glimkeeper

go 1.26.0

require (
	github.com/jchv/go-webview2 v0.0.0
	golang.org/x/sys v0.0.0
)

require github.com/jchv/go-winloader v0.0.0 // indirect

replace (
	github.com/jchv/go-webview2 => /home/claude/win/go-webview2
	github.com/jchv/go-winloader => /home/claude/win/go-winloader
	golang.org/x/sys => /home/claude/win/sys
)
