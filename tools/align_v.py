import sys,re,json,numpy as np
sys.path.insert(0,'/home/user/tools');from env import env,pauses
V=[l.strip().split('|') for l in open('/home/user/tools/tuhfa_matn.txt') if l.strip()]
cl=lambda h:len(re.sub(r'[ً-ْٰ\s]','',h))
LV=np.array([cl(a)+cl(b) for a,b in V],float);K=len(V)
HEAD={5,16,17,23,29,34,41,47,57}
f=sys.argv[1];t0=float(sys.argv[2]) if len(sys.argv)>2 else None
e=env(f);T=len(e)*0.05;P=pauses(e,minlen=0.15)
P=[(0.0,0.0)]+P+[(T,T)]
st=[b for a,b in P];en=[a for a,b in P];pl=[min(b-a,1.5) for a,b in P];N=len(P)
best=None
for s in np.arange(0.14,0.30,0.004):
    INF=1e18;D=np.full((K+1,N),INF);B=np.zeros((K+1,N),int)
    for j in range(N):
        if (t0 is None and st[j]<100) or (t0 is not None and abs(st[j]-t0)<1.0): D[0,j]=0
    for k in range(K):
        exp=s*LV[k];head=k in HEAD
        for j in np.nonzero(D[k]<INF)[0]:
            # optional heading: skip one speech chunk 1.5-5s before this verse
            starts=[(j,0.0)]
            if head:
                for h in range(j+1,min(j+4,N)):
                    hd=en[h]-st[j]
                    if hd>6:break
                    if hd>1.2: starts.append((h,0.8-pl[h]*0.5))
            for j0,pen in starts:
                for jj in range(j0+1,N):
                    d=en[jj]-st[j0]
                    if d>exp*1.6: break
                    if d<exp*0.6: continue
                    c=((d-exp)/exp)**2*12 - pl[jj]*2 + pen
                    v=D[k,j]+c
                    if v<D[k+1,jj]: D[k+1,jj]=v;B[k+1,jj]=j*100000+j0
    cand=[(D[K,j],j) for j in range(N) if en[j]>T-90]
    v,j=min(cand)
    if best is None or v<best[0]:
        path=[];jj=j
        for k in range(K,0,-1):
            b=B[k,jj];j,j0=divmod(b,100000);path.append((j0,jj));jj=j
        best=(v,s,path[::-1])
v,s,path=best
times=[];hm=[]
for k,(a,b) in enumerate(path):
    S,E=st[a],en[b];times.append([round(S,2),round(E,2)])
    r=cl(V[k][0])/LV[k];tgt=S+(E-S)*r
    inner=[(abs((en[i]+st[i])/2-tgt)-pl[i]*0.6,i) for i in range(a+1,b) ]
    if inner:
        _,i=min(inner);mid=(en[i]+st[i])/2
        hm.append(round(mid,2) if abs(mid-tgt)<(E-S)*0.18 else round(tgt,2))
    else: hm.append(round(tgt,2))
print(json.dumps({'s':round(s,3),'cost':round(v,1),'t':times,'hm':hm}))
