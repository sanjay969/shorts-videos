import bpy,math,random,sys,json,os
from mathutils import Vector,Euler,noise
A=dict(x.split('=') for x in sys.argv[1:] if '=' in x)
off=set(A.get('off','').split(','))
qp=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../one-frame/engine/quality.json') # the owner's 12 switches
if os.path.exists(qp):off|={k.split('_')[0] for k,v in json.load(open(qp)).items() if not v}
Q=lambda n:'all' not in off and str(n) not in off
W=int(A.get('w',540));SPP=int(A.get('spp',40));N=135
random.seed(4)
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene;S.frame_start=0;S.frame_end=N-1;S.render.fps=30
def mat(name,col=(.5,.5,.5),rough=.5,metal=0,**k):
    m=bpy.data.materials.new(name);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*col,1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    for a,v in k.items():b.inputs[a.replace('_',' ')].default_value=v
    return m,m.node_tree.nodes,m.node_tree.links,b
def emi(name,c,s):
    m=bpy.data.materials.new(name);m.use_nodes=True;t=m.node_tree;t.nodes.clear();e=t.nodes.new('ShaderNodeEmission');e.inputs[0].default_value=(*c,1);e.inputs[1].default_value=s;o=t.nodes.new('ShaderNodeOutputMaterial');t.links.new(e.outputs[0],o.inputs[0]);return m
def ob():return bpy.context.object
# ---- copper coin, own generic design ----
cm,n,l,b=mat('copper',(.72,.27,.13),.24 if Q(4) else .6,1 if Q(4) else 0)
if Q(2):
    tc=n.new('ShaderNodeTexCoord');nz=n.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=3.2;nz.inputs['Detail'].default_value=9;l.new(tc.outputs['Object'],nz.inputs['Vector'])
    r=n.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.36;r.color_ramp.elements[0].color=(.17,.055,.028,1);r.color_ramp.elements[1].position=.62;r.color_ramp.elements[1].color=(.80,.33,.17,1);l.new(nz.outputs[0],r.inputs[0]);l.new(r.outputs[0],b.inputs['Base Color'])
    mr=n.new('ShaderNodeMapRange');mr.inputs['To Min'].default_value=.42;mr.inputs['To Max'].default_value=.16;l.new(nz.outputs[0],mr.inputs[0]);l.new(mr.outputs[0],b.inputs['Roughness'])
    sc=n.new('ShaderNodeTexNoise');sc.inputs['Scale'].default_value=60;l.new(tc.outputs['Object'],sc.inputs['Vector']);bu=n.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.12;bu.inputs['Distance'].default_value=.02;l.new(sc.outputs[0],bu.inputs['Height']);l.new(bu.outputs[0],b.inputs['Normal'])
bpy.ops.mesh.primitive_cylinder_add(radius=1,depth=.13,vertices=160);coin=ob();coin.name='coin'
mo=coin.modifiers.new('b','BEVEL');mo.width=.025;mo.segments=3;mo.limit_method='ANGLE'
coin.data.materials.append(cm)
parts=[]
def torus(R,r,z):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,major_segments=160,minor_segments=10,location=(0,0,z));o=ob();o.scale.z=.7;parts.append(o)
font=next((f for f in('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf','/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf') if os.path.exists(f)),None);font=bpy.data.fonts.load(font) if font else None
def text(s,x,y,z,size,rot=0,flip=False):
    bpy.ops.object.text_add(location=(x,y,z));o=ob();o.data.body=s;o.data.size=size;o.data.extrude=.018;o.data.bevel_depth=.006;o.data.align_x='CENTER';o.data.align_y='CENTER'
    if font:o.data.font=font
    o.rotation_euler=(math.pi if flip else 0,0,rot);parts.append(o)
for z,fl in((.065,False),(-.065,True)):
    torus(.945,.035,z);sg=-1 if fl else 1
    text('1',0,.06*sg,z,.95,0,fl);text('CENT',0,-.42*sg,z,.24,0,fl)
    for i,ch in enumerate('REDACTED  HOUR'):
        a=math.radians(152-i*9.6)
        text(ch,.76*math.cos(a),.76*math.sin(a)*sg,z,.17,(a-math.pi/2)*sg,fl)
    for i in range(9):
        a=math.radians(200+i*17.5);bpy.ops.mesh.primitive_uv_sphere_add(radius=.024,segments=12,ring_count=8,location=(.8*math.cos(a),.8*math.sin(a)*sg,z));parts.append(ob())
