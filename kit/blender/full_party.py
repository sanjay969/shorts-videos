import sys,os,math,random,time,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy,numpy as np,modes as Mo
from mathutils import Vector
A=dict(x.split('=') for x in sys.argv[1:] if '=' in x);TL=json.load(open('tl.json'));N=round(TL['total']*30);st=TL['starts'];random.seed(11)
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;S.render.fps=30;Mo.setup(A.get('off',''))
O=bpy.ops.mesh;ob=lambda:bpy.context.object;V=Vector
cl=lambda u:min(1,max(0,u));ez=lambda u:(lambda u:u*u*u*(u*(u*6-15)+10))(cl(u));PI=math.pi
def add(m,smooth=False,bevel=0,par=None):
    o=ob();o.data.materials.append(m.m if hasattr(m,'m') else m)
    if smooth:
        for p in o.data.polygons:p.use_smooth=True
    if bevel:
        b=o.modifiers.new('b','BEVEL');b.width=bevel;b.segments=3;b.limit_method='ANGLE'
    if par:o.parent=par
    return o
def box(x,y,z,w,d,h,m,bevel=.01,par=None,rot=(0,0,0)):
    O.primitive_cube_add(size=1,location=(x,y,z),rotation=rot);o=ob();o.scale=(w,d,h);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);return add(m,False,bevel,par)
def cyl(x,y,z,r,h,m,rot=(0,0,0),par=None,v=48,r2=None,bevel=.008):
    O.primitive_cone_add(vertices=v,radius1=r,radius2=r if r2 is None else r2,depth=h,location=(x,y,z),rotation=rot);return add(m,False,bevel,par)
def sph(x,y,z,r,m,par=None):O.primitive_uv_sphere_add(radius=r,segments=48,ring_count=24,location=(x,y,z));return add(m,True,0,par)
def torus(x,y,z,R,r,m,rot=(0,0,0),par=None):O.primitive_torus_add(major_radius=R,minor_radius=r,major_segments=72,minor_segments=14,location=(x,y,z),rotation=rot);return add(m,True,0,par)
def lathe(pts,m,loc,seg=80,par=None):
    vs=[];fs=[]
    for r,z in pts:
        for i in range(seg):a=i*2*PI/seg;vs.append((r*math.cos(a),r*math.sin(a),z))
    for j in range(len(pts)-1):
        for i in range(seg):k=(i+1)%seg;fs.append((j*seg+i,j*seg+k,(j+1)*seg+k,(j+1)*seg+i))
    me=bpy.data.meshes.new('l');me.from_pydata(vs,[],fs);me.update();o=bpy.data.objects.new('l',me);S.collection.objects.link(o);o.location=loc;me.materials.append(m.m if hasattr(m,'m') else m)
    for p in me.polygons:p.use_smooth=True
    if par:o.parent=par
    return o
def fine(p,k=5):
    out=[]
    for i in range(len(p)-1):
        a=p[max(i-1,0)];b=p[i];c=p[i+1];d=p[min(i+2,len(p)-1)]
        for j in range(k):
            t=j/k;f=lambda q:.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t*t+(3*b[q]-a[q]-3*c[q]+d[q])*t**3);out.append((max(0,f(0)),f(1)))
    return out+[p[-1]]
# ---- materials ----
table=Mo.wood('table',(.03,.012,.006),(.10,.042,.018),(.19,.085,.036),.55)
def metal(name,c1,c2,lo=.12,hi=.4):
    m=Mo.Mat(name,c2,.25,1);n=m.noise(m.coords(),5,8);m.link(m.ramp(n,[(.34,c1),(.62,c2)]),'Base Color');m.rough(n,hi,lo);return m
