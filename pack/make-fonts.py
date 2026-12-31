# Puts all the fonts of fonts/library/1.js … 8.js in one file (fonts.bin). Online, a page takes only the piece it needs. To run after a change of the fonts, before make-pack.py
import json,base64,hashlib,re,os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','fonts','library'))
out=b'';at={}
for i in range(1,9):
    s=open(f'{i}.js').read(); l=json.loads(s[s.index('fontPack(')+9:s.rindex(')')])
    for name,faces in l:
        rows=[]
        for sub,w,d in sorted(faces,key=lambda f:f[0]=='arabic'):
            b=base64.b64decode(d); rows.append([1 if sub=='arabic' else 0,w,len(out),len(b)]); out+=b
        at[name]=rows
open('fonts.bin','wb').write(out); v=hashlib.sha1(out).hexdigest()[:8]
t=open('list.js').read().split('\n// Where each font is')[0]
open('list.js','w').write(t+'\n// Where each font is in fonts.bin: [arabic, weight, start, length] (made by pack/make-fonts.py)\nconst FONT_BIN = "fonts/library/fonts.bin?v='+v+'", FONT_AT = '+json.dumps(at,separators=(',',':'),ensure_ascii=False)+';\n'); print(len(out),v)
