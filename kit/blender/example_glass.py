import sys,os,math,random,time
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy,modes as Mo
from mathutils import Vector,Quaternion
A=dict(x.split('=') for x in sys.argv[1:] if '=' in x);N=105;random.seed(3)
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;S.render.fps=30;Mo.setup(A.get('off',''))
O=bpy.ops.mesh;ob=lambda:bpy.context.object
def add(m,smooth=False,bevel=0):
    o=ob();o.data.materials.append(m.m)
    if smooth:
        for p in o.data.polygons:p.use_smooth=True
    if bevel:
        b=o.modifiers.new('b','BEVEL');b.width=bevel;b.segments=3
    return o
H=1.16;E1=math.radians(50);az=math.radians(-108) # light travels towards the camera, a little left
def ldir(e):return Vector((math.cos(az)*math.cos(e),math.sin(az)*math.cos(e),-math.sin(e)))
bp=ldir(E1)*(H/math.sin(E1));BP=Vector((bp.x,bp.y,0))
# table with a scorch mark that grows
W=Mo.wood();O.primitive_cube_add(size=1,location=(0,0,-.2));t=ob();t.scale=(14,9,.4);bpy.ops.object.transform_apply(scale=True);add(W,bevel=.05);
g=W.new('NewGeometry');s=W.new('VectorMath');s.operation='SUBTRACT';s.inputs[1].default_value=BP;W.l.new(g.outputs['Position'],s.inputs[0]);le=W.new('VectorMath');le.operation='LENGTH';W.l.new(s.outputs[0],le.inputs[0])
rad=W.new('Value').outputs[0]
wob=W.math('MULTIPLY',W.math('SUBTRACT',W.noise(W.coords(),9,5),.5),.16)
d=W.math('ADD',le.outputs['Value'],wob);edge=W.math('SUBTRACT',rad,d) # >0 inside the burn
mk=W.new('MapRange');mk.inputs['From Min'].default_value=-.07;mk.inputs['From Max'].default_value=.05;W.l.new(edge,mk.inputs[0])
mix=W.new('Mix');mix.data_type='RGBA';bc=W.b.inputs['Base Color'];src=bc.links[0].from_socket if bc.links else None
ci=[i for i in mix.inputs if i.type=='RGBA'];W.l.new(mk.outputs[0],mix.inputs[0])
if src:W.l.new(src,ci[0])
else:ci[0].default_value=bc.default_value
ci[1].default_value=(.003,.002,.002,1);W.link([o for o in mix.outputs if o.type=='RGBA'][0],'Base Color')
rim=W.math('MULTIPLY',W.math('LESS_THAN',W.math('ABSOLUTE',W.math('ADD',edge,-.01)),.011),W.math('GREATER_THAN',W.noise(W.coords(),22,3),.47));hot=W.new('Value').outputs[0]
CS=Mo.Caustic(W,(-2.4,-3.1,4.2),col=(1,.76,.48))
eb=W.new('VectorMath');eb.operation='SCALE';eb.inputs[0].default_value=(1,.17,.02);W.l.new(W.math('MULTIPLY',rim,hot),eb.inputs['Scale'])
sm_=W.new('VectorMath');sm_.operation='ADD';W.l.new(CS.out,sm_.inputs[0]);W.l.new(eb.outputs[0],sm_.inputs[1]);W.link(sm_.outputs[0],'Emission Color');W.set('Emission Strength',1)
# glass ball on a brass ring
G=Mo.glass();O.primitive_uv_sphere_add(radius=1,segments=128,ring_count=64,location=(0,0,H));ball=add(G,True)
br=Mo.Mat('brass',(.78,.5,.19),.22,1)
if Mo.on(1):
    n=br.noise(br.coords(),4,8);br.link(br.ramp(n,[(.35,(.33,.17,.06)),(.6,(.82,.55,.22))]),'Base Color');br.rough(n,.45,.16)
O.primitive_torus_add(major_radius=.36,minor_radius=.05,major_segments=96,minor_segments=20,location=(0,0,.174));add(br,True)
for i in range(3):
    a=i*2.094+.55;O.primitive_uv_sphere_add(radius=.085,location=(.4*math.cos(a),.4*math.sin(a),.085));add(br,True)
# books, candle holder, wall, window bars
bk=[(.23,.035,.03),(.03,.09,.075),(.33,.19,.05),(.035,.05,.13)];z=0
for i,c in enumerate(bk):
    m=Mo.Mat('cover%d'%i,c,.55);pg=Mo.Mat('pages%d'%i,(.68,.58,.42),.9)
    if Mo.on(1):
        n=m.noise(m.coords(),30,6);m.bump(n,.3,.02);pn=pg.noise(pg.coords((.2,.2,60)),4,4);pg.link(pg.ramp(pn,[(.35,(.42,.33,.2)),(.65,(.75,.65,.48))]),'Base Color')
    h=.34+.1*(i%2);w=2.5-.16*i;r=random.uniform(-.13,.13)
    O.primitive_cube_add(size=1,location=(2.35,2.3,z+h/2),rotation=(0,0,r));q=ob();q.scale=(w,1.75,h);bpy.ops.object.transform_apply(scale=True);add(m,bevel=.03)
    O.primitive_cube_add(size=1,location=(2.35,2.3-.04,z+h/2),rotation=(0,0,r));q=ob();q.scale=(w-.12,1.78,h-.1);bpy.ops.object.transform_apply(scale=True);add(pg);z+=h