gold=metal('gold',(.45,.24,.07),(.95,.65,.27));steel=metal('steel',(.35,.36,.38),(.75,.76,.78),.08,.3);iron=metal('iron',(.02,.02,.022),(.09,.09,.1),.25,.5)
walnut=Mo.wood('walnut',(.05,.02,.01),(.16,.07,.03),(.28,.13,.06),.7);dark=Mo.Mat('dark',(.015,.015,.018),.35,0,.6);ivory=Mo.Mat('ivory',(.78,.72,.6),.4,0,.3);redm=Mo.Mat('redm',(.62,.02,.015),.25,0,.8)
glass=Mo.glass('glass',1.5);wine=Mo.glass('wine',1.33,(1,.86,.42));wine.set('Emission Color',(1,.5,.1,1));wine.set('Emission Strength',.06)
def glow(name,col,s):
    m=bpy.data.materials.new(name);m.use_nodes=True;t=m.node_tree;t.nodes.clear();e=t.nodes.new('ShaderNodeEmission');e.inputs[0].default_value=(*col,1);oi=t.nodes.new('ShaderNodeObjectInfo');sp=t.nodes.new('ShaderNodeSeparateColor');mu=t.nodes.new('ShaderNodeMath');mu.operation='MULTIPLY';mu.inputs[1].default_value=s;o=t.nodes.new('ShaderNodeOutputMaterial');L=t.links;L.new(oi.outputs['Color'],sp.inputs[0]);L.new(sp.outputs[0],mu.inputs[0]);L.new(mu.outputs[0],e.inputs[1]);L.new(e.outputs[0],o.inputs[0]);return m
def plight(loc,p,col,size=.1):
    d=bpy.data.lights.new('p','POINT');d.energy=p;d.color=col;d.shadow_soft_size=size if Mo.on(5) else .001;o=bpy.data.objects.new('p',d);o.location=loc;S.collection.objects.link(o);o.visible_camera=o.visible_transmission=o.visible_glossy=False;return o
# ---- table, wall, night window with city lights ----
box(3,-3,-.25,60,26,.5,table,.02);wall=Mo.plaster('wall',(.10,.085,.10));O.primitive_plane_add(size=80,location=(3,9.6,8),rotation=(PI/2,0,0));add(wall)
night=glow('night',(.05,.09,.22),.38);bok=[glow('b%d'%i,c,s) for i,(c,s) in enumerate([((1,.5,.17),9),((1,.65,.32),9),((1,.14,.06),8),((.35,.6,1),7)])]
for wx in (-3.4,6.6,15.5):
    O.primitive_plane_add(size=1,location=(wx,9.5,6.4),rotation=(PI/2,0,0));p=ob();p.scale=(5.6,7.6,1);p.data.materials.append(night);p.color=(1,0,0,1)
    for dx in (-2.85,0,2.85):box(wx+dx,9.42,6.4,.16,.16,7.8,walnut,.02)
    for dz in (-3.85,0,3.85):box(wx,9.42,6.4+dz,5.8,.16,.16,walnut,.02)
    for i in range(34):O.primitive_uv_sphere_add(radius=random.uniform(.05,.1),segments=10,ring_count=6,location=(wx+random.uniform(-2.7,2.7),9.45,2.7+random.random()**1.7*5));p=add(bok[random.choice([0,0,1,1,2,3])],True);p.color=(1,0,0,1)
# warm fairy lights along the back of the table
for i in range(46):
    x=-9+i*.62;O.primitive_uv_sphere_add(radius=.05,segments=12,ring_count=8,location=(x,5.4+.35*math.sin(i*1.3),.07+.16*abs(math.sin(i*.9))));p=add(bok[1],True);p.color=(1.4,0,0,1)
# ---- champagne flute (hero) at x=0 ----
OUT=[(0,0),(.62,.0),(.64,.03),(.4,.08),(.12,.16),(.065,.4),(.06,.95),(.085,1.3),(.24,1.52),(.42,1.85),(.52,2.3),(.555,2.8),(.545,3.3),(.51,3.75)]
OUT=fine(OUT);INN=fine([(0,1.5),(.17,1.56),(.375,1.86),(.478,2.3),(.515,2.8),(.507,3.3),(.482,3.75)],8)
def rin(z):
    for (r0,z0),(r1,z1) in zip(INN,INN[1:]):
        if z0<=z<=z1:return r0+(r1-r0)*(z-z0)/max(1e-6,z1-z0)
    return INN[-1][0]
