package main

import (
	"log"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"syscall"
	"time"
	"unsafe"

	webview2 "github.com/jchv/go-webview2"
	"github.com/jchv/go-webview2/webviewloader"
	"golang.org/x/sys/windows"
)

var (
	user32                   = windows.NewLazySystemDLL("user32.dll")
	getLong, setLong         = user32.NewProc("GetWindowLongPtrW"), user32.NewProc("SetWindowLongPtrW")
	getRect, setPos          = user32.NewProc("GetWindowRect"), user32.NewProc("SetWindowPos")
	monitorFrom, monitorInfo = user32.NewProc("MonitorFromWindow"), user32.NewProc("GetMonitorInfoW")
)

func tell(text string) {
	t, _ := windows.UTF16PtrFromString(text)
	c, _ := windows.UTF16PtrFromString("Glimkeeper")
	windows.MessageBox(0, t, c, windows.MB_OK|windows.MB_ICONINFORMATION)
}

// frame remembers the window as it was, so leaving full screen puts it back
type frame struct {
	on    bool
	style uintptr
	rect  windows.Rect
}

func (f *frame) flip(hwnd uintptr) {
	const style, popup, visible, changed = ^uintptr(15), 0x80000000, 0x10000000, 0x0020 | 0x0004 // GWL_STYLE is -16
	if !f.on {
		f.style, _, _ = getLong.Call(hwnd, style)
		getRect.Call(hwnd, uintptr(unsafe.Pointer(&f.rect)))
		m, _, _ := monitorFrom.Call(hwnd, 2)
		info := struct {
			size          uint32
			monitor, work windows.Rect
			flags         uint32
		}{}
		info.size = uint32(unsafe.Sizeof(info))
		monitorInfo.Call(m, uintptr(unsafe.Pointer(&info)))
		setLong.Call(hwnd, style, popup|visible)
		r := info.monitor
		setPos.Call(hwnd, 0, uintptr(r.Left), uintptr(r.Top), uintptr(r.Right-r.Left), uintptr(r.Bottom-r.Top), changed)
	} else {
		setLong.Call(hwnd, style, f.style)
		r := f.rect
		setPos.Call(hwnd, 0, uintptr(r.Left), uintptr(r.Top), uintptr(r.Right-r.Left), uintptr(r.Bottom-r.Top), changed)
	}
	f.on = !f.on
}

// rescue: the window library reports a web engine that fails to start by logging and quitting, which would look like nothing happened.
// Any such report starts the game again in a browser window instead.
type rescue struct{}

func (rescue) Write(b []byte) (int, error) {
	if strings.Contains(string(b), "failed with") {
		again()
	}
	return len(b), nil
}

func again() {
	me, err := os.Executable()
	if err != nil {
		return
	}
	c := exec.Command(me)
	c.Env = append(os.Environ(), "GLIM_BROWSER=1")
	c.Start()
}

// roomy gives a window size in real pixels: 1280 by 780 on an ordinary screen, more on a high-density one, never bigger than the desktop.
func roomy() (w, h uint, scale float64) {
	scale = 1
	if p := user32.NewProc("GetDpiForSystem"); p.Find() == nil {
		if d, _, _ := p.Call(); d >= 96 {
			scale = float64(d) / 96
		}
	}
	var work windows.Rect
	user32.NewProc("SystemParametersInfoW").Call(0x30, 0, uintptr(unsafe.Pointer(&work)), 0)
	w, h = uint(1280*scale), uint(780*scale)
	if d := uint(work.Right - work.Left); d > 0 && w > d {
		w = d
	}
	if d := uint(work.Bottom - work.Top); d > 0 && h > d {
		h = d
	}
	return
}

func main() {
	log.SetOutput(rescue{})
	name, _ := windows.UTF16PtrFromString("Local\\GlimkeeperIsRunning")
	for i := 0; ; i++ {
		m, err := windows.CreateMutex(nil, false, name)
		if err != windows.ERROR_ALREADY_EXISTS {
			break
		}
		windows.CloseHandle(m)
		if os.Getenv("GLIM_BROWSER") != "" && i < 20 { // the first try is still closing
			time.Sleep(200 * time.Millisecond)
			continue
		} // two at once would write over each other's save
		tell("Glimkeeper is already open.")
		return
	}
	base, err := os.UserConfigDir()
	if err != nil {
		base = "."
	}
	dir := filepath.Join(base, "Glimkeeper")
	a := newApp(dir)
	a.browse = func(url string) {
		c := exec.Command("rundll32", "url.dll,FileProtocolHandler", url)
		c.SysProcAttr = &syscall.SysProcAttr{HideWindow: true}
		c.Start()
	}
	// its own window, drawn by the web engine that is part of Windows
	if v, err := webviewloader.GetInstalledVersion(); err == nil && v != "" && os.Getenv("GLIM_BROWSER") == "" {
		os.Setenv("WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS", "--autoplay-policy=no-user-gesture-required")
		var w webview2.WebView
		f := &frame{}
		a.fullscreen = func() { w.Dispatch(func() { f.flip(uintptr(w.Window())) }) }
		a.own = true
		url, err := a.start()
		if err != nil {
			tell("Glimkeeper could not start: " + err.Error())
			return
		}
		width, height, scale := roomy()
		w = webview2.NewWithOptions(webview2.WebViewOptions{AutoFocus: true, DataPath: filepath.Join(dir, "engine"), WindowOptions: webview2.WindowOptions{Title: "Glimkeeper", Width: width, Height: height, IconId: 1, Center: true}})
		if w != nil {
			defer w.Destroy()
			w.SetSize(int(min(960*scale, float64(width))), int(min(600*scale, float64(height))), webview2.HintMin)
			w.Navigate(url)
			w.Run()
			time.Sleep(250 * time.Millisecond) // let the last save land
			return
		}
		again() // no window: hand over to a browser and let this one go
		return
	}
	// without it, a browser in app mode does the same job
	url, err := a.start()
	if err != nil {
		tell("Glimkeeper could not start: " + err.Error())
		return
	}
	for _, root := range []string{os.Getenv("ProgramFiles(x86)"), os.Getenv("ProgramFiles"), os.Getenv("LocalAppData")} {
		for _, exe := range []string{`Microsoft\Edge\Application\msedge.exe`, `Google\Chrome\Application\chrome.exe`, `BraveSoftware\Brave-Browser\Application\brave.exe`} {
			p := filepath.Join(root, exe)
			if _, err := os.Stat(p); root == "" || err != nil {
				continue
			}
			if exec.Command(p, "--app="+url, "--user-data-dir="+filepath.Join(dir, "browser"), "--no-first-run", "--no-default-browser-check", "--autoplay-policy=no-user-gesture-required", "--window-size=1280,780").Run() == nil {
				return
			}
		}
	}
	a.browse(url)
	tell("Glimkeeper is open in your web browser.\n\nLeave this message open while you play. Close it when you are finished.")
}
