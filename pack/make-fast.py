# Makes the pages that people open (index.html, dashboard.html, editor.html) and their light files (*.pack.js, *.pack.css):
# one file instead of a hundred, because each file waits for its turn on a slow internet.
# The pages to change are in pack/pages/. To run after ANY change of a page, a .js or a .css, before make-sw.py. First argument: esbuild.
import re,os,sys,subprocess,hashlib
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')); ES=sys.argv[1] if len(sys.argv)>1 else 'npx esbuild'
def small(t,kind):
    r=subprocess.run(ES.split()+[f'--loader={kind}','--minify-whitespace','--minify-syntax','--charset=utf8','--legal-comments=none','--log-level=error'],input=t,capture_output=True,text=True); assert r.returncode==0,r.stderr[:500]; return r.stdout
def pack(name,files,kind):
    b='\n'.join(small(open(f).read(),kind).strip() for f in files); b=V(b) if name=='home.pack.js' else b; open(name,'w').write(b+'\n'); print(name,len(files),'files',len(b)//1000,'KB'); return b
V=lambda x:re.sub(r'(?<=")[\w-]+\.pack\.(?:js|css)(?=")',lambda m:m[0]+'?v='+hashlib.sha1(open(m[0],'rb').read()).hexdigest()[:10],x) # the same address as in sw.js: it is only downloaded once
def page(n): return open(f'pack/pages/{n}').read()
scripts=lambda h:re.findall(r'<script src="([\w/.-]+\.js)"',h); looks=lambda h:re.findall(r'<link rel="stylesheet" href="([\w-]+\.css)">',h)
def out(name,h,css,link):
    link,h=V(link),V(h)
    h=re.sub(r'(?:<link rel="stylesheet" href="[\w-]+\.css">\n)+',lambda m:link+'\n',h,count=1); open(name,'w').write(h.replace('<!doctype html>\n','<!doctype html>\n<!-- Made by pack/make-fast.py from pack/pages/. Change it there -->\n',1))
# the editor: everything after lang.js
h=page('editor.html'); J=[f for f in scripts(h) if f not in('first.js','lang.js')]; pack('editor.pack.js',J,'js'); pack('editor.pack.css',looks(h),'css')
h=re.sub(r'<script src="(?!first\.js|lang\.js)[\w/.-]+\.js"></script>\n?','',h); h=h.replace('</body>','<script src="editor.pack.js"></script>\n</body>'); assert 'editor.pack.js' in h
out('editor.html',h,0,'<link rel="preload" href="editor.pack.js" as="script">\n<link rel="stylesheet" href="editor.pack.css">')
# the dashboard: the first page opens it too (slide.js), without loading another page
h=page('dashboard.html'); S=scripts(h); k=S.index('sites.js'); pack('dash.pack.js',S[k:],'js'); pack('dash.pack.css',looks(h),'css'); front=[f for f in S[:k] if f!='first.js']; pack('dashfront.pack.js',front,'js')
h=re.sub(r'<script src="(?!first\.js)[\w/.-]+\.js"></script>\n?','',h); h=h.replace('</body>','<script src="dashfront.pack.js"></script>\n<script src="dash.pack.js"></script>\n</body>')
out('dashboard.html',h,0,'<link rel="preload" href="dash.pack.js" as="script">\n<link rel="stylesheet" href="dash.pack.css">')
# the first page: its look is inside it
h=page('index.html'); pack('home.pack.js',[f for f in scripts(h) if f!='first.js'],'js'); css='\n'.join(small(open(f).read(),'css').strip() for f in looks(h))
h=re.sub(r'<script src="(?!first\.js)[\w/.-]+\.js"></script>\n?','',h); h=h.replace('</body>','<script src="home.pack.js"></script>\n</body>')
out('index.html',h,0,'<link rel="preload" href="home.pack.js" as="script" fetchpriority="high">\n<style id="look">'+css+'</style>')
# the page of the published shops (shop.html?<name>): the same body as the editor, without its files. No script of anybody can run in it: it is at the same address as the accounts
b=page('editor.html').split('</head>')[1]; b=re.sub(r'<script src="[\w/.-]+"></script>\n?','',b); C="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https:; img-src * data: blob:; media-src * data: blob:; font-src 'self' https: data: blob:; connect-src 'self' data: blob: https://jvkokcokclaxpripfeal.supabase.co; frame-src 'self' https:; worker-src 'self' blob:; object-src 'none'; base-uri 'none'; form-action 'none'"
open('shop.html','w').write(V('<!doctype html>\n<!-- Made by pack/make-fast.py. A published shop: shop.js -->\n<html lang="fr">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<meta http-equiv="Content-Security-Policy" content="'+C+'">\n<title>…</title>\n<meta name="description" content="">\n<link rel="preconnect" href="https://jvkokcokclaxpripfeal.supabase.co" crossorigin>\n<link rel="preload" href="shop.pack.js" as="script">\n<link rel="stylesheet" href="editor.pack.css">\n<link rel="stylesheet" href="shop.css">\n</head>'+b.replace('<body>','<body>\n<div id="boot_"><i></i></div>').replace('</body>','<script src="account-keys.js"></script>\n<script src="shop.js" data-engine="shop.pack.js"></script>\n</body>')))
# the page of the published websites made with code (site.html?<name>): their code runs in run.html, in a closed frame
open('site.html','w').write(V('<!doctype html>\n<!-- Made by pack/make-fast.py. A published website made with code: codesite.js -->\n<html lang="fr">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'self\'; style-src \'self\' \'unsafe-inline\'; connect-src https://jvkokcokclaxpripfeal.supabase.co; frame-src \'self\' https:; img-src \'self\' data:; base-uri \'none\'; form-action \'none\'">\n<title>…</title>\n<link rel="preconnect" href="https://jvkokcokclaxpripfeal.supabase.co" crossorigin>\n<link rel="stylesheet" href="shop.css">\n</head>\n<body>\n<div id="boot_"><i></i></div>\n<script src="account-keys.js"></script>\n<script src="shopdata.js"></script>\n<script src="codesite.js"></script>\n</body></html>\n'))
