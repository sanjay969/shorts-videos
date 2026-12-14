import numpy as np,soundfile as sf,json
T=json.load(open('tl.json'));E=json.load(open('events.json'))
sr=48000;n=int(T['total']*sr);vox=np.zeros(n);fx=np.zeros(n);bed=np.zeros(n);rng=np.random.default_rng(5)
def put(buf,t,x,g=1):
    i=max(0,int(t*sr));m=min(len(x),n-i)
    if m>0: buf[i:i+m]+=x[:m]*g
def tt(d): return np.arange(int(d*sr))/sr
def lp(x,k): return np.convolve(x,np.ones(k)/k,'same')
def noise(d): return rng.standard_normal(int(d*sr))
def boom():
    t=tt(1.2);return np.sin(2*np.pi*(75*t-22*t*t))*np.exp(-t*4)+lp(noise(1.2),90)*np.exp(-t*6)*3
def glass():
    t=tt(.7);x=sum(np.sin(2*np.pi*f*t)*np.exp(-t*d) for f,d in ((2100,11),(3150,14),(4700,19),(6100,23)))*.25
    return x+np.diff(noise(.7),prepend=0)*np.exp(-t*14)*.5
def thunk(f=140):
    t=tt(.22);return np.sin(2*np.pi*f*t)*np.exp(-t*24)+np.diff(noise(.22),prepend=0)*np.exp(-t*90)*.7
def click():
    t=tt(.09);return np.sin(2*np.pi*1700*t)*np.exp(-t*90)+noise(.09)*np.exp(-t*350)*.6
def chime(f):
    t=tt(.6);return (np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*f*2.01*t))*np.exp(-t*8)
def pad(fs,d):
    t=tt(d);return sum(np.sin(2*np.pi*f*t)+.3*np.sin(2*np.pi*f*2.003*t) for f in fs)/len(fs)*np.sin(np.pi*t/d)**.7
for i,a in enumerate(T['starts']):
    v,r=sf.read('v%d.wav'%i);v=np.interp(tt(len(v)/r),np.arange(len(v))/r,v);put(vox,a,v,.9/max(abs(v).max(),.01))
for t in E['hit']: put(fx,t,boom(),.6);put(fx,t,glass(),.4)
put(fx,E['rew'],pad([220,330,440],.4)*np.linspace(0,1,int(.4*sr)),.2)
for t in E['click']: put(fx,t,click(),.5)
put(fx,E['off'],boom(),.35)
for t in E['um']: put(fx,t,thunk(230),.45)
for i,t in enumerate(E['crack']): put(fx,t,thunk(120+(i%3)*30),.35);put(fx,t,glass(),.12 if i<2 else .06)
for t in E['moon']: put(fx,t,thunk(75),.18)
for i,t in enumerate(E['burn']): put(fx,t,chime([880,1047,1319,1568][i%4]),.09)
put(fx,E['on'],pad([261.6,329.6,392,523],1.8),.3)
off,on=E['off'],E['on']
# tension: heartbeat while the air is off
t0=off+.2
while t0<on-.2:
    for d,g in ((0,1),(.2,.65)):
        x=tt(.2);put(bed,t0+d,np.sin(2*np.pi*55*x)*np.exp(-x*20),4*g)
    t0+=.72
put(bed,off,pad([73.4,77.8,110],on-off),.7)
# calm plucked melody while the air is on
mel=[392,440,523,440,392,330,349,392];beat=.375;k=0;t0=0
while t0<T['total']:
    if not (off-.1<t0<on):
        x=tt(.5);f=mel[k%8];put(bed,t0,(np.sin(2*np.pi*f*x)+.25*np.sin(2*np.pi*f*3*x))*np.exp(-x*9),.8)
        if k%4==0: put(bed,t0,pad([f/4,f/4*1.5],beat*4),.8)
    t0+=beat;k+=1
env=lp(np.abs(vox),int(sr*.12));duck=1-.6*np.clip(env/.06,0,1)
sf.write('mix.wav',np.tanh((vox+fx+bed*.085*duck)*.95),sr)
