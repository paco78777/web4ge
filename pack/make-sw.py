# Makes sw.js: the list of the files of WebForge that stay on the device of the visitor, with a mark for each version.
# To run after ANY change of a file of WebForge, last (after make-pack.py). sw.js must be uploaded with the changed files.
import re,os,glob,json,hashlib
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
PAGES=['index.html','dashboard.html','editor.html','code.html','soon.html','privacy.html','terms.html']
mark=lambda b:hashlib.sha1(b).hexdigest()[:10]
core=set(PAGES)
for h in PAGES: core|={f for f in re.findall(r'(?:src|href)="([\w.-]+\.(?:js|css))[?"]',open(h).read()) if os.path.exists(f)}
FIRST=['index.html','home.pack.js','first.js','lang.js','dashboard.html','dashfront.pack.js','dash.pack.css','dash.pack.js','editor.html','editor.pack.css','editor.pack.js'] # what people open first is kept first
core={f:mark(open(f,'rb').read()) for f in FIRST+sorted(core-set(FIRST))}
rest=hashlib.sha1(); packed={f for p in glob.glob('pack/pages/*.html') for f in re.findall(r'(?:src|href)="([\w.-]+\.(?:js|css))[?"]',open(p).read())} # already inside the *.pack files (make-fast.py)
for f in sorted(glob.glob('*.js')+glob.glob('*.css')+[p for d in ('templates','media','fonts','collection') for p in glob.glob(d+'/**/*',recursive=True)]):
    if f=='sw.js' or f.startswith(('shop.','site.','codesite.','run.','live')) or f in core or f in packed or not os.path.isfile(f): continue
    rest.update(f.encode()+(mark(open(f,'rb').read()).encode()))
t=open('pack/sw-part.js').read().replace('__CORE__',json.dumps(core,separators=(',',':'))).replace('__REST__',rest.hexdigest()[:10]).replace('__V__',mark(json.dumps(core).encode()))
open('sw.js','w').write(t); print('sw.js:',len(core),'files',round(sum(os.path.getsize(f) for f in core)/1e6,1),'MB, version',mark(json.dumps(core).encode()))