flute=lathe(OUT+[(.495,3.768)]+INN[::-1],glass,(0,0,0),96);flute.visible_shadow=False
Z0,Z1=1.53,3.62 # empty .. 0.10 line and a little more
def level(b):return Z0+(3.42-Z0)*(b/.10)**.86 # height for a "blood alcohol" value
nl=14;ns=64;liq=lathe([(0,0)]*(nl+1)+[(0,0)]*4,wine,(0,0,0),ns);liq.visible_shadow=False
def setliq(z,t,slosh):
    pts=[(max(.001,rin(Z0+(z-Z0)*(k/nl))-.006),Z0+(z-Z0)*(k/nl)) for k in range(nl+1)];R=pts[-1][0];pts+= [(R*.97,z-.012),(R*.6,z-.016),(R*.25,z-.016),(.0005,z-.016)]
    a=np.arange(ns)*2*PI/ns;co=[]
    for i,(r,zz) in enumerate(pts):
        x,y=r*np.cos(a),r*np.sin(a);h=np.full(ns,zz)
        if i>=nl:h=h+slosh*(x*math.sin(t*9)+y*math.cos(t*7))+.004*np.sin(18*x+t*8)
        co.append(np.stack([x,y,h],1))
    liq.data.vertices.foreach_set('co',np.concatenate(co).astype(np.float32).ravel());liq.data.update()
bubm=Mo.glass('bub',1.0);bubm=Mo.Mat('bub',(1,.9,.65),.05,0,1);bubm.set('Alpha',.55);bub=[]
for i in range(70):
    O.primitive_uv_sphere_add(radius=1,segments=12,ring_count=8);p=add(bubm,True);p.visible_shadow=False;bub.append((p,random.uniform(0,2*PI),random.random()**.5,random.random(),random.uniform(.5,1.0),random.uniform(.007,.017)))
# scale etched next to the glass: a brass ruler with marks
RX=.98;box(RX,.1,2.05,.1,.05,3.7,gold,.012);cyl(RX,.1,.1,.24,.2,gold,bevel=.03)
for b in range(0,12):zz=level(b/100) if b else Z0;box(RX-.11,.07,zz,.16 if b%5 else .26,.03,.022,ivory,.004)
box(RX-.24,.04,level(.08),.56,.05,.05,redm,.012)
# ---- alarm clock at x=-2.6 ----
CX=-2.75;bpy.ops.object.empty_add(location=(CX,.7,1.55));CK=ob();fr_=(PI/2,0,0)
cyl(0,0,0,1.18,.62,gold,fr_,CK,96,bevel=.06);cyl(0,-.33,0,1.04,.03,ivory,fr_,CK,96,bevel=0);torus(0,-.34,0,1.09,.075,gold,fr_,CK)
for h in range(12):
    a=h*PI/6;box(.86*math.sin(a),-.355,.86*math.cos(a),.05 if h%3 else .085,.02,.17 if h%3 else .24,dark,.004,CK,(0,a,0))
for h in range(60):
    if h%5:a=h*PI/30;box(.95*math.sin(a),-.355,.95*math.cos(a),.014,.012,.05,dark,0,CK,(0,a,0))
def hand(l,w,y,m):
    bpy.ops.object.empty_add(location=(0,y,0));e=ob();e.parent=CK;box(0,0,l/2-.1,w,.018,l,m,.006,e);return e
HH=hand(.62,.075,-.375,dark);MH=hand(.92,.052,-.4,dark);SH=hand(.98,.018,-.42,redm);cyl(0,-.42,0,.07,.05,gold,fr_,CK,bevel=.015)
for s_ in (-1,1):
    o=sph(s_*.62,0,1.22,.42,gold,CK);o.scale=(1,.85,.72);o.rotation_euler=(0,s_*.45,0);box(s_*.72,0,-1.2,.13,.16,.62,gold,.04,CK,(0,-s_*.42,0))
torus(0,0,1.52,.2,.045,gold,fr_,CK);HM=cyl(0,0,1.28,.035,.42,iron,par=CK,v=16);hb=sph(0,0,1.45,.09,iron,CK)
# ---- reaction race at x=5: two polished rails, steel ball (rested) and copper ball (tired) ----
QX=4.0;copper=metal('copper',(.32,.09,.04),(.9,.4,.22))
box(QX+2.2,.6,.22,6.0,2.3,.44,walnut,.06)
for y in (.05,1.15):
    for d in (-.17,.17):cyl(QX+2.2,y+d,.56,.035,5.7,gold,(0,PI/2,0),v=20)
    for x in (-.5,1.3,3.1,4.9):box(QX+x,y,.49,.08,.5,.1,gold,.01)
