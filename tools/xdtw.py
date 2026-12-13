import sys,json,numpy as np,librosa
H=0.1;sr=8000
def feat(f):
    y,_=librosa.load(f,sr=sr,mono=True)
    m=librosa.feature.mfcc(y=y,sr=sr,n_mfcc=20,hop_length=int(sr*H),n_fft=512)[1:]
    m=(m-m.mean(1,keepdims=True))/(m.std(1,keepdims=True)+1e-6);return m
ref=json.load(open('/tmp/ta/av-gh.json'));R=feat('/tmp/ta/t-gh.mp3')
a=int(ref['t'][0][0]/H);b=int(ref['t'][-1][1]/H);Rq=R[:,a:b]
for r in sys.argv[1:]:
    Y=feat(f'/tmp/ta/t-{r}.mp3')
    D,wp=librosa.sequence.dtw(X=Y,Y=R,metric='cosine',subseq=False)
    wp=wp[::-1];m={}
    for j,i in wp: m.setdefault(i,j)
    def mp(t):
        i=min(int(t/H),R.shape[1]-1);return round(m[i]*H,2)
    bd=[[mp(s),mp(e)] for s,e in ref['t']];hm=[mp(x) for x in ref['hm']]
    json.dump({'t':bd,'hm':hm},open(f'/tmp/ta/dt-{r}.json','w'))
    s=json.load(open(f'/tmp/ta/av-{r}.json'))
    diff=[round(abs(x[0]-y[0]),1) for x,y in zip(bd,s['t'])]
    print(r,'start',bd[0],'end',bd[-1],'diff>1s at verses:',[i+1 for i,d in enumerate(diff) if d>1])
