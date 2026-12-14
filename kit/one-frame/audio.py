import numpy as np,soundfile as sf,json,subprocess
T=json.load(open('tl.json'));sr=48000;n=int(T['total']*sr)+1;mix=np.zeros(n);rng=np.random.default_rng(3)
def put(t,x,g=1):
    i=int(t*sr);m=min(len(x),n-i)
    if m>0: mix[i:i+m]+=x[:m]*g
def tt(d): return np.arange(int(d*sr))/sr
def whoosh(d=.45):
    t=tt(d);x=rng.standard_normal(len(t));k=np.ones(24)/24;x=np.convolve(x,k,'same');return x*np.sin(np.pi*t/d)**2*2.2
def pop(f=520):
    t=tt(.16);return np.sin(2*np.pi*(f*t+900*t*t))*np.exp(-t*28)
def boom():
    t=tt(1.1);return np.sin(2*np.pi*(70*t-18*t*t))*np.exp(-t*3.5)
def crackle(d):
    x=np.zeros(int(d*sr))
    for _ in range(int(d*38)):
        i=rng.integers(0,len(x)-900);L=rng.integers(60,800);x[i:i+L]+=rng.standard_normal(L)*np.exp(-np.arange(L)/(L/4))*rng.random()
    b=np.convolve(rng.standard_normal(len(x)),np.ones(60)/60,'same')
    return x*.5+b*.6
S=T['seg'];st=T['starts']
# voice
for i,a in enumerate(st):
    v,r=sf.read('v%d.wav'%i);v=np.interp(tt(len(v)/r),np.arange(len(v))/r,v);put(a,v,.95/max(abs(v).max(),.01))
put(0,boom(),.55);put(0,crackle(S[0][1]),.22);put(S[1][0],whoosh(.4),.5)
for s in S[2:]: put(s[0]-.15,whoosh(),.28)
def vid(seg,scene):
    a,b,p,q=S[seg];return a+(scene-p)/(q-p)*(b-a)
for f,x in ((520,1.4),(640,1.95)): put(vid(2,x),pop(f),.35)
for i in range(14): put(vid(3,3.0+i*.13),pop(500+i*55),.14)
put(vid(3,4.9),pop(1400),.35)
for x in (5.6,5.8,6.0,6.1,6.2,6.3,6.4,6.5): put(vid(4,x),pop(300),.25)
f0=vid(5,7.1);put(f0,whoosh(.8),.6);put(f0,boom(),.4);c=crackle(T['total']-f0);put(f0,c,.22)
# music bed: low minor pulse
t=tt(T['total']);notes=[110,87.31,98,82.41];bed=np.zeros(len(t))
for k in range(int(T['total']/.5)+1):
    f=notes[(k//8)%4];d=tt(.5);x=(np.sin(2*np.pi*f*d)+.4*np.sin(2*np.pi*f*2*d)+.25*np.sin(2*np.pi*f*3*d))*np.exp(-d*5)
    i=int(k*.5*sr);m=min(len(x),len(bed)-i)
    if m>0: bed[i:i+m]+=x[:m]
    if k%2==0:
        h=rng.standard_normal(int(.03*sr))*np.exp(-np.arange(int(.03*sr))/300);m=min(len(h),len(bed)-i-int(.25*sr))
        if m>0: j=i+int(.25*sr);bed[j:j+m]+=h[:m]*.25
mix[:len(bed)]+=bed*.075
mix=np.tanh(mix*.95);sf.write('mix.wav',mix,sr)
