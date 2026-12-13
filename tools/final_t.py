import sys,json
sys.path.insert(0,'/home/user/tools');from env import env,pauses
FIX={'an':30.5,'ot':40.0,'tk':32.0}
out={}
for r in ['gh','an','ot','tk']:
    e=env(f'/tmp/ta/t-{r}.mp3');P=pauses(e,minlen=0.12)
    if r=='gh':
        d=json.load(open('/tmp/ta/av-gh.json'));out[r]=d;continue
    d=json.load(open(f'/tmp/ta/dt-{r}.json'))
    def snap(t,kind,w=1.3):
        c=[(abs((b if kind=='s' else a)-t)-min(b-a,1)*0.8,a,b) for a,b in P if abs((b if kind=='s' else a)-t)<w]
        if not c: return t
        _,a,b=min(c);return b if kind=='s' else a
    T=[[snap(s,'s'),snap(x,'e')] for s,x in d['t']]
    # v1 fix: nearest pause end to FIX
    T[0][0]=snap(FIX[r],'s',2.5)
    if r=='ot': T[1][0]=snap(48.3,'s',1.5);T[0][1]=snap(48.0,'e',1.5)
    for i in range(len(T)-1):
        if T[i][1]>T[i+1][0]: T[i][1]=T[i+1][0]
        if T[i][1]<=T[i][0]+2: T[i][1]=T[i+1][0]
    hm=[]
    for i,h in enumerate(d['hm']):
        c=[((a+b)/2,b-a) for a,b in P if T[i][0]+1<(a+b)/2<T[i][1]-1 and abs((a+b)/2-h)<1.5]
        hm.append(round(max(c,key=lambda x:x[1]-abs(x[0]-h)*0.5)[0],2) if c else round(h,2))
    out[r]={'t':[[round(a,2),round(b,2)] for a,b in T],'hm':hm}
import numpy as np
HEADNEXT={5,16,17,23,29,34,41,47,57,61}
for r,d in out.items():
    e=env(f'/tmp/ta/t-{r}.mp3');P=pauses(e,minlen=0.12)
    t=d['t'];med=np.median([b-a for a,b in t])
    for i,(a,b) in enumerate(t):
        if b-a>med*1.3 and (i+1) in HEADNEXT:
            c=[(y-x,x) for x,y in P if a+med*0.75<x<b-0.8]
            if c: t[i][1]=round(max(c)[1],2)
json.dump(out,open('/tmp/ta/final.json','w'))
import numpy as np
for r,d in out.items():
    t=np.array(d['t']);du=t[:,1]-t[:,0];print(r,t[0],t[-1],du.min().round(1),du.argmin()+1,du.max().round(1),du.argmax()+1)