for o in parts:
    if o.data.materials:o.data.materials[0]=cm
    else:o.data.materials.append(cm)
    if o.type=='MESH':
        for p in o.data.polygons:p.use_smooth=True
    o.parent=coin
# ---- wet asphalt: real stones + puddle water ----
bpy.ops.mesh.primitive_grid_add(x_subdivisions=420,y_subdivisions=420,size=16);gr=ob()
if Q(2):
    for v in gr.data.vertices:
        p=v.co;d=noise.voronoi(Vector((p.x*5.2,p.y*5.2,0)))[0];stone=max(0,.5-d[0])*.16
        low=noise.noise(Vector((p.x*.42+3.1,p.y*.42,0)))*.16+noise.noise(Vector((p.x*1.3,p.y*1.3,5)))*.03
        p.z=stone+low-.09
for p in gr.data.polygons:p.use_smooth=True
am,n,l,b=mat('asphalt',(.028,.029,.033),.35)
if Q(2):
    tc=n.new('ShaderNodeTexCoord');vo=n.new('ShaderNodeTexVoronoi');vo.inputs['Scale'].default_value=5.2;l.new(tc.outputs['Object'],vo.inputs['Vector']);r=n.new('ShaderNodeValToRGB');r.color_ramp.elements[0].color=(.012,.012,.014,1);r.color_ramp.elements[1].color=(.10,.098,.095,1);sp=n.new('ShaderNodeSeparateColor');l.new(vo.outputs['Color'],sp.inputs[0]);l.new(sp.outputs[0],r.inputs[0]);l.new(r.outputs[0],b.inputs['Base Color'])
    nz=n.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=38;nz.inputs['Detail'].default_value=6;l.new(tc.outputs['Object'],nz.inputs['Vector']);bu=n.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.55;bu.inputs['Distance'].default_value=.03;l.new(nz.outputs[0],bu.inputs['Height']);l.new(bu.outputs[0],b.inputs['Normal']);mr=n.new('ShaderNodeMapRange');mr.inputs['To Min'].default_value=.12;mr.inputs['To Max'].default_value=.5;l.new(nz.outputs[0],mr.inputs[0]);l.new(mr.outputs[0],b.inputs['Roughness'])
gr.data.materials.append(am)
bpy.ops.mesh.primitive_plane_add(size=60,location=(0,0,-.3));ob().data.materials.append(am)
HIT=36;PZ=-.012
if Q(4):
    bpy.ops.mesh.primitive_plane_add(size=16,location=(0,0,PZ));wa=ob()
    wm,n,l,b=mat('water',(.9,.95,1),.015,0,IOR=1.33,Transmission_Weight=1)
    ge=n.new('ShaderNodeNewGeometry');vl=n.new('ShaderNodeVectorMath');vl.operation='LENGTH';l.new(ge.outputs['Position'],vl.inputs[0])
    tv=n.new('ShaderNodeValue');tv.outputs[0].default_value=0;tv.outputs[0].keyframe_insert('default_value',frame=HIT);tv.outputs[0].default_value=(N-HIT)/30;tv.outputs[0].keyframe_insert('default_value',frame=N)
    def mth(op,a,c):
        q=n.new('ShaderNodeMath');q.operation=op
        for i,v in enumerate((a,c)):
            if hasattr(v,'is_output'):l.new(v,q.inputs[i])
            elif v is not None:q.inputs[i].default_value=v
        return q.outputs[0]
    d=vl.outputs['Value'];t=tv.outputs[0];ph=mth('SUBTRACT',mth('MULTIPLY',d,9.),mth('MULTIPLY',t,26.));wave=mth('SINE',ph,None)
    env=mth('MULTIPLY',mth('EXPONENT',mth('MULTIPLY',t,-1.3),None),mth('LESS_THAN',mth('MULTIPLY',d,9.),mth('ADD',mth('MULTIPLY',t,26.),1.)));env=mth('MULTIPLY',env,mth('GREATER_THAN',t,.001))
    hh=mth('MULTIPLY',wave,env);bu=n.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.35;bu.inputs['Distance'].default_value=.05;l.new(hh,bu.inputs['Height']);l.new(bu.outputs[0],b.inputs['Normal'])
    wa.data.materials.append(wm);wa.visible_shadow=False
