import sys,os,math,random,time
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy,numpy as np,modes as Mo
from mathutils import Vector
A=dict(x.split('=') for x in sys.argv[1:] if '=' in x);N=90
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;S.render.fps=30;Mo.setup(A.get('off',''))
O=bpy.ops.mesh;ob=lambda:bpy.context.object
def add(m,smooth=True):
    o=ob();o.data.materials.append(m.m if hasattr(m,'m') else m)
    if smooth:
        for p in o.data.polygons:p.use_smooth=True
    return o
Z=-1.9;SD=Vector((-.42,-.38,-1)).normalized();E=4.2
def tile(name,c1,c2,floor):
    m=Mo.Mat(name,c1,.18,0,.4);v=m.coords();b=m.new('TexBrick');b.offset=0;b.inputs['Scale'].default_value=1;b.inputs['Brick Width'].default_value=.42;b.inputs['Row Height'].default_value=.42;b.inputs['Mortar Size'].default_value=.014
    b.inputs['Color1'].default_value=(*c1,1);b.inputs['Color2'].default_value=(*(c2 if Mo.on(1) else c1),1);b.inputs['Mortar'].default_value=(.62,.68,.66,1);m.l.new(v,b.inputs['Vector']);m.link(b.outputs['Color'],'Base Color')
    inv=m.math('SUBTRACT',1,b.outputs['Fac']);m.bump(inv,.5,.02);m.rough(b.outputs['Fac'],.16,.8);return m
F=tile('floor',(.16,.5,.55),(.08,.36,.45),1);O.primitive_plane_add(size=16,location=(0,2,Z));add(F,False);FL=ob().name
B=(-4.2,-2.6,8.4);CS=Mo.Caustic(F,B,Z,1000,(1,.93,.8));F.link(CS.out,'Emission Color');F.set('Emission Strength',1)
Wm=tile('wall',(.1,.4,.5),(.05,.28,.4),0);O.primitive_plane_add(size=16,location=(0,5.2,0),rotation=(math.pi/2,0,0));add(Wm,False);ob().scale=(1,.29,1);ob().location.z=.0
st=Mo.Mat('stone',(.62,.57,.5),.6)
if Mo.on(1):n=st.noise(st.coords(),6,10);st.link(st.ramp(n,[(.35,(.42,.37,.31)),(.65,(.72,.67,.6))]),'Base Color');st.bump(n,.4,.03)
O.primitive_cube_add(size=1,location=(0,7.2,.32));q=ob();q.scale=(16,4,.24);bpy.ops.object.transform_apply(scale=True);add(st,False);bv=q.modifiers.new('b','BEVEL');bv.width=.08;bv.segments=4
# water
G=150;SZ=11.;O.primitive_grid_add(x_subdivisions=G,y_subdivisions=G,size=SZ,location=(0,.4,0));wa=ob();wm=Mo.glass('water',1.33,(.93,.99,1));add(wm);wa.visible_shadow=False
random.seed(8);WV=[(random.uniform(0,6.283),random.uniform(2,8),random.uniform(0,6.283)) for _ in range(26)]
def height(x,y,t):
    h=0;gx=0;gy=0
    for a,k,p in WV:
        am=.056/k**1.2;c,s=math.cos(a),math.sin(a);ph=k*(c*x+s*y)+p-math.sqrt(9.8*k)*.55*t;h=h+am*np.sin(ph);gx=gx+am*k*c*np.cos(ph);gy=gy+am*k*s*np.cos(ph)
    return h,gx,gy
