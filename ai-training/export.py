import torch,json,base64
sd=torch.load('/tmp/ai/net.pt'); L=json.load(open('/tmp/ai/labels.json')); H=['act','tgt','col','mod','wh','sc','val']; out=[]
for k,v in sd.items():
    v=v.flatten(); m=v.abs().max().item()/127
    if k.startswith('e.'): m=v.abs().quantile(torch.tensor(.99995)).item()/127 if v.numel()<1e7 else m
    q=(v/m).round().clamp(-127,127).to(torch.int8); out.append([k,float('%.7g'%m),v.numel(),base64.b64encode(q.numpy().tobytes()).decode()])
s='// What the AI of WebForge learned (made by training: nothing to change by hand)\nconst AI_BRAIN = '+json.dumps(dict(heads=H,labels=L['LAB'],tags=L['TAG'],buckets=8192,moods=open('/tmp/ai/moods.txt').read(),common=open('/tmp/ai/common.txt').read(),layers=out),separators=(',',':'))+';\n'
open('/mnt/user-data/outputs/websitecreator/ai-brain.js','w').write(s); print(len(s))