# ---- night street, out of focus ----
cols=[(1,.5,.16),(1,.62,.28),(1,.12,.06),(.35,.65,1),(1,.8,.5),(.15,.9,.55)]
for i in range(64):
    y=16+random.random()*26;x=(random.random()-.5)*y*.95;z=.5+random.random()**1.6*13
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.09+random.random()*.09,segments=12,ring_count=8,location=(x,y,z));ob().data.materials.append(emi('l%d'%i,random.choice(cols[:2]*3+cols),55+random.random()*75))
bm,_,_,_=mat('bld',(.02,.022,.03),.7)
wn=[emi('w%d'%i,c,s) for i,(c,s) in enumerate([((1,.6,.28),5),((1,.75,.45),3.5),((.6,.78,1),3)])]
for i in range(9):
    w=3.2+random.random()*2;x=-20+i*5;y=36+random.random()*6;h=14+random.random()*22
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,h/2));o=ob();o.scale=(w,3,h);o.data.materials.append(bm)
    for k in range(26):
        bpy.ops.mesh.primitive_plane_add(size=.5,location=(x+(random.random()-.5)*(w-.7),y-1.52,1+random.random()*(h-2)),rotation=(math.pi/2,0,0));ob().data.materials.append(random.choice(wn))
wd=bpy.data.worlds.new('w');S.world=wd;wd.use_nodes=True;wd.node_tree.nodes['Background'].inputs[0].default_value=(.012,.02,.045,1);wd.node_tree.nodes['Background'].inputs[1].default_value=1 if Q(3) else 9
def area(loc,tgt,size,p,c):
    d=bpy.data.lights.new('a','AREA');d.size=size;d.energy=p;d.color=c;o=bpy.data.objects.new('a',d);o.location=loc;o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler();S.collection.objects.link(o)
if Q(3):
    area((-4.5,3.5,5.5),(0,0,.3),2.2,620,(1,.66,.36));area((5,2.5,3.2),(0,0,.5),1.6,330,(.42,.62,1));area((1,-6,5),(0,0,.5),3,70,(1,.9,.8));area((-3.6,-4.2,5.2),(-.4,.2,7.6),2.4,1000,(1,.72,.45));area((4.2,-1.5,8.6),(-.4,.2,7.2),1.6,520,(.45,.65,1))
