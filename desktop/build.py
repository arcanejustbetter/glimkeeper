# Builds the desktop game. Run from anywhere: python3 desktop/build.py <libs folder> <out folder> [test|pack]
#   nothing: Glimkeeper.exe for 64-bit Windows    test: the same for this machine, for the tests    pack: game.zip and latest.json, which is what an update is
# libs folder: clones of jchv/go-webview2, jchv/go-winloader and golang/sys (desktop/libs.sh gets them). Also needs Go and x86_64-w64-mingw32-windres.
# GLIM_VERSION: the version, as 202612260912 (default: now). GLIM_REPO: owner/repository on GitHub to get updates from (default: desktop/repo.txt).
import hashlib, json, os, re, shutil, subprocess, sys, time, zipfile
here=os.path.dirname(os.path.abspath(__file__)); root=os.path.dirname(here); libs,out=map(os.path.abspath,sys.argv[1:3]); web=here+'/web'
shutil.rmtree(web,ignore_errors=True); shutil.copytree(root+'/js',web+'/js'); shutil.copytree(root+'/css',web+'/css'); shutil.copytree(here+'/fonts',web+'/fonts'); shutil.copy(here+'/peerjs.min.js',web+'/peerjs.min.js')
s=open(root+'/index.html',encoding='utf8').read(); faces=''.join(f"@font-face{{font-family:'{n}';font-weight:{w};src:url(fonts/{f}) format('woff2')}}" for n,w,f in [('Jersey 10',400,'jersey-10-latin-400-normal.woff2'),('Jersey 20',400,'jersey-20-latin-400-normal.woff2')])
s=re.sub(r'<link[^>]*fonts\.g[^>]*>\n?','',s); s=s.replace('<link rel="stylesheet" href="css/ui.css">','<style>'+faces+'</style><link rel="stylesheet" href="css/ui.css">',1); assert 'googleapis' not in s and faces in s; s=s.replace('<script src="js/data.js">','<script>'+open(here+'/app.js',encoding='utf8').read()+'</script><script src="peerjs.min.js"></script><script src="js/data.js">',1); assert '/*KEPT*/{}' in s
if '<title>' not in s: s=s.replace('<style>','<title>Glimkeeper</title><style>',1)
open(web+'/index.html','w',encoding='utf8').write(s)
what=sys.argv[3] if len(sys.argv)>3 else 'exe'; os.makedirs(out,exist_ok=True)
v=int(os.environ.get('GLIM_VERSION') or time.strftime('%Y%m%d%H%M',time.gmtime())); repo=(os.environ.get('GLIM_REPO') or open(here+'/repo.txt').read()).strip(); shell=int(re.search(r'const SHELL = (\d+)',open(here+'/update.go').read())[1])
json.dump({'v':v,'shell':shell,'from':repo},open(web+'/version.json','w'))
if what=='pack':
    with zipfile.ZipFile(out+'/game.zip','w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
        for d,_,fs in sorted(os.walk(web)):
            for f in sorted(fs): z.write(d+'/'+f,os.path.relpath(d+'/'+f,web).replace(os.sep,'/'))
    b=open(out+'/game.zip','rb').read(); json.dump({'v':v,'shell':shell,'sha256':hashlib.sha256(b).hexdigest()},open(out+'/latest.json','w')); print(v,len(b)//1024,'KB'); sys.exit()
mod=out+'/build.mod'; shutil.copy(here+'/go.mod',mod); [subprocess.run(['go','mod','edit','-replace',f'{m}={libs}/{d}',mod],check=True) for m,d in [('github.com/jchv/go-webview2','go-webview2'),('github.com/jchv/go-winloader','go-winloader'),('golang.org/x/sys','sys')]]
if what=='test': subprocess.run(['go','build','-mod=mod','-modfile='+mod,'-o',out+'/glimkeeper-test','.'],cwd=here,check=True); sys.exit()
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
subprocess.run(['go','build','-mod=mod','-modfile='+mod,'-trimpath','-ldflags','-H windowsgui -s -w','-o',out+'/Glimkeeper.exe','.'],cwd=here,check=True,env={**os.environ,'GOOS':'windows','GOARCH':'amd64','CGO_ENABLED':'0'}); print(os.path.getsize(out+'/Glimkeeper.exe')//1024,'KB')