O.primitive_uv_sphere_add(radius=.36,location=(2.2,2.2,z+.34));gl=add(Mo.Mat('red',(.5,.025,.02),.12,0,1),True)
wl=Mo.plaster();O.primitive_plane_add(size=30,location=(0,5.2,5),rotation=(math.pi/2,0,0));add(wl);ob().visible_shadow=False # the sun comes in from a window on that side
fr=Mo.Mat('frame',(.3,.27,.22),.5)
# lights
q0=lambda e:ldir(e).to_track_quat('-Z','Y');SUN=Mo.sun(q0(E1),5.5,(1,.76,.48),.012)
Mo.area((-5,-2,5),(0,0,.8),4,130,(.55,.7,1));Mo.area((-4.5,3.6,3.5),(1.5,5,2.5),1.2,260,(1,.6,.3))
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.32,.42,.6,1);w.node_tree.nodes['Background'].inputs[1].default_value=.22
# smoke: soft moving sheets of noise
sm=[]
for i in range(3):
    m=bpy.data.materials.new('smoke%d'%i);m.use_nodes=True;nt=m.node_tree;nt.nodes.clear();n=nt.nodes;l=nt.links
    tc=n.new('ShaderNodeTexCoord');mp=n.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1.1,1,.5);nz=n.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=3.2;nz.inputs['Detail'].default_value=7;nz.inputs['Distortion'].default_value=1.3
    l.new(tc.outputs['Object'],mp.inputs[0]);l.new(mp.outputs[0],nz.inputs['Vector']);sp=n.new('ShaderNodeSeparateXYZ');l.new(tc.outputs['UV'],sp.inputs[0])
    def M(op,a,b=None,c=None):
        x=n.new('ShaderNodeMath');x.operation=op
        for j,v in enumerate((a,b,c)):
            if v is None:continue
            if hasattr(v,'is_output'):l.new(v,x.inputs[j])
            else:x.inputs[j].default_value=v
        return x.outputs[0]
    y=sp.outputs[1];cx=M('ABSOLUTE',M('SUBTRACT',M('ADD',sp.outputs[0],M('MULTIPLY',M('SUBTRACT',nz.outputs[0],.5),M('MULTIPLY',y,1.7))),.5))
    wd=M('ADD',.035,M('MULTIPLY',y,.2));core=M('MAXIMUM',0,M('SUBTRACT',1,M('DIVIDE',cx,wd)));core=M('MULTIPLY',core,M('SUBTRACT',1,y))
    dens=M('MULTIPLY',core,M('MAXIMUM',0,M('MULTIPLY',M('SUBTRACT',nz.outputs[0],.4),3.2)));amt=n.new('ShaderNodeValue');al=M('MINIMUM',.5,M('MULTIPLY',dens,amt.outputs[0]))
    tr=n.new('ShaderNodeBsdfTransparent');em=n.new('ShaderNodeEmission');em.inputs[0].default_value=(.62,.6,.6,1);em.inputs[1].default_value=.55;mx=n.new('ShaderNodeMixShader');o=n.new('ShaderNodeOutputMaterial');l.new(al,mx.inputs[0]);l.new(tr.outputs[0],mx.inputs[1]);l.new(em.outputs[0],mx.inputs[2]);l.new(mx.outputs[0],o.inputs[0])
    O.primitive_plane_add(size=1,location=(BP.x,BP.y-.03*i,1.25),rotation=(math.pi/2,0,.25*(i-1)));p=ob();p.scale=(1.9,2.5,1);p.data.materials.append(m);p.visible_shadow=False;p.visible_diffuse=False;sm.append((mp,amt.outputs[0],i))
# camera
cd=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd);S.collection.objects.link(cam);S.camera=cam;cd.sensor_fit='VERTICAL';cd.sensor_height=24;cd.lens=36;cd.dof.use_dof=True;cam.rotation_mode='QUATERNION'
ez=lambda u:(lambda u:u*u*u*(u*(u*6-15)+10))(min(1,max(0,u)))
def state(f):
    t=f/30*1.2;u=ez(t/1.9);e=math.radians(31)+(E1-math.radians(31))*u;SUN.rotation_quaternion=q0(e);Mo.sphere_caustic(CS,(0,0,H),1,ldir(e),5.5,block=Mo.ring_block(.174,.36,.05))
    b=max(0,t-1.75);rad.default_value=-.1+.29*ez(b/2.3) if b>0 else -1;hot.default_value=5*min(1,b/.5)*(1+.25*math.sin(t*23))
    for mp,a,i in sm:
        mp.inputs['Location'].default_value=(i*3.1,0,-t*(.55+.08*i)+i*5);a.default_value=.62*ez((t-1.7)/1.0)
    v=ez((t-.2)/3.6);p=Vector((1.5,-7.6,3.3)).lerp(Vector((.55,-5.0,2.75)),v);k=Vector((.15,0,1.15)).lerp(Vector((BP.x*.6,BP.y*.75,.75)),v)
    cam.location=p;cam.rotation_quaternion=(k-p).to_track_quat('-Z','Y');cd.dof.focus_distance=(Vector((0,-.6,.7))-p).length;cd.dof.aperture_fstop=.55
Mo.finish(S,int(A.get('w',540)),int(A.get('spp',16)),float(A.get('exp',.1)))
out=A.get('out','g');os.makedirs(out,exist_ok=True)
for f in ([int(x) for x in A['f'].split(',')] if 'f' in A else range(N)):
    p=f'{out}/{f:04d}.png'
    if os.path.exists(p) and 'f' not in A:continue
    t0=time.time();state(f);S.render.filepath=os.path.abspath(p);bpy.ops.render.render(write_still=True);print('frame',f,round(time.time()-t0,1),flush=True)