co=np.empty(len(wa.data.vertices)*3,np.float32);wa.data.vertices.foreach_get('co',co);co=co.reshape(-1,3)
# floating ball, sunken gold ring
br=.62;ball=Mo.Mat('ball',(.8,.8,.78),.22,0,.8);v=ball.coords();sx=ball.new('SeparateXYZ');ball.l.new(v,sx.inputs[0]);an=ball.math('ARCTAN2',sx.outputs[1],sx.outputs[0]);seg=ball.math('FLOOR',ball.math('MULTIPLY',ball.math('ADD',an,3.1416),6/6.2832));r=ball.new('ValToRGB');r.color_ramp.interpolation='CONSTANT';e=r.color_ramp.elements;cs=[(.75,.03,.02),(.85,.85,.82),(.95,.5,.02),(.85,.85,.82),(.02,.16,.6),(.85,.85,.82)]
while len(e)<6:e.new(.5)
for i,x in enumerate(e):x.position=i/6;x.color=(*cs[i],1)
ball.l.new(ball.math('DIVIDE',ball.math('ADD',seg,.01),6),r.inputs[0]);ball.link(r.outputs[0],'Base Color')
O.primitive_uv_sphere_add(radius=br,segments=96,ring_count=48);bo=add(ball);bo.rotation_mode='XYZ'
gd=Mo.Mat('gold',(1,.62,.18),.14,1);O.primitive_torus_add(major_radius=.4,minor_radius=.1,major_segments=128,minor_segments=32,location=(-.35,-.35,Z+.12),rotation=(.12,.1,0));add(gd)
O.primitive_ico_sphere_add(subdivisions=2,radius=.2,location=(-.35,-.79,Z+.2));dg=Mo.Mat('gem',(.55,.01,.03),.05,.35,1);add(dg,False)
su=Mo.sun(SD.to_track_quat('-Z','Y'),E,(1,.93,.8),.02)
if Mo.on(4): # the floor gets its sunlight only through the traced water map; everything else from the lamp
    co_=bpy.data.collections.new('sunlit')
    for o in S.collection.objects:
        if o.type=='MESH' and o.name!=FL:co_.objects.link(o)
    su.light_linking.receiver_collection=co_
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;nt=w.node_tree;tc=nt.nodes.new('ShaderNodeTexCoord');sp=nt.nodes.new('ShaderNodeSeparateXYZ');rp=nt.nodes.new('ShaderNodeValToRGB');nt.links.new(tc.outputs['Generated'],sp.inputs[0]);nt.links.new(sp.outputs[2],rp.inputs[0]);rp.color_ramp.elements[0].color=(.75,.85,.95,1);rp.color_ramp.elements[1].color=(.1,.3,.75,1);nt.links.new(rp.outputs[0],nt.nodes['Background'].inputs[0]);nt.nodes['Background'].inputs[1].default_value=.6
cd=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd);S.collection.objects.link(cam);S.camera=cam;cd.sensor_fit='VERTICAL';cd.sensor_height=24;cd.lens=30;cam.rotation_mode='QUATERNION'
rg=np.random.default_rng(2);R=2200*2200
def state(f):
    t=f/30;h,_,_=height(co[:,0],co[:,1]+.4,t);c=co.copy();c[:,2]=h;wa.data.vertices.foreach_set('co',c.ravel());wa.data.update()
    bx,by=.85+.05*math.sin(t),1.75+.12*t;bh,gx,gy=height(np.array([bx]),np.array([by]),t);bc=np.array([bx,by,float(bh[0])+.3]);bo.location=bc;bo.rotation_euler=(.9-float(gy[0])*1.5,.35+float(gx[0])*1.5,.4+.12*t)
    g_=(np.arange(2200)+.5)/2200;x,y=np.meshgrid(-5.4+11.8*g_,-4+12*g_);x=x.ravel()+rg.uniform(-.0027,.0027,R);y=y.ravel()+rg.uniform(-.0027,.0027,R);hh,gx,gy=height(x,y,t);n=np.stack([-gx,-gy,np.ones(R)],1);n/=np.linalg.norm(n,axis=1)[:,None];D=np.tile(np.array(SD),(R,1));T,_=Mo.refract(D,n,1/1.33);P=np.stack([x,y,hh],1)
    # rays stopped by the ball, above or below the surface
    def hit(p,d):o=p-bc;b=(o*d).sum(1);return b*b-((o*o).sum(1)-br*br)>0
    ok=~(hit(P,D)|hit(P,T));k=(Z-hh)/T[:,2];q=P+((Z+.12-hh)/T[:,2])[:,None]*T;ok&=np.abs(np.hypot(q[:,0]+.35,q[:,1]+.35)-.4)>.1;ok&=np.hypot(q[:,0]+.35,q[:,1]+.79)>.2;flux=E*-SD.z*12*11.8/R;mean=E*-SD.z
    lx,ly=(x+T[:,0]*k)[ok],(y+T[:,1]*k)[ok];CS.put(lx,ly,flux*1.0,limit=60)
    u=t/3;p=Vector((-.9+.7*u,-3.9+.35*u,3.1-.15*u));cam.location=p;cam.rotation_quaternion=(Vector((.1,.75,-1.0))-p).to_track_quat('-Z','Y')
Mo.finish(S,int(A.get('w',540)),int(A.get('spp',16)),float(A.get('exp',-.1)))
out=A.get('out','p');os.makedirs(out,exist_ok=True)
for f in ([int(x) for x in A['f'].split(',')] if 'f' in A else range(N)):
    p=f'{out}/{f:04d}.png'
    if os.path.exists(p) and 'f' not in A:continue
    t0=time.time();state(f);S.render.filepath=os.path.abspath(p);bpy.ops.render.render(write_still=True);print('frame',f,round(time.time()-t0,1),flush=True)
