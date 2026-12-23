import numpy as np,soundfile as sf,json,sys
D='/home/claude/work/node_modules/@fastmotion/sfx/sounds/'
T=json.load(open('tl.json'));X=json.load(open('sfx.json'))
sr=48000;n=int(T['total']*sr);vox=np.zeros(n);fx=np.zeros(n);bed=np.zeros(n)
def load(p):
    a,r=sf.read(D+p)
    if a.ndim>1:a=a.mean(1)
    if r!=sr:a=np.interp(np.arange(int(len(a)*sr/r))/sr,np.arange(len(a))/r,a)
    return a
def put(buf,t,x,g=1):
    i=max(0,int(t*sr));m=min(len(x),n-i)
    if m>0:buf[i:i+m]+=x[:m]*g
for i,a in enumerate(T['starts']):
    v,r=sf.read('v%d.wav'%i);v=np.interp(np.arange(int(len(v)*sr/r))/sr,np.arange(len(v))/r,v);put(vox,a,v,.9/max(abs(v).max(),.01))
for t,f,g in X['fx']:
    x=load(f);x=x/max(abs(x).max(),.01);put(fx,t,x,g)
b=load('shimmers/shimmer-long-soft.flac');b=b/max(abs(b).max(),.01);t0=0
while t0<T['total']:
    w=b*np.hanning(len(b))**.5;put(bed,t0,w,X.get('bed',.05));t0+=1.2
env=np.convolve(np.abs(vox),np.ones(int(sr*.12))/int(sr*.12),'same');duck=1-.55*np.clip(env/.06,0,1)
sf.write('mix.wav',np.tanh(vox+fx*duck**.5+bed*duck),sr)
print('mix ok',T['total'])
