import json,re,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
k=Kokoro('../kokoro.onnx','../voices.bin')
C=json.load(open('lines.json'))
L=C['lines'];say=C.get('say',L)
def syl(w):
    if w.strip('.,!?:').isdigit(): return 4
    return max(1,len(re.findall(r'[aeiouy]+',w.lower().rstrip('.,!?:').rstrip('e') or w.lower())))
starts=[];durs=[];caps=[];t=0.0
for i,line in enumerate(say):
    a,sr=k.create(line,voice='af_heart',speed=C.get('speed',1.08),lang='en-us')
    nz=np.where(np.abs(a)>.012)[0];a=a[max(nz[0]-500,0):nz[-1]+1500];sf.write('v%d.wav'%i,a,sr)
    d=len(a)/sr;starts.append(t);durs.append(d)
    # caption timing: anchor words to the real pauses in the voice
    win=int(sr*.02);e=np.array([np.abs(a[j:j+win]).max() for j in range(0,len(a)-win,win)])
    q=e<.02;sil=[];j=0
    while j<len(q):
        if q[j]:
            m=j
            while m<len(q) and q[m]: m+=1
            if (m-j)*.02>=.14 and j>2 and m<len(q)-2: sil.append((j*.02,m*.02))
            j=m
        else: j+=1
    words=L[i].split()
    parts=[];cur=[]
    for w in words:
        cur.append(w)
        if w[-1] in '.,:!?': parts.append(cur);cur=[]
    if cur: parts.append(cur)
    sil=sorted(sorted(sil,key=lambda s:s[0]-s[1])[:len(parts)-1])
    if len(sil)!=len(parts)-1: parts=[words];sil=[]
    bounds=[0]+[x for s in sil for x in s]+[d-.03]
    for p,(x,y) in zip(parts,zip(bounds[0::2],bounds[1::2])):
        ws=[syl(w)+.45 for w in p];tot=sum(ws);u=x;timed=[]
        for w,n in zip(p,ws):
            v=u+(y-x)*n/tot;timed.append([w.strip('.,:!?').upper(),round(t+u,3),round(t+v,3),1 if w.strip('.,:!?').lower() in C['key'] else 0]);u=v
        g=[]
        for w in timed:
            if g and (len(g)>=3 or len(' '.join(z[0] for z in g+[w]))>15): caps.append(g);g=[]
            g.append(w)
        if g: caps.append(g)
    t+=d+(C.get('rewind',.5) if i==0 else C.get('gap',.12))
total=round((t+.55)*30)/30
json.dump({'starts':starts,'dur':durs,'total':total,'caps':caps},open('tl.json','w'))
print([round(x,2) for x in starts],[round(x,2) for x in durs],total)
