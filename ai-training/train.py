import pickle,torch,torch.nn as nn,torch.nn.functional as F,time,json,sys,random
from norm import *
torch.set_num_threads(2); torch.manual_seed(1)
tr=pickle.load(open('tr.pkl','rb')); va=pickle.load(open('va.pkl','rb'))
H=['act','tgt','col','mod','wh','sc','val']; LAB={h:['none']+sorted({l[h] for s in tr for l in s[3]}-{'none'}) for h in H}; TAG=['O','TXT','NAM','NUM','FONT']
json.dump(dict(LAB=LAB,TAG=TAG),open('labels.json','w'))
voc={}; VG=[[B]*28]
def tid(w):
    if w not in voc: voc[w]=len(VG); g=grams(w); VG.append(g+[B]*(28-len(g)))
    return voc[w]
ML,MS=48,3
def pack(d):
    n=len(d); X=torch.zeros(n,ML,dtype=torch.int32); T=torch.full((n,ML),-1,dtype=torch.int8); S=torch.zeros(n,ML,dtype=torch.int8); G=torch.full((n,ML),-1,dtype=torch.int8); Y=torch.full((n,MS,len(H)),-1,dtype=torch.int16)
    for i,(t,g,s,l) in enumerate(d):
        k=-1
        for j,w in enumerate(t[:ML]):
            X[i,j]=tid(w); T[i,j]=TAG.index(g[j]); S[i,j]=s[j]; k+=s[j]; G[i,j]=max(k,0)
        for a,x in enumerate(l[:MS]):
            for b,h in enumerate(H): Y[i,a,b]=LAB[h].index(x[h])
    return X,T,S,G,Y
t0=time.time(); TR=pack(tr); VA=pack(va); VG=torch.tensor(VG); print('vocab',len(VG),time.time()-t0,{h:len(LAB[h]) for h in H},flush=True)
class Net(nn.Module):
    def __init__(s,E=40,C=96):
        super().__init__(); s.e=nn.Embedding(B+1,E,padding_idx=B); nn.init.normal_(s.e.weight,0,.3); s.e.weight.data[B]=0
        s.c1=nn.Conv1d(E,C,5,padding=2); s.c2=nn.Conv1d(C,C,3,padding=2,dilation=2); s.c3=nn.Conv1d(C,C,3,padding=4,dilation=4)
        s.t=nn.Linear(C,len(TAG)); s.s=nn.Linear(C,1); s.h=nn.Linear(2*C,C); s.o=nn.Linear(C,sum(len(LAB[h]) for h in H)); s.d=nn.Dropout(.15)
    def forward(s,x,seg):
        g=VG[x.long()]; m=(g!=B).sum(-1,keepdim=True).clamp(min=1); e=s.d(s.e(g).sum(2)/m.sqrt()); mask=(x>0).float()[:,None]
        h=F.relu(s.c1(e.transpose(1,2)))*mask; h=h+F.relu(s.c2(s.d(h)))*mask; h=(h+F.relu(s.c3(s.d(h))))*mask; h=h.transpose(1,2); P=[]
        for k in range(MS):
            q=(seg==k).float()[...,None]; P.append(torch.cat([(h*q).amax(1),(h*q).sum(1)/q.sum(1).clamp(min=1)],-1))
        z=s.o(s.d(F.relu(s.h(s.d(torch.stack(P,1)))))); return s.t(h),s.s(h)[...,0],z.split([len(LAB[a]) for a in H],-1)
if __name__=='__main__':
    LEN=(TR[0]>0).sum(1); net=Net(); print(sum(p.numel() for p in net.parameters())); EP=int(sys.argv[1]); bs=256; n=len(tr); opt=torch.optim.AdamW(net.parameters(),lr=3e-3,weight_decay=1e-4); sch=torch.optim.lr_scheduler.OneCycleLR(opt,4e-3,total_steps=EP*(n//bs)+1,pct_start=.1)
    def loss(b):
        x,t,s,g,y=b; T,S,Z=net(x,g); m=x>0; return F.cross_entropy(T[m],t[m].long())+F.binary_cross_entropy_with_logits(S[m],s[m].float(),pos_weight=torch.tensor(1.))+sum(F.cross_entropy(z.reshape(-1,z.shape[-1]),y[...,i].reshape(-1).long(),ignore_index=-1,label_smoothing=.03)*(1.5 if i<2 else 1) for i,z in enumerate(Z)),(T,S,Z)
    for ep in range(EP):
        net.train(); p=torch.randperm(n); p=torch.cat([c[LEN[c].argsort()] for c in p.split(bs*40)]); order=torch.randperm(n//bs).tolist(); tot=0
        for k in order:
            i=p[k*bs:(k+1)*bs]; m=int(LEN[i].max()); l,_=loss([a[i][:,:m] if j<4 else a[i] for j,a in enumerate(TR)]); opt.zero_grad(); l.backward(); nn.utils.clip_grad_norm_(net.parameters(),1); opt.step(); sch.step(); tot+=l.item()
        net.eval()
        with torch.no_grad(): l,(T,S,Z)=loss(VA)
        m=VA[0]>0; r=[round(((z.argmax(-1)==VA[4][...,i])&(VA[4][...,i]>=0)).sum().item()/(VA[4][...,i]>=0).sum().item(),4) for i,z in enumerate(Z)]
        print(ep,round(tot/(n//bs),3),round(l.item(),3),'tag',round((T.argmax(-1)==VA[1])[m].float().mean().item(),4),'start',round(((S>0)==(VA[2]>0))[m].float().mean().item(),4),r,int(time.time()-t0),flush=True)
        torch.save(net.state_dict(),'net.pt')