box(QX+3.05,.6,1.32,.07,1.9,.07,redm,.01);[box(QX+3.05,y,.88,.07,.07,.88,gold,.01) for y in (-.33,1.53)]
b1=sph(0,.05,.86,.29,steel);b2=sph(0,1.15,.86,.29,copper)
for y,m in ((.05,steel),(1.15,copper)):box(QX-.55,y,.75,.1,.6,.5,m,.02)
# ---- car keys near the glass ----
KX=1.95;bpy.ops.object.empty_add();KY=ob();torus(0,0,.0,.3,.028,steel,par=KY)
bpy.ops.object.empty_add();K1=ob();K1.parent=KY;box(.62,0,0,.72,.42,.14,dark,.06,K1);box(1.35,0,0,.85,.13,.05,steel,.01,K1)
for i in range(5):box(1.2+i*.13,-.075,0,.06,.06+.02*(i%2),.05,steel,.004,K1)
for i,c in enumerate((redm,ivory)):cyl(.52+.26*i,0,.075,.08,.02,c,par=K1,v=30)
bpy.ops.object.empty_add();K2=ob();K2.parent=KY;box(.55,0,0,.4,.36,.045,gold,.05,K2);box(1.0,0,0,.6,.1,.045,gold,.008,K2);K2.rotation_euler=(0,0,-.75)
# ---- bedside lamp at x=-5.6 and pillow ----
LX=-6.0;lathe(fine([(0,0),(.6,0),(.58,.08),(.2,.2),(.12,.5),(.3,.95),(.33,1.25),(.14,1.6),(.06,1.75),(.06,2.1)]),gold,(LX,1.2,0))
sh=Mo.Mat('shade',(.8,.62,.4),.8);sh.set('Emission Color',(1,.55,.22,1));shade=lathe([(1.05,2.0),(.62,3.35)],sh,(LX,1.2,0));LP=plight((LX,1.2,2.6),0,(1,.58,.26),.25);shade.visible_shadow=False
# party things: gold confetti on the table, champagne cork, streamers
cf=[gold,redm,ivory,copper]
for i in range(150):
    x=random.uniform(-5,9.5);y=random.uniform(-2.6,3.6)
    if abs(x)<.8 and abs(y)<.8 or (3.2<x<9.4 and -.7<y<1.9):continue
    box(x,y,.012,random.uniform(.05,.12),random.uniform(.04,.09),.008,random.choice(cf),0,rot=(random.uniform(-.1,.1),random.uniform(-.1,.1),random.uniform(0,3)))
FC=[]
for i in range(90):o=box(0,0,-3,random.uniform(.05,.1),random.uniform(.04,.08),.008,random.choice(cf),0);FC.append((o,random.uniform(-2.8,4.0),random.uniform(-1.4,3.0),random.uniform(4.6,8.5),random.uniform(1.5,2.6),random.uniform(0,6.28),random.uniform(3,8)))
# ---- lights ----
Mo.area((-4,-6,7.5),(0,0,1.6),3.2,560,(1,.72,.46));RM=Mo.area((3.2,6.5,5.5),(0,0,2),2.6,620,(.45,.62,1));Mo.area((9,-5,7),(6,.6,.6),3,480,(1,.74,.5));Mo.area((-9,4,6),(-3,.5,1.5),2.5,300,(.5,.62,1))
BK=plight((0,1.6,1.1),46,(1,.62,.28),.3)
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.13,.13,.22,1);w.node_tree.nodes['Background'].inputs[1].default_value=.4
# caustic glow the wine throws on the table (rays through a liquid column, from the back light)
CS=Mo.Caustic(table,(-2.2,-3.4,4.4),0,700,(1,.62,.2));table.link(CS.out,'Emission Color');table.set('Emission Strength',1)
rg=np.random.default_rng(4);NR=420000
def caus(z):
    """light from BK's direction through the filled part of the flute, treated as a vertical glass-like column"""
    if z<Z0+.08:CS.put(np.zeros(1)+9,np.zeros(1)+9,0.);return
    src=np.array([.9,4.6,6.2]);zz=rg.uniform(Z0,z,NR);R=.47;off=rg.uniform(-R,R,NR)*.985;d0=np.array([0,0,(Z0+z)/2])-src;dh=d0[:2]/np.linalg.norm(d0[:2]);pr=np.array([-dh[1],dh[0]])
    hx=np.sqrt(R*R-off*off);P=np.stack([pr[0]*off-dh[0]*hx,pr[1]*off-dh[1]*hx,zz],1);D=P-src;D/=np.linalg.norm(D,axis=1)[:,None]
    n=np.stack([P[:,0]/R,P[:,1]/R,np.zeros(NR)],1);T,_=Mo.refract(D,n,1/1.34);T/=np.linalg.norm(T,axis=1)[:,None]
    a=(T[:,:2]**2).sum(1);b=2*(P[:,:2]*T[:,:2]).sum(1);k=-b/a;Q=P+k[:,None]*T;n2=-np.stack([Q[:,0]/R,Q[:,1]/R,np.zeros(NR)],1);X,ok=Mo.refract(T,n2,1.34);ok&=X[:,2]<-.05;kk=-Q[:,2]/np.where(ok,X[:,2],-1);L=Q+kk[:,None]*X;CS.put(L[ok,0],L[ok,1],3.0*(z-Z0)*2*R/NR,limit=22)
