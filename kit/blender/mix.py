"""python3 mix.py  (run inside a Short's folder; reads tl.json, sfx.json, v*.wav -> mix.wav)
sfx.json: {"music":"box"|"warm","sfx":[[time,"folder/name",gain,max_seconds],...],"chug":[[t0,t1,gain]],"roll":[[t0,t1,gain]]}"""
import json,numpy as np,soundfile as sf
SR=48000;T=json.load(open('tl.json'));C=json.load(open('sfx.json'));n=int(T['total']*SR);R=np.random.default_rng(3);X='../node_modules/@fastmotion/sfx/sounds/'
vox=np.zeros(n);fx=np.zeros((n,2));mu=np.zeros((n,2))
def put(b,t,x,g=1,pan=0):
    i=int(max(0,t)*SR);m=min(len(x),n-i)
    if m<=0:return
    if b.ndim==1:b[i:i+m]+=x[:m]*g;return
    if x.ndim==1:x=np.stack([x*(1-max(0,pan)),x*(1+min(0,pan))],1)
    b[i:i+m]+=x[:m]*g
def rs(x,r):return x if r==SR else np.stack([np.interp(np.arange(int(len(x)*SR/r))*r/SR,np.arange(len(x)),x[:,c]) for c in range(x.shape[1])],1)
for i,a in enumerate(T['starts']):
    v,r=sf.read(f'v{i}.wav');v=rs(v[:,None],r)[:,0];put(vox,a,v,.8/abs(v).max())
for t,name,g,mx in C['sfx']:
    x,r=sf.read(X+name+'.flac',always_2d=True);x=rs(x,r);x=np.repeat(x,2,1) if x.shape[1]==1 else x[:,:2];x=x/max(1e-6,abs(x).max());m=int(mx*SR)
    if len(x)>m:x=x[:m].copy();k=int(min(.25,mx/3)*SR);x[-k:]*=np.linspace(1,0,k)[:,None]
    put(fx,t,x,g)
def lp(x,k):return np.convolve(x,np.hanning(k)/np.hanning(k).sum(),'same')
for a,b,g in C.get('chug',[]): # steam engine: four soft puffs per turn
    t=a;i=0
    while t<b:
        d=np.arange(int(.17*SR))/SR;x=lp(R.standard_normal(len(d)),9)*np.exp(-d*22)*np.minimum(1,d*160);put(fx,t,x,g*(1.5 if i%4==0 else 1)*np.sin(np.pi*np.clip((t-a)/(b-a),.03,.97))**.5);t+=.125;i+=1
for a,b,g in C.get('roll',[]):
    d=np.arange(int((b-a)*SR))/SR;x=lp(R.standard_normal(len(d)),70)*5*np.clip(d/(b-a),0,1)*(1+.3*np.sin(2*np.pi*(6*d+9*d*d)));x[-2400:]*=np.linspace(1,0,2400);put(fx,a,x,g)
def note(f,d,box):
    t=np.arange(int(d*SR))/SR
    if box:return sum(a*np.sin(2*np.pi*f*k*t)*np.exp(-t*q) for k,a,q in ((1,1,3.2),(2.0,.25,5),(4.02,.22,8),(6.1,.08,14)))*np.minimum(1,t*400)
    return np.sin(2*np.pi*f*t+1.1*np.exp(-t*5)*np.sin(2*np.pi*f*t))*np.exp(-t*1.7)*np.minimum(1,t*180)
def pad(f,d):
    t=np.arange(int(d*SR))/SR;return sum(np.sin(2*np.pi*f*q*t+p) for q,p in ((1,0),(1.003,1),(.997,2),(2.001,1)))/4*np.sin(np.pi*np.clip(t/d,0,1))**.6
box=C['music']=='box';hz=lambda m:440*2**((m-69)/12)
if box:beat=.31;CH=[(57,[69,72,76,81,76,72]),(53,[69,72,77,81,77,72]),(48,[67,72,76,79,76,72]),(55,[67,71,74,79,74,71])]
else:beat=.265;CH=[(45,[57,64,69,72,69,64]),(41,[57,60,65,69,65,60]),(48,[55,64,67,72,67,64]),(43,[55,62,67,71,67,62])]
t=0;i=0
while t<T['total']:
    b,s=CH[(i//6)%4]
    if i%6==0:
        for m in (b,b+7,b+12):put(mu,t,pad(hz(m),beat*6.6),.16)
        put(mu,t,note(hz(b-(0 if box else 12)),1.6,False),.4)
    put(mu,t,note(hz(s[i%6]),1.5,box),.24 if i%6 else .32,(-.35,.35)[i%2]);t+=beat;i+=1
m=int(1.9*SR);ir=R.standard_normal((m,2))*np.exp(-np.arange(m)/SR*3.6)[:,None];ir/=np.sqrt((ir**2).sum(0))
def wet(x,g):
    L=len(x)+m;return x+g*np.fft.irfft(np.fft.rfft(x,L,axis=0)*np.fft.rfft(ir,L,axis=0),L,axis=0)[:len(x)]
mu=wet(mu,.45);fx=wet(fx,.12);mu*=.19/np.sqrt((mu**2).mean())*.30;e=lp(abs(vox)[::48],160).repeat(48)[:n];e=np.pad(e,(0,n-len(e)));duck=1-.55*np.clip(e/.06,0,1)
mu[-int(.5*SR):]*=np.linspace(1,.35,int(.5*SR))[:,None]
o=vox[:,None]+fx*(1-.25*np.clip(e/.06,0,1))[:,None]+mu*duck[:,None];o=np.tanh(o*.95);sf.write('mix.wav',o,SR)
q=lambda x:round(20*np.log10(np.sqrt((x**2).mean())+1e-9),1);print('voice',q(vox),'music',q(mu*duck[:,None]),'fx',q(fx),'peak',round(abs(o).max(),2))
