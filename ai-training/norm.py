import re,unicodedata
AR={'أ':'ا','إ':'ا','آ':'ا','ى':'ي','ة':'ه','ـ':'','ڨ':'ق','ؤ':'و','ئ':'ي'}
def norm(s):
    s=s.lower().replace('œ','oe').replace('æ','ae'); s=''.join(c for c in unicodedata.normalize('NFD',s) if not (0x300<=ord(c)<=0x36f or 0x64b<=ord(c)<=0x65f or ord(c)==0x670)); 
    return ''.join(AR.get(c,c) for c in s)
TOK=re.compile(r"#[0-9a-f]{6}(?![0-9a-z])|#[0-9a-f]{3}(?![0-9a-z])|\d{2,}(?:[.,]\d+)?|\d?[^\W\d_][^\W_]*|\d+(?:[.,]\d+)?|[^\w\s]",re.I|re.U)
B=8192
def fnv(s):
    h=2166136261
    for c in s: h=((h^ord(c))*16777619)&0xffffffff
    return h
def grams(w):
    if w[0].isdigit() and not any(c.isalpha() for c in w): return [fnv('<num>')%B, fnv('n%d'%len(w))%B]
    if w[0]=='#' and len(w)>1: return [fnv('<hex>')%B]
    x='<'+w+'>'; out=[fnv('='+w)%B]
    for n in (2,3,4): out+=[fnv(x[i:i+n])%B for i in range(len(x)-n+1)]
    return out[:28]
