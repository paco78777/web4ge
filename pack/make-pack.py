# Makes pack/site.js: what a downloaded website needs to work alone (the engine and the shared pictures).
# To run again after each change of editor.html, or of one of its .js / .css files. Needs node with esbuild (first argument: its command).
import re,os,sys,json,gzip,base64,subprocess,glob
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')); ES=sys.argv[1] if len(sys.argv)>1 else 'npx esbuild'
ONLY_HERE=('first.js','sitefolder.js','account-keys.js','account.js','cloud.js','net.js','publish.js','codelook.js','codemode.js') # the editor of WebForge, never a downloaded website
h=open('pack/pages/editor.html').read(); JS=[f for f in re.findall(r'<script src="([\w/.-]+\.js)"',h) if f not in ONLY_HERE]; CSS=re.findall(r'<link rel="stylesheet" href="([\w-]+\.css)"',h)
def swap(s,a,b):
    assert s.count(a)==1,(s.count(a),a); return s.replace(a,b)
lit=set(); out={}
def small(t,kind):
    r=subprocess.run(ES.split()+[f'--loader={kind}','--minify-whitespace','--minify-syntax','--charset=utf8','--legal-comments=none','--log-level=error'],input=t,capture_output=True,text=True); assert r.returncode==0,r.stderr[:500]; return r.stdout
REF=r'(?:templates|media|fonts)/[\w./-]+\.(?:webp|png|jpe?g|svg|woff2)'
for f in JS:
    t=open(f).read(); lit|=set(re.findall(REF,t))
    if f=='lang.js': t=swap(t,'if (!LANGS[lang]) lang = "en";','lang = WF_OUT.lang;')
    if f=='sites.js': t+='\nSITES.list = () => [{ id: WF_OUT.site.id, name: WF_OUT.site.name, design: WF_OUT.site.design, profile: 0 }]; SITES.read = () => structuredClone(WF_OUT.site); SITES.save = SITES.write = () => {}; SITES.getFile = async () => null; SITES.keys = async () => [];'
    if f=='parts.js': t=swap(t,'const shop = { pid: null,','const shop = { pid: window.WF_START || null,')
    if f=='editor.js':
        t=swap(t,'const only = location.search === "?view" || Boolean(example);','const only = true;'); t=swap(t,'const [id, startPage] = location.hash.slice(1).split("/")','const [id, startPage] = [WF_OUT.site.id, window.WF_PAGE ? String(Math.max(WF_OUT.site.pages.findIndex((g) => g.id === window.WF_PAGE), 0)) : window.WF_START ? String(Math.max(WF_OUT.site.pages.findIndex((g) => g.role === "product"), 0)) : ""]')
        t=swap(t,'const known_ = {};','const known_ = { ...WF_OUT.files };'); t=swap(t,'async function link(key) {','async function link(key) { if (WF_OUT.files[key]) return WF_OUT.files[key];')
    out[('' if '/' in f else 'js/')+f]=small(t,'js')
for f in CSS:
    t=open(f).read(); lit|=set(re.findall(REF,t)); t=re.sub(r'url\((["\']?)((?:templates|media|fonts)/)',r'url(\1../\2',t); out['css/'+f]=small(t,'css')
# the page
head,body=h.split('</head>'); body=re.sub(r'<script src="(?:sitefolder|account-keys|account|cloud|net|publish|codelook|codemode)\.js"></script>\n?','',body); body=re.sub(r'<script src="([\w-]+\.js)"',r'<script src="js/\1"',body)
links='\n'.join(f'<link rel="stylesheet" href="css/{f}">' for f in CSS)
out['index.html']=f'<!doctype html>\n<html lang="§LANG§">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>§NAME§</title>\n{links}\n<script src="js/website.js"></script>\n<script src="js/lang.js"></script>\n</head>'+body
# the engine of the published shops (shop.html), in one file
open('shop.pack.js','w').write('\n'.join(out[('' if '/' in f else 'js/')+f].strip() for f in JS)+'\n'+small(open('shoplive.js').read(),'js'))
used=set([f'templates/pets/{n}.webp' for n in re.findall(r'"([\w-]+)"',re.search(r'const PETS_ = .*?PAWS_ = \[.*?\]',open('pics.js').read()).group(0))]+glob.glob('media/objects/*.webp')+glob.glob('templates/home20/*.webp')+glob.glob('templates/meuble/_*.webp')+[f'templates/meuble/{n}.webp' for n in 'arch club grey long rose royal tan velvet'.split()]+['templates/gym/scale.webp','templates/gym/scale_front.webp','templates/food/plates.js'])
always={p for p in lit if os.path.exists(p)}; more={p for p in used if os.path.exists(p)}-always
def b64(b): return base64.b64encode(b).decode()
with open('pack/site.js','w') as w:
    w.write('window.PACK={text:'+json.dumps(b64(gzip.compress(json.dumps(out,ensure_ascii=False).encode(),9,mtime=0)))+',always:'+json.dumps({p:b64(open(p,'rb').read()) for p in sorted(always)})+',more:'+json.dumps({p:b64(open(p,'rb').read()) for p in sorted(more)})+'};')
print(len(JS),'js',len(CSS),'css',round(sum(map(len,out.values()))/1e6,1),'MB of code; always',len(always),round(sum(os.path.getsize(p) for p in always)/1e6,1),'more',len(more),round(sum(os.path.getsize(p) for p in more)/1e6,1),'; pack',round(os.path.getsize('pack/site.js')/1e6,1))