# ---- motion ----
coin.rotation_mode='QUATERNION'
if Q(6): # rigid body simulation, slowed down
    bpy.ops.rigidbody.world_add();S.gravity=(0,0,-15)
    S.rigidbody_world.substeps_per_frame=30;S.rigidbody_world.solver_iterations=40
    bpy.ops.mesh.primitive_cube_add(size=1,location=(0,0,-.5+.03));fl=ob();fl.scale=(16,16,1);fl.hide_render=True;bpy.ops.object.transform_apply(scale=True,location=False);bpy.ops.rigidbody.object_add();fl.rigid_body.type='PASSIVE';fl.rigid_body.friction=.55;fl.rigid_body.restitution=.6;fl.rigid_body.collision_shape='BOX'
    bpy.ops.mesh.primitive_cylinder_add(radius=1,depth=.17,vertices=64);px=ob();px.hide_render=True;bpy.ops.rigidbody.object_add();rb=px.rigid_body;rb.mass=1;rb.friction=.5;rb.restitution=.34;rb.collision_shape='CONVEX_HULL';rb.linear_damping=.12;rb.angular_damping=float(A.get('ad',.9));rb.use_deactivation=False;rb.collision_margin=.001
    T0=1.0
    def st(f):
        t=f/30;px.location=(-.55+.45*t,.25-.2*t,8.2-7.5*t*t);px.rotation_euler=Euler((1.15+5.2*t,.25+1.1*t,.3*t))
    rb.kinematic=True
    for f in range(0,9):st(f);px.keyframe_insert('location',frame=f);px.keyframe_insert('rotation_euler',frame=f)
    for ac in ([px.animation_data.action] if px.animation_data else []):
        try:
            for fc in ac.fcurves:
                for k in fc.keyframe_points:k.interpolation='LINEAR'
        except AttributeError:pass
    rb.keyframe_insert('kinematic',frame=7);rb.kinematic=False;rb.keyframe_insert('kinematic',frame=8)
    S.rigidbody_world.point_cache.frame_start=0;S.rigidbody_world.point_cache.frame_end=N
    path=[]
    for f in range(0,N):
        S.frame_set(f);m=px.matrix_world.copy();path.append((m.to_translation(),m.to_quaternion()))
    # turn the design so it reads upright from the camera when the coin stops (round coin: physics unchanged)
    qe=path[-1][1].to_matrix();up=qe@Vector((0,0,1));sg=1 if up.z>0 else -1
    ly=qe.transposed()@Vector((.0,1,0));yaw=math.atan2(ly.y,ly.x)-sg*math.pi/2
    tw=Euler((0,0,yaw)).to_quaternion();path=[(p,q@tw) for p,q in path]
    prev=None
    for f,(p,q) in enumerate(path):
        if prev and prev.dot(q)<0:q.negate()
        prev=q;coin.location=p;coin.rotation_quaternion=q;coin.keyframe_insert('location',frame=f);coin.keyframe_insert('rotation_quaternion',frame=f)
    hit=next((f for f in range(5,N-1) if path[f][0].z<1.4 and path[f+1][0].z>path[f][0].z),HIT)
else: # stiff keyframes: straight drop, no bounce
    path=[]
    for f in range(N):
        z=max(.12,8.2-8.1*f/31);coin.location=(0,0,z);coin.rotation_quaternion=(1,0,0,0);coin.keyframe_insert('location',frame=f);coin.keyframe_insert('rotation_quaternion',frame=f);path.append((coin.location.copy(),0))
    hit=36
print('HIT',hit,'z',[round(p[0].z,2) for p in path[::10]],'end',[round(x,2) for x in path[-1][0]])
CAMHIT=hit
hit=next((f for f in range(5,N-1) if path[f+1][0].z-path[f][0].z>-.2 and path[f][0].z<1.4),hit) # first touch: splash and ripples start here
print('TOUCH',hit)
hp=path[hit][0]
if Q(4):
    ac=wm.node_tree.animation_data
    wa.location.x=0
    vs=n=wm.node_tree.nodes;so=n.new('ShaderNodeVectorMath');so.operation='SUBTRACT';so.inputs[1].default_value=(hp.x,hp.y,PZ);g=[x for x in n if x.type=='NEW_GEOMETRY'][0];v=[x for x in n if x.type=='VECT_MATH' and x.operation=='LENGTH'][0];wm.node_tree.links.new(g.outputs['Position'],so.inputs[0]);wm.node_tree.links.new(so.outputs[0],v.inputs[0])
    val=[x for x in n if x.type=='VALUE'][0];wm.node_tree.animation_data_clear()
    for f in range(hit,N,1):val.outputs[0].default_value=(f-hit)/30;val.outputs[0].keyframe_insert('default_value',frame=f)
if Q(6): # splash drops on real arcs
    dm,_,_,_=mat('drop',(1,1,1),.0,0,IOR=1.33,Transmission_Weight=1)
    for i in range(110):
        a=random.random()*6.283;sp=1.2+random.random()*2.6;up=2.2+random.random()*4.6;r=.016+random.random()**3*.055
        bpy.ops.mesh.primitive_uv_sphere_add(radius=r,segments=16,ring_count=10);o=ob();o.data.materials.append(dm)
        for p in o.data.polygons:p.use_smooth=True
        x0,y0=hp.x+math.cos(a)*.55,hp.y+math.sin(a)*.55
        for f in range(hit-1,min(N,hit+34)):
            t=(f-hit)/30;z=.03+up*t-7.5*t*t;ok=t>=0 and z>0
            o.location=(x0+math.cos(a)*sp*t,y0+math.sin(a)*sp*t,z) if ok else (0,0,-5);o.keyframe_insert('location',frame=f)
