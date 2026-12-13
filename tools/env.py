import numpy as np,subprocess,sys
def env(f,sr=8000,hop=0.05):
    raw=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(sr),'-f','s16le','-'],capture_output=True).stdout
    x=np.frombuffer(raw,np.int16).astype(np.float32)
    h=int(sr*hop);n=len(x)//h
    e=np.sqrt((x[:n*h].reshape(n,h)**2).mean(1)+1)
    return 20*np.log10(e)
def pauses(e,hop=0.05,thr=None,minlen=0.2):
    if thr is None: thr=np.percentile(e,15)+ (np.percentile(e,70)-np.percentile(e,15))*0.25
    s=e<thr;out=[];i=0;n=len(s)
    while i<n:
        if s[i]:
            j=i
            while j<n and s[j]: j+=1
            if (j-i)*hop>=minlen: out.append((i*hop,j*hop))
            i=j
        else: i+=1
    return out
if __name__=='__main__':
    e=env(sys.argv[1]);p=pauses(e)
    print(len(e)*0.05,len(p))
    print(' '.join(f'{a:.1f}-{b:.1f}' for a,b in p[:60]))
