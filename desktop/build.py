# Builds "Glimkeeper.exe" for 64-bit Windows. Run from anywhere: python3 desktop/build.py <libs folder> <out folder>
# libs folder: clones of jchv/go-webview2, jchv/go-winloader and golang/sys. Also needs Go and x86_64-w64-mingw32-windres.
import os, re, shutil, struct, subprocess, sys
here=os.path.dirname(os.path.abspath(__file__)); root=os.path.dirname(here); libs,out=map(os.path.abspath,sys.argv[1:3]); web=here+'/web'
shutil.rmtree(web,ignore_errors=True); shutil.copytree(root+'/js',web+'/js'); shutil.copytree(root+'/css',web+'/css'); shutil.copytree(here+'/fonts',web+'/fonts'); shutil.copy(here+'/peerjs.min.js',web+'/peerjs.min.js')
s=open(root+'/index.html',encoding='utf8').read(); faces=''.join(f"@font-face{{font-family:'{n}';font-weight:{w};src:url(fonts/{f}) format('woff2')}}" for n,w,f in [('Jersey 10',400,'jersey-10-latin-400-normal.woff2'),('Jersey 20',400,'jersey-20-latin-400-normal.woff2')])
s=re.sub(r'<link[^>]*fonts\.g[^>]*>\n?','',s); s=s.replace('<link rel="stylesheet" href="css/ui.css">','<style>'+faces+'</style><link rel="stylesheet" href="css/ui.css">',1); assert 'googleapis' not in s and faces in s; s=s.replace('<script src="js/data.js">','<script>'+open(here+'/app.js',encoding='utf8').read()+'</script><script src="peerjs.min.js"></script><script src="js/data.js">',1); assert '/*KEPT*/{}' in s
if '<title>' not in s: s=s.replace('<style>','<title>Glimkeeper</title><style>',1)
open(web+'/index.html','w',encoding='utf8').write(s)
if len(sys.argv)>3: # a build for this machine, for the tests
    subprocess.run(['go','build','-mod=mod','-o',out+'/glimkeeper-test','.'],cwd=here,check=True); sys.exit()
open(here+'/app.rc','w').write('''1 ICON "icon.ico"
1 24 "app.manifest"
1 VERSIONINFO
FILEVERSION 1,0,0,0
PRODUCTVERSION 1,0,0,0
BEGIN
 BLOCK "StringFileInfo" BEGIN BLOCK "040904b0" BEGIN VALUE "FileDescription", "Glimkeeper" VALUE "ProductName", "Glimkeeper" VALUE "FileVersion", "1.0" VALUE "ProductVersion", "1.0" VALUE "OriginalFilename", "Glimkeeper.exe" END END
 BLOCK "VarFileInfo" BEGIN VALUE "Translation", 0x409, 1200 END
END
''')
open(here+'/app.manifest','w').write('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><assembly xmlns="urn:schemas-microsoft-com:asm.v1" manifestVersion="1.0"><trustInfo xmlns="urn:schemas-microsoft-com:asm.v3"><security><requestedPrivileges><requestedExecutionLevel level="asInvoker" uiAccess="false"/></requestedPrivileges></security></trustInfo><application xmlns="urn:schemas-microsoft-com:asm.v3"><windowsSettings><dpiAware xmlns="http://schemas.microsoft.com/SMI/2005/WindowsSettings">true/pm</dpiAware><dpiAwareness xmlns="http://schemas.microsoft.com/SMI/2016/WindowsSettings">PerMonitorV2,PerMonitor</dpiAwareness></windowsSettings></application><compatibility xmlns="urn:schemas-microsoft-com:compatibility.v1"><application><supportedOS Id="{8e0f7a12-bfb3-4fe8-b9a5-48fd50a15a9a}"/></application></compatibility></assembly>')
subprocess.run(['x86_64-w64-mingw32-windres','--preprocessor=gcc','--preprocessor-arg=-E','--preprocessor-arg=-xc','--preprocessor-arg=-DRC_INVOKED','app.rc','-O','coff','-o','rsrc_windows_amd64.syso'],cwd=here,check=True)
subprocess.run(['go','build','-mod=mod','-trimpath','-ldflags','-H windowsgui -s -w','-o',out+'/Glimkeeper.exe','.'],cwd=here,check=True,env={**os.environ,'GOOS':'windows','GOARCH':'amd64','CGO_ENABLED':'0'}); print(os.path.getsize(out+'/Glimkeeper.exe')//1024,'KB')