# ---- camera ----
cd=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd);S.collection.objects.link(cam);S.camera=cam;cd.sensor_fit='VERTICAL';cd.sensor_height=24;cd.lens=34;cam.rotation_mode='QUATERNION'
end=path[-1][0]
if Q(12):cd.dof.use_dof=True;cd.dof.aperture_fstop=.09
sm=lambda u:(lambda u:u*u*u*(u*(u*6-15)+10))(min(1,max(0,u)))
look=None;cp=None
for f in range(N):
    u=sm((f-CAMHIT*.5)/(N-1-CAMHIT*.5)) if Q(5) else (0 if f<50 else .5 if f<95 else 1)
    c=path[f][0];zz=1.55+max(0,c.z-1.6)*.72*(1-sm((f-CAMHIT+6)/20)) if Q(5) else 1.75;pos=Vector((1.2,-6.6,zz)).lerp(Vector((end.x+.25,end.y-4.3,3.5)),u);w=sm((f-CAMHIT)/30)
    tg=Vector((c.x,c.y,c.z*.93+.25)).lerp(Vector((end.x,end.y,.35)),u)
    if Q(11):tg=tg
    else:tg=Vector((end.x+1.1,end.y,2.3))
    if look is None:look=tg.copy()
    k=.45 if Q(5) else 1;look=look.lerp(tg,k)
    cam.location=pos;cam.rotation_quaternion=(look-pos).to_track_quat('-Z','Y');cd.dof.focus_distance=max(1,(c-pos).length-.35*(1-u))
    cam.keyframe_insert('location',frame=f);cam.keyframe_insert('rotation_quaternion',frame=f);cd.dof.keyframe_insert('focus_distance',frame=f);cd.dof.aperture_fstop=.11+.12*u;cd.dof.keyframe_insert('aperture_fstop',frame=f)
# ---- render ----
R=S.render;R.engine='CYCLES';R.resolution_x=W;R.resolution_y=W*16//9;R.resolution_percentage=100;c=S.cycles;c.device='CPU';c.samples=SPP;c.use_adaptive_sampling=Q(10);c.adaptive_threshold=.05
c.use_denoising=Q(7)
if Q(7):c.denoiser='OPENIMAGEDENOISE';c.denoising_input_passes='RGB_ALBEDO_NORMAL'
c.sample_clamp_indirect=4 if Q(7) else 0;c.seed=3
c.max_bounces=4;c.glossy_bounces=2;c.transmission_bounces=4;c.diffuse_bounces=1;c.adaptive_min_samples=4;c.caustics_reflective=c.caustics_refractive=False
R.use_persistent_data=True;R.use_motion_blur=Q(12);R.motion_blur_shutter=.45
S.view_settings.view_transform='AgX' if Q(12) else 'Standard'
try:S.view_settings.look='AgX - Medium High Contrast' if Q(12) else 'None'
except TypeError as e:print(e)
S.view_settings.exposure=.35
if not Q(9): # overcooked grade
    S.view_settings.exposure=1.5
    if Q(12):S.view_settings.look='AgX - Very High Contrast'
S['coin_check']=len(coin.data.vertices)*1000+len(parts) # point 8: same coin whatever the switches say
print('COIN',S['coin_check'])
R.image_settings.file_format='PNG'
import time
bpy.context.scene.cycles.denoising_quality='FAST';bpy.context.scene.cycles.denoising_prefilter='FAST'
out=A.get('out','fr');os.makedirs(out,exist_ok=True)
json.dump({'hit':hit,'z':[p[0].z for p in path]},open(out+'_info.json','w'))
fs=[int(x) for x in A['f'].split(',')] if 'f' in A else list(range(int(A.get('from',0)),N,int(A.get('step',1))))
for f in fs:
    p=f'{out}/{f:04d}.png'
    if os.path.exists(p) and 'f' not in A:continue
    t=time.time();S.frame_set(f)
    if not Q(1):S.view_settings.exposure=.35+(.7 if f%2 else -.5);c.seed=f # exposure not locked
    R.filepath=os.path.abspath(p);bpy.ops.render.render(write_still=True);print('frame',f,round(time.time()-t,1),'s',flush=True)
