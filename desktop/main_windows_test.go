package main

import (
	"testing"
	"unsafe"

	"golang.org/x/sys/windows"
)

// go test -c with GOOS=windows, then run it on Windows or in Wine
func TestFullscreen(t *testing.T) {
	class, _ := windows.UTF16PtrFromString("Static")
	h, _, _ := user32.NewProc("CreateWindowExW").Call(0, uintptr(unsafe.Pointer(class)), uintptr(unsafe.Pointer(class)), 0x10CF0000, 80, 60, 900, 560, 0, 0, 0, 0)
	if h == 0 {
		t.Fatal("no window")
	}
	sm := user32.NewProc("GetSystemMetrics")
	sw, _, _ := sm.Call(0)
	sh, _, _ := sm.Call(1)
	at := func() (r windows.Rect) { getRect.Call(h, uintptr(unsafe.Pointer(&r))); return }
	st := func() uintptr { v, _, _ := getLong.Call(h, ^uintptr(15)); return v }
	before, style := at(), st()
	f := &frame{}
	for i := 0; i < 3; i++ {
		f.flip(h)
		if r := at(); r != (windows.Rect{Right: int32(sw), Bottom: int32(sh)}) || st()&0xC00000 != 0 {
			t.Fatalf("full screen is %v on a %dx%d screen, style %x", r, sw, sh, st())
		}
		f.flip(h)
		if at() != before || st() != style {
			t.Fatalf("came back as %v %x, was %v %x", at(), st(), before, style)
		}
	}
	w, hh, s := roomy()
	t.Log("screen", sw, sh, "window", w, hh, "scale", s)
	if w > uint(sw) || hh > uint(sh) || w < 960 {
		t.Fatal("bad window size")
	}
}