# ---- timing ----
T=st;T17=T[2];T24=T[4]
def bac(t):
    if t<1.75:return .012+.088*ez((t-.0)/1.65)**.9           # hook: the glass races to the top
    if t<T17-.1:return .10*(1-ez((t-2.35)/.95))+.0          # and drains again
    if t<T24:return .05*ez((t-T17-.15)/2.3)
    if t<T[7]:return .05+.05*ez((t-T24-.1)/1.9)
    if t<T[8]+.75:return .10*(1-ez((t-T[7]-.1)/1.7))
    return .012*ez((t-T[8]-.75)/.9)
def hours(t):
    if t<1.75:return 24*ez(t/1.65)
    if t<T17-.1:return 24*(1-ez((t-2.35)/.95))
    if t<T24:return 17*ez((t-T17-.15)/2.0)
    if t<T[6]-.35:return 17+7*ez((t-T24-.1)/1.5)
    if t<T[7]:return 16.86+.14*ez((t-T[6]+.1)/1.15)
    return 17+8*ez((t-T[7])/1.8)
KEY=[(0,(-.55,-6.3,2.75),(.08,0,2.35),.5),(1.7,(.45,-5.4,3.1),(.2,0,2.7),.5),(2.5,(.1,-6.0,3.3),(0,0,2.6),.6),(3.6,(-2.2,-6.6,2.2),(-2.75,.6,1.6),.6),(4.7,(-2.6,-6.2,2.0),(-2.7,.6,1.65),.6),(5.7,(.45,-6.1,2.8),(.3,0,2.4),.5),(7.75,(.65,-5.3,2.7),(.38,0,2.5),.45),
 (8.6,(4.7,-6.2,2.7),(4.6,.6,.95),.9),(9.9,(6.6,-6.0,2.6),(6.35,.6,.95),.9),(10.5,(6.8,-6.0,2.6),(6.6,.6,.95),.9),(11.4,(-.2,-6.4,2.8),(-.2,.2,2.3),.7),(12.4,(.55,-5.4,3.2),(.38,0,2.75),.5),(13.3,(.75,-4.5,3.55),(.46,0,3.12),.38),(16.45,(1.0,-4.2,3.7),(.46,0,3.16),.38),
 (17.3,(-2.3,-6.4,2.3),(-2.7,.6,1.7),.6),(18.1,(-2.5,-6.2,2.2),(-2.7,.6,1.72),.6),(18.95,(2.4,-5.6,2.6),(2.1,-.7,.55),.6),(20.0,(2.65,-5.1,2.4),(2.15,-.75,.5),.6),(20.9,(.05,-7.4,2.7),(.0,.1,2.1),.7),(22.0,(-.5,-6.9,2.75),(-.05,0,2.25),.6),(N/30,(-.55,-6.3,2.75),(.08,0,2.35),.5)]
cd=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd);S.collection.objects.link(cam);S.camera=cam;cd.sensor_fit='VERTICAL';cd.sensor_height=24;cd.lens=34;cd.dof.use_dof=True;cam.rotation_mode='QUATERNION'
def camat(t):
    for a,b in zip(KEY,KEY[1:]):
        if t<=b[0]:
            u=ez((t-a[0])/(b[0]-a[0]));p=V(a[1]).lerp(V(b[1]),u);k=V(a[2]).lerp(V(b[2]),u);p+=V((.03*math.sin(t*1.3),0,.025*math.sin(t*1.7+1)));return p,k,a[3]+(b[3]-a[3])*u
    return V(KEY[-1][1]),V(KEY[-1][2]),KEY[-1][3]
