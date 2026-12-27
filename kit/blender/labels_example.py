import sys;sys.argv=['x','t='] if False else ['x']
import scene as s,json
from bpy_extras.object_utils import world_to_camera_view as w2c
def track(pt,a,b):
    X=[];Y=[]
    for f in range(round(a*30),round(b*30)+1):
        s.state(f);s.S.frame_set(s.S.frame_current);s.bpy.context.view_layer.update();q=w2c(s.S,s.cam,s.V(pt(f/30)));X.append(round(q.x*1080));Y.append(round((1-q.y)*1920))
    return dict(px=X,py=Y)
L=[dict(t0=0,t1=2.6,text='BULB LIT',x=540,y=270,size=128,big=True,cut=True),dict(t0=0,t1=2.6,text='TOWN',x=540,y=400,size=128,big=True,cut=True,accent=True),
 dict(t0=3.3,t1=5.15,text='DEC 31, 1879',x=540,y=300,size=100,big=True),dict(t0=3.6,t1=5.15,text='Menlo Park, New Jersey',x=540,y=410,size=46),
 dict(t0=13.95,t1=16.1,text='Extra trains',x=540,y=330,size=64),
 dict(t0=18.4,t1=19.95,text='A glowing thread',x=540,y=300,**track(lambda t:(0,0,2.53),18.4,19.95)),
 dict(t0=20.4,t1=24.2,text='Source: Edison Papers (Rutgers), HISTORY.com',x=540,y=1530,size=32),dict(t0=25.0,t1=27.6,text='SUBSCRIBE',x=540,y=1520,size=56,accent=True),
 dict(t0=8.7,t1=9.95,text='The lab: 25',x=540,y=560),dict(t0=10.25,t1=11.4,text='The office: 8',x=540,y=560),dict(t0=11.7,t1=13.2,text='Street and houses: 20',x=540,y=560)]
def runs(a,b):
    prev=None;out=[]
    for f in range(round(a*30),round(b*30)):
        c=sum(v>.4 for v in s.wins(f/30))
        if c!=prev:out.append([c,f/30,b]);
        if prev is not None and c!=prev:out[-2][2]=f/30
        prev=c
    return out
for a,b in ((8.45,13.25),(20.25,22.35)):
    for c,x,y in runs(a,b):L.append(dict(t0=x,t1=y,text=str(c),x=540,y=290,size=170,big=True,cut=True,accent=True))
    L.append(dict(t0=a,t1=b,text='LAMPS LIT',x=540,y=430,size=62,big=True,cut=True))
json.dump(L,open('labels.json','w'));print(len(L),[l['text'] for l in L if l['text'].isdigit()][-3:],L[5]['px'][::12],L[5]['py'][::12])
