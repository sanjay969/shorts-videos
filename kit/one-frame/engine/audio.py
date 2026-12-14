import numpy as np,soundfile as sf,json
T=json.load(open('tl.json'));E=json.load(open('events.json'));C=json.load(open('lines.json'))
sr=48000;n=int(T['total']*sr);vox=np.zeros(n);fx=np.zeros(n);bed=np.zeros(n);rng=np.random.default_rng(3)
def put(buf,t,x,g=1):
    i=max(0,int(t*sr));m=min(len(x),n-i)
    if m>0: buf[i:i+m]+=x[:m]*g
def tt(d): return np.arange(int(d*sr))/sr
def lp(x,k): return np.convolve(x,np.ones(k)/k,'same')
def whoosh(d=.55):
    t=tt(d);x=rng.standard_normal(len(t));a=lp(x,40);b=lp(x,8);u=t/d;return (a*(1-u)+b*u*.5)*np.sin(np.pi*u)**2*2.4
def pop(f=520):
    t=tt(.14);return np.sin(2*np.pi*(f*t+900*t*t))*np.exp(-t*30)+rng.standard_normal(len(t))*np.exp(-t*300)*.4
def boom():
    t=tt(1.3);return np.sin(2*np.pi*(68*t-18*t*t))*np.exp(-t*3)+lp(rng.standard_normal(len(t)),120)*np.exp(-t*4)*3
def riser(d):
    t=tt(d);return lp(rng.standard_normal(len(t)),10)*(t/d)**2*1.4
for i,a in enumerate(T['starts']):
    v,r=sf.read('v%d.wav'%i);v=np.interp(tt(len(v)/r),np.arange(len(v))/r,v);put(vox,a,v,.9/max(abs(v).max(),.01))
for t in E['whoosh']: put(fx,t,whoosh(),.3)
for k,t in enumerate(E['pop']): put(fx,t,pop(420+(k%6)*75),.16)
for t in E['boom']: put(fx,t,boom(),.55)
put(fx,T['starts'][1]-C.get('rewind',.5),whoosh(.5)[::-1],.6)
put(fx,T['total']-.9,riser(.9),.25)
# music bed
notes=C['chords'];beat=C.get('beat',.5);t=tt(T['total'])
for k in range(int(T['total']/beat)+1):
    f=notes[(k//8)%len(notes)];d=tt(beat);x=(np.sin(2*np.pi*f*d)+.4*np.sin(2*np.pi*f*2*d)+.2*np.sin(2*np.pi*f*3*d))*np.exp(-d*5)
    put(bed,k*beat,x)
    if k%2==0:
        h=rng.standard_normal(int(.03*sr))*np.exp(-np.arange(int(.03*sr))/300);put(bed,k*beat+beat/2,h,.22)
    if k%8==0:
        p=tt(beat*8);put(bed,k*beat,(np.sin(2*np.pi*f*3*p)+np.sin(2*np.pi*f*4.01*p))*np.sin(np.pi*p/p[-1])**2,.22)
if C.get('amb')=='water': bed+=lp(rng.standard_normal(n),30)*1.6*(.7+.3*np.sin(t*1.7))
if C.get('amb')=='night': bed+=np.sin(2*np.pi*4300*t)*(np.sin(2*np.pi*11*t)>.6)*(np.sin(2*np.pi*.7*t)>0)*.05
# duck music under voice
env=lp(np.abs(vox),int(sr*.12));duck=1-.6*np.clip(env/.06,0,1)
mix=vox+fx+bed*.11*duck
sf.write('mix.wav',np.tanh(mix*.95),sr)