KD=19.0 # keys touch the table
def keypose(t):
    """drop, two small bounces, slide to rest"""
    g=22;x=t-KD
    if x<0:z=.1+.5*g*x*x;r=x*5
    else:
        z=.1;v=2.6;t0=0
        for _ in range(4):
            d=2*v/g
            if x<t0+d:z=.1+v*(x-t0)-.5*g*(x-t0)**2;break
            t0+=d;v*=.42
        r=.5*math.exp(-x*6)*math.sin(x*26)*.5
    return z,r,min(0,x),x
def state(f):
    t=f/30;b=bac(t);z=level(b) if b>.0005 else Z0+.02;z=max(Z0+.03,z);db=abs(bac(t+.05)-bac(t-.05));setliq(z,t,min(.05,.012+db*1.6));caus(z)
    for o,a,rr,ph,sp,r in bub:
        k=(t*sp*.8+ph)%1;zz=Z0+.05+(z-Z0-.07)*k;R=rin(zz)*.86*rr
        vis=z>Z0+.25;o.location=(R*math.cos(a+k*1.5),R*math.sin(a+k*1.5),zz) if vis else (0,0,-4);q=r*(.55+.6*k);o.scale=(q,q,q)
    h=hours(t);HH.rotation_euler=(0,(7+h)/12*2*PI,0);MH.rotation_euler=(0,h*2*PI,0);SH.rotation_euler=(0,t*2*PI/6,0)
    ring=cl((t-T[6]-.1)/.1)*(1-cl((t-T[6]-1.55)/.2));CK.location.x=CX+.02*math.sin(t*95)*ring;CK.rotation_euler=(0,.02*math.sin(t*88)*ring,0);HM.location.x=hb.location.x=.17*math.sin(t*70)*ring
    # race: rested ball crosses the line, the tired one is at half the way
    u=max(0,t-T[3]-.35);s1=min(4.3,1.9*u*u if u<1.25 else 2.97+2.4*(1-math.exp(-2*(u-1.25)))*.55);s2=min(4.0,.95*u*u if u<1.6 else 2.43+1.5*(1-math.exp(-2*(u-1.6))));b1.location=(QX-.1+s1,.05,.86);b2.location=(QX-.1+s2,1.15,.86);b1.rotation_euler=(0,s1/.29,0);b2.rotation_euler=(0,s2/.29,0)
    kz,kr,kx,x=keypose(t);KY.location=(1.35+.35*(1-math.exp(-max(0,x)*5)),-.95,kz if t>KD-.9 else 9);KY.rotation_euler=(kr,-.9*min(0,x)*2+kr*.6,.25+min(0,x)*3);K1.rotation_euler=(0,.6*min(0,x),.12-.5*min(0,x));K2.rotation_euler=(0,0,-.75+.6*min(0,x))
    for o,xx,yy,zz,v,ph,sp in FC:
        a=t-T[6]-.35;zz=zz-v*a if a>0 else -3;zz=zz if a<=0 else max(.015,zz);o.location=(xx+.25*math.sin(a*2+ph)*(zz>.02),yy,zz);o.rotation_euler=(a*sp if zz>.02 else 0,a*sp*.7 if zz>.02 else 0,ph)
    on=1-ez((t-T[7]-.05)/.5)+ez((t-T[8]-.9)/.8);sh.set('Emission Strength',1.3*on);LP.data.energy=150*on
    p,k,ap=camat(t);cam.location=p;cam.rotation_quaternion=(k-p).to_track_quat('-Z','Y');cd.dof.focus_distance=(k-p).length-.25;cd.dof.aperture_fstop=ap
Mo.finish(S,int(A.get('w',480)),int(A.get('spp',9)),float(A.get('exp',.5)));S.cycles.use_light_tree=True;S.cycles.max_bounces=9;S.cycles.diffuse_bounces=2 if Mo.on(7) else 0;S.cycles.transmission_bounces=9
if __name__=='__main__':
    out=A.get('out','fr');os.makedirs(out,exist_ok=True)
    for f in ([int(float(x)*30) for x in A['t'].split(',')] if 't' in A else range(int(A.get('a',0)),int(A.get('b',N)))):
        p=f'{out}/{f:04d}.png'
        if os.path.exists(p) and 't' not in A:continue
        t0=time.time();state(f);S.render.filepath=os.path.abspath(p);bpy.ops.render.render(write_still=True);print('frame',f,round(time.time()-t0,1),flush=True)
