import sys,os,math,random,time,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy,modes as Mo
from mathutils import Vector
A=dict(x.split('=') for x in sys.argv[1:] if '=' in x);TL=json.load(open('tl.json'));N=round(TL['total']*30);st=TL['starts'];random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;S.render.fps=30;Mo.setup(A.get('off',''))
O=bpy.ops.mesh;ob=lambda:bpy.context.object;V=Vector
cl=lambda u:min(1,max(0,u));ez=lambda u:(lambda u:u*u*u*(u*(u*6-15)+10))(cl(u))
def add(m,smooth=False,bevel=0,par=None):
    o=ob();o.data.materials.append(m.m if hasattr(m,'m') else m)
    if smooth:
        for p in o.data.polygons:p.use_smooth=True
    if bevel:
        b=o.modifiers.new('b','BEVEL');b.width=bevel;b.segments=2;b.limit_method='ANGLE'
    if par:o.parent=par
    return o
def box(x,y,z,w,d,h,m,bevel=.01,par=None,rot=(0,0,0)):
    O.primitive_cube_add(size=1,location=(x,y,z),rotation=rot);o=ob();o.scale=(w,d,h);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);return add(m,False,bevel,par)
def cyl(x,y,z,r,h,m,rot=(0,0,0),par=None,v=40,r2=None,bevel=.008):
    O.primitive_cone_add(vertices=v,radius1=r,radius2=r if r2 is None else r2,depth=h,location=(x,y,z),rotation=rot);return add(m,False,bevel,par)
def sph(x,y,z,r,m,par=None):O.primitive_uv_sphere_add(radius=r,segments=40,ring_count=20,location=(x,y,z));return add(m,True,0,par)
def lathe(pts,m,loc,seg=72):
    vs=[];fs=[]
    for r,z in pts:
        for i in range(seg):a=i*2*math.pi/seg;vs.append((r*math.cos(a),r*math.sin(a),z))
    for j in range(len(pts)-1):
        for i in range(seg):k=(i+1)%seg;fs.append((j*seg+i,j*seg+k,(j+1)*seg+k,(j+1)*seg+i))
    me=bpy.data.meshes.new('l');me.from_pydata(vs,[],fs);me.update();o=bpy.data.objects.new('l',me);S.collection.objects.link(o);o.location=loc;me.materials.append(m.m if hasattr(m,'m') else m)
    for p in me.polygons:p.use_smooth=True
    return o
# ---- materials ----
table=Mo.wood('table',(.05,.02,.009),(.15,.065,.026),(.26,.12,.05),.3)
g=table.new('NewGeometry');sx=table.new('SeparateXYZ');table.l.new(g.outputs['Position'],sx.inputs[0])
n1=table.noise(table.coords(),.55,8,.6);n2=table.noise(table.coords(),9,6)
fac=table.math('ADD',table.math('MULTIPLY',table.math('SUBTRACT',n1,.5),6),table.math('ADD',.25,table.math('MULTIPLY',table.math('SUBTRACT',n2,.5),1.2)))
snow=table.math('MULTIPLY',table.math('MINIMUM',1,table.math('MAXIMUM',0,fac)),table.math('MINIMUM',1,table.math('MAXIMUM',0,table.math('ADD',table.math('MULTIPLY',sx.outputs[1],.7),.75))))
mx=table.new('Mix');mx.data_type='RGBA';ci=[i for i in mx.inputs if i.type=='RGBA'];src=table.b.inputs['Base Color'].links[0].from_socket;table.l.new(snow,mx.inputs[0]);table.l.new(src,ci[0]);ci[1].default_value=(.62,.68,.78,1);table.link([o for o in mx.outputs if o.type=='RGBA'][0],'Base Color')
table.bump(table.math('ADD',table.math('MULTIPLY',snow,.7),table.math('MULTIPLY',n2,.35)),.6,.09)
def painted(name,col,vert=False):
    m=Mo.Mat(name,col,.7);v=m.coords((1,1,1));w=m.new('TexWave');w.bands_direction='X' if vert else 'Z';w.inputs['Scale'].default_value=5.5;w.inputs['Distortion'].default_value=.25;m.l.new(v,w.inputs['Vector']);n=m.noise(v,9,8);m.link(m.ramp(n,[(.3,tuple(c*.45 for c in col)),(.68,tuple(min(1,c*1.25) for c in col))]),'Base Color');m.bump(m.math('ADD',w.outputs[1],m.math('MULTIPLY',n,.5)),.55,.03);return m
red=painted('red',(.24,.06,.035));cream=painted('cream',(.42,.33,.2));green=painted('green',(.07,.13,.09));roof=painted('roof',(.09,.08,.085),True)
sn=Mo.Mat('snow',(.72,.78,.88),.65);sn.bump(sn.noise(sn.coords(),16,8),.5,.03)
def metal(name,c1,c2,lo=.16,hi=.45):
    m=Mo.Mat(name,c2,.25,1);n=m.noise(m.coords(),5,8);m.link(m.ramp(n,[(.34,c1),(.62,c2)]),'Base Color');m.rough(n,hi,lo);return m
brass=metal('brass',(.3,.15,.05),(.85,.57,.22));iron=metal('iron',(.02,.02,.022),(.10,.10,.11),.28,.6);copper=metal('cu',(.25,.07,.03),(.8,.33,.17))
trim=Mo.Mat('trim',(.55,.5,.42),.5);dark=Mo.Mat('dark',(.02,.017,.015),.5)
base=Mo.wood('base',(.03,.012,.006),(.1,.04,.018),(.19,.085,.035),.6)
glass=Mo.glass('glass',1.5)
def glow(name,col,s):
    m=bpy.data.materials.new(name);m.use_nodes=True;t=m.node_tree;t.nodes.clear();e=t.nodes.new('ShaderNodeEmission');e.inputs[0].default_value=(*col,1);oi=t.nodes.new('ShaderNodeObjectInfo');sp=t.nodes.new('ShaderNodeSeparateColor');mu=t.nodes.new('ShaderNodeMath');mu.operation='MULTIPLY';mu.inputs[1].default_value=s;o=t.nodes.new('ShaderNodeOutputMaterial');L=t.links;L.new(oi.outputs['Color'],sp.inputs[0]);L.new(sp.outputs[0],mu.inputs[0]);L.new(mu.outputs[0],e.inputs[1]);L.new(e.outputs[0],o.inputs[0]);return m
pane=glow('pane',(1,.5,.16),4.2);lampm=glow('lamp',(1,.6,.25),22);fil=glow('fil',(1,.42,.10),16);flame=glow('flame',(1,.36,.07),5.5)
_n=flame.node_tree.nodes;_l=flame.node_tree.links;_e=[x for x in _n if x.type=='EMISSION'][0];_tc=_n.new('ShaderNodeTexCoord');_sp=_n.new('ShaderNodeSeparateXYZ');_rp=_n.new('ShaderNodeValToRGB');_l.new(_tc.outputs['Generated'],_sp.inputs[0]);_l.new(_sp.outputs[2],_rp.inputs[0])
_el=_rp.color_ramp.elements;_el[0].position=0;_el[0].color=(.03,.10,.75,1);_el[1].position=.16;_el[1].color=(.75,.16,.03,1);_x=_el.new(.38);_x.color=(1,.50,.14,1);_x=_el.new(.72);_x.color=(1,.34,.05,1);_x=_el.new(1);_x.color=(.8,.10,.01,1);_l.new(_rp.outputs[0],_e.inputs[0])
_lw=_n.new('ShaderNodeLayerWeight');_lw.inputs[0].default_value=.35;_tr=_n.new('ShaderNodeBsdfTransparent');_mx=_n.new('ShaderNodeMixShader');_o=[x for x in _n if x.type=='OUTPUT_MATERIAL'][0];_l.new(_lw.outputs['Facing'],_mx.inputs[0]);_l.new(_e.outputs[0],_mx.inputs[1]);_l.new(_tr.outputs[0],_mx.inputs[2]);_l.new(_mx.outputs[0],_o.inputs[0])
def plight(loc,p,col,size=.1):
    d=bpy.data.lights.new('p','POINT');d.energy=p;d.color=col;d.shadow_soft_size=size if Mo.on(5) else .001;o=bpy.data.objects.new('p',d);o.location=loc;S.collection.objects.link(o);o.visible_camera=False;o.visible_transmission=False;o.visible_glossy=False;return o
# ---- bench, wall, window with moonlight ----
O.primitive_cube_add(size=1,location=(5,-6,-.25));t_=ob();t_.scale=(44,29,.5);bpy.ops.object.transform_apply(scale=True);add(table)
wall=Mo.plaster('wall',(.11,.13,.17));O.primitive_plane_add(size=60,location=(5,8.5,8),rotation=(math.pi/2,0,0));add(wall)
for x in (-6,1.5,9,16.5): # shelf with blurred glass and brass
    box(x,8,5.4,6.6,.9,.16,base)
    for i in range(7):
        r=random.uniform(.16,.36);h=random.uniform(.6,1.5);xx=x-2.7+i*.9+random.uniform(-.1,.1);cyl(xx,7.9,5.48+h/2,r,h,random.choice([brass,copper,green,red,iron,cream]),v=24)
# ---- hero bulb ----
HB=V((0,0,0));cyl(0,0,.12,.95,.24,base,bevel=.05,v=80);cyl(0,0,.32,.62,.18,base,bevel=.04,v=80);cyl(0,0,.55,.3,.34,brass,v=64,bevel=.02);cyl(0,0,.76,.25,.12,iron,v=64)
for s_ in (-1,1):sph(s_*.72,-.25,.3,.075,brass);cyl(s_*.72,-.25,.25,.03,.12,brass)
prof=[(.2,.80),(.21,.95),(.26,1.1),(.42,1.32),(.62,1.6),(.74,1.9),(.77,2.15),(.72,2.42),(.58,2.68),(.36,2.88),(.15,2.97),(.07,3.04),(.035,3.14),(.0,3.17)]
def fine(p,k=5):
    from mathutils.interpolate import poly_3d_calc
    out=[]
    for i in range(len(p)-1):
        a=p[max(i-1,0)];b=p[i];c=p[i+1];d=p[min(i+2,len(p)-1)]
        for j in range(k):
            t=j/k;f=lambda q:.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t*t+(3*b[q]-a[q]-3*c[q]+d[q])*t**3);out.append((max(0,f(0)),f(1)))
    return out+[p[-1]]
P1=fine(prof);bulb=lathe(P1,glass,HB);inn=lathe([(max(0,r-.022),z-(.02 if z>2.9 else 0)) for r,z in P1][::-1],glass,HB)
for b in (bulb,inn):b.visible_shadow=False
stem=lathe(fine([(.17,.82),(.13,1.0),(.09,1.2),(.1,1.36),(.05,1.45),(0,1.47)]),glass,HB);stem.visible_shadow=False
def tube(pts,r,m):
    c=bpy.data.curves.new('c','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=4;s=c.splines.new('NURBS');s.points.add(len(pts)-1)
    for q,p in zip(s.points,pts):q.co=(*p,1)
    s.use_endpoint_u=True;s.order_u=4;o=bpy.data.objects.new('c',c);S.collection.objects.link(o);c.materials.append(m.m if hasattr(m,'m') else m);return o
F=tube([(-.17,0,1.62),(-.21,0,1.85),(-.27,0,2.15),(-.2,0,2.42),(0,0,2.52),(.2,0,2.42),(.27,0,2.15),(.21,0,1.85),(.17,0,1.62)],.02,fil)
for s_ in (-1,1):tube([(s_*.05,0,1.0),(s_*.06,0,1.3),(s_*.12,0,1.5),(s_*.17,0,1.63)],.011,copper)
BL=plight((0,0,2.15),0,(1,.6,.27),.28)
# ---- oil lamp ----
OX,OY=-4.2,.4
lathe(fine([(.0,0),(.62,.0),(.6,.07),(.34,.16),(.2,.3),(.42,.5),(.5,.72),(.36,.92),(.17,1.0),(.2,1.1),(.24,1.12),(.22,1.2),(0,1.2)]),brass,(OX,OY,0))
ch=lathe(fine([(.19,1.18),(.3,1.4),(.33,1.58),(.24,1.85),(.17,2.15),(.17,2.7)]),glass,(OX,OY,0));ch.visible_shadow=False
FL=lathe(fine([(0,1.2),(.075,1.28),(.1,1.42),(.075,1.6),(.03,1.8),(0,1.95)]),flame,(OX,OY,0));FL.visible_shadow=False;OL=plight((OX,OY,1.5),0,(1,.45,.14),.1)
# ---- model village ----
lit=[] # (object, group index in switching order)
def win(x,y,z,w,h,side=0):
    O.primitive_plane_add(size=1,location=(x,y,z),rotation=(math.pi/2,0,math.pi/2 if side else 0));p=ob();p.scale=(w,h,1);p.data.materials.append(pane);p.color=(0,0,0,1);lit.append(p)
    if side:box(x+.01,y,z,.02,.018,h,trim,0);box(x+.01,y,z,.02,w,.018,trim,0)
    else:box(x,y-.01,z,.018,.02,h,trim,0);box(x,y-.01,z,w,.02,.018,trim,0);box(x,y-.015,z-h/2-.012,w+.06,.05,.025,trim,0);box(x,y-.015,z+h/2+.012,w+.06,.04,.025,trim,0)
def house(x,y,w,d,h,m,cols,rows,ww=.17,wh=.26,skip=0,chim=True):
    box(x,y,h/2,w,d,h,m,.008);f=y-d/2-.006;rh=.62*d
    vs=[(-w/2-.09,-d/2-.12,0),(w/2+.09,-d/2-.12,0),(w/2+.09,d/2+.12,0),(-w/2-.09,d/2+.12,0),(-w/2-.09,0,rh),(w/2+.09,0,rh)]
    for mm,dz,sc in ((roof,-.03,1),(sn,.022,.985)):
        me=bpy.data.meshes.new('r');me.from_pydata([(a*sc,b*sc,c) for a,b,c in vs],[],[(0,1,5,4),(2,3,4,5),(1,2,5),(3,0,4),(0,3,2,1)]);o=bpy.data.objects.new('r',me);o.location=(x,y,h+dz);S.collection.objects.link(o);me.materials.append(mm.m);bv=o.modifiers.new('b','BEVEL');bv.width=.03;bv.segments=3
    if chim:box(x+w*.28,y+.05,h+rh*.95,.17,.17,.5,red,.01);box(x+w*.28,y+.05,h+rh*.95+.27,.2,.2,.05,sn,.02)
    for r in range(rows):
        for c in range(cols):
            if r==0 and c==cols//2 and skip:box(x-w/2+w*(c+.5)/cols,f,.24,.22,.03,.48,dark,.005);continue
            win(x-w/2+w*(c+.5)/cols,f,h*(r+.55)/rows,ww,wh)
house(5.2,1.5,5.2,1.7,1.5,red,12,2);
cyl(5.2,.56,.98,.012,.2,iron,rot=(math.pi/2,0,0),v=10);O.primitive_uv_sphere_add(radius=.07,segments=20,ring_count=12,location=(5.2,.45,.93));p=add(lampm,True);p.color=(0,0,0,1);lit.append(p) # lab: 24 windows + the lamp over the door = 25
house(9.7,1.6,1.9,1.4,1.3,cream,4,2) # office: 8
nA=len(lit);house(12.6,1.8,1.7,1.3,1.1,green,3,2);house(15.1,1.6,1.7,1.3,1.15,red,3,2) # two houses: 12
for i in range(8): # street lamps: 8  -> 53 in all
    x=[2.2,4.2,6.6,8.4,10.9,11.6,13.8,16.3][i];y=-.1 if i%2 else .1;cyl(x,y,.55,.022,1.1,iron,v=16,r2=.015);cyl(x,y,.04,.06,.08,iron,v=16);cyl(x,y,1.12,.045,.05,brass,v=20)
    O.primitive_uv_sphere_add(radius=.062,segments=20,ring_count=12,location=(x,y,1.2));p=add(lampm,True);p.color=(0,0,0,1);lit.append(p)
assert len(lit)==53,len(lit)
GL=[plight(V((x,y,z)),0,(1,.56,.22),.3) for x,y,z in ((3.9,.15,.8),(6.5,.15,.8),(9.7,.4,.7),(12.6,.6,.7),(15.1,.4,.7))]
for i in range(16): # bare bottle-brush firs
    x=random.choice([random.uniform(1.8,2.3),random.uniform(8.1,8.5),random.uniform(11,11.4),random.uniform(13.7,14),random.uniform(16.2,18),random.uniform(-2.6,-1.6),random.uniform(-7,-5.4)]);y=random.uniform(1.6,3.8);h=random.uniform(.8,1.7);cyl(x,y,.08,.04,.16,base,v=10)
    for k in range(5):cyl(x,y,.14+h*(k+.5)/5*.9,h*.26*(1-k/5.6),h*.27,green if k%2 else sn,v=14,r2=.01,bevel=0)
# ---- today's Christmas tree, grows in near the end ----
bpy.ops.object.empty_add(location=(2.75,.55,0));XT=ob();cyl(0,0,.15,.09,.3,base,par=XT,v=16)
for k in range(9):
    zz=.32+k*.235;rr=.74*(1-k/9.6);cyl(0,0,zz,rr,.34,green,par=XT,v=26,r2=rr*.28,bevel=0)
xg=[glow('x%d'%i,c,14) for i,c in enumerate([(1,.55,.2),(1,.06,.03),(.08,.9,.2),(.1,.3,1),(1,.55,.2)])];XL=[]
for i in range(110):
    u=(i+.5)/110;zz=.24+2.0*u;k=min(8,max(0,(zz-.15)/.235));rr=.74*(1-k/9.6)*.86+.03;a=i*2.399;O.primitive_uv_sphere_add(radius=.021,segments=10,ring_count=6,location=(rr*math.cos(a),rr*math.sin(a),zz));p=add(xg[i%5],True,0,XT);p.color=(0,0,0,1);XL.append(p)
sph(0,0,2.5,.075,brass,XT);XP=plight((2.75,-.35,1.2),0,(1,.6,.35),.4)
# ---- track and train ----
TY=-1.0
for dy in (-.13,.13):box(6,TY+dy,.075,34,.022,.04,iron,0)
for i in range(110):box(-9+i*.29,TY,.03,.1,.42,.05,base,0)
bpy.ops.object.empty_add();TR=ob()
def tb(*a,**k):return box(*a,par=TR,**k)
def tc(*a,**k):return cyl(*a,par=TR,**k)
hz=(0,math.pi/2,0)
tb(0,0,.2,1.15,.3,.07,iron);tc(-.12,0,.42,.17,.78,iron,rot=hz,v=40);tc(-.53,0,.42,.178,.05,brass,rot=hz,v=40)
for xx in (-.35,-.05,.2):tc(xx,0,.42,.177,.025,brass,rot=hz,v=40)
tc(-.4,0,.68,.055,.24,iron,v=24);tc(-.4,0,.84,.05,.12,iron,v=24,r2=.105);sph(-.12,0,.6,.08,brass,TR);tc(.12,0,.62,.05,.1,brass,v=20)
tb(.42,0,.52,.32,.36,.5,green,bevel=.02);tb(.42,0,.79,.42,.44,.04,iron,bevel=.015)
O.primitive_uv_sphere_add(radius=.06,segments=20,ring_count=12,location=(-.6,0,.62));hl=add(lampm,True,0,TR);hl.color=(1,0,0,1)
wheels=[]
def wheel(x,r):
    for s_ in (-1,1):
        bpy.ops.object.empty_add(location=(x,s_*.17,r+.095));e=ob();e.parent=TR;wheels.append((e,r))
        O.primitive_torus_add(major_radius=r-.015,minor_radius=.02,major_segments=36,minor_segments=8,rotation=(math.pi/2,0,0));add(brass,True,0,e)
        for k in range(4):box(0,0,0,.018,.018,2*r-.04,red,0,e,(0,k*math.pi/4,0))
for x,r in ((-.42,.085),(-.12,.14),(.2,.14),(.46,.09)):wheel(x,r)
for c in range(3):
    x0=1.15+c*1.25;tb(x0,0,.45,1.1,.36,.46,[red,green,red][c],bevel=.02);tb(x0,0,.71,1.18,.42,.06,iron,bevel=.025);tb(x0,0,.19,1.14,.3,.05,iron)
    for k in range(5):
        O.primitive_plane_add(size=1,location=(x0-.42+k*.21,-.183,.5),rotation=(math.pi/2,0,0));p=ob();p.scale=(.13,.18,1);p.data.materials.append(pane);p.color=(.9,0,0,1);p.parent=TR
    wheel(x0-.35,.075);wheel(x0+.35,.075)
TLt=plight((0,0,0),0,(1,.6,.3),.12);TLt.parent=TR;TLt.location=(-.85,-.1,.6)
# steam sheets
steam=[]
for i in range(9):
    m=bpy.data.materials.new('st%d'%i);m.use_nodes=True;nt=m.node_tree;nt.nodes.clear();n=nt.nodes;l=nt.links
    tc_=n.new('ShaderNodeTexCoord');nz=n.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=2.6;nz.inputs['Detail'].default_value=6;mp=n.new('ShaderNodeMapping');mp.inputs['Location'].default_value=(i*3.7,i*1.3,0);l.new(tc_.outputs['Object'],mp.inputs[0]);l.new(mp.outputs[0],nz.inputs['Vector'])
    vl=n.new('ShaderNodeVectorMath');vl.operation='LENGTH';l.new(tc_.outputs['Object'],vl.inputs[0])
    def M(op,a,b):
        x=n.new('ShaderNodeMath');x.operation=op
        for j,v in enumerate((a,b)):
            if hasattr(v,'is_output'):l.new(v,x.inputs[j])
            else:x.inputs[j].default_value=v
        return x.outputs[0]
    d=M('MAXIMUM',0,M('SUBTRACT',1,M('MULTIPLY',vl.outputs['Value'],2)));oi=n.new('ShaderNodeObjectInfo');sp=n.new('ShaderNodeSeparateColor');l.new(oi.outputs['Color'],sp.inputs[0]);al=M('MULTIPLY',M('MULTIPLY',d,M('MAXIMUM',0,M('MULTIPLY',M('SUBTRACT',nz.outputs[0],.36),4))),sp.outputs[0])
    tr=n.new('ShaderNodeBsdfTransparent');em=n.new('ShaderNodeEmission');em.inputs[0].default_value=(.55,.5,.47,1);em.inputs[1].default_value=.6;mxs=n.new('ShaderNodeMixShader');ou=n.new('ShaderNodeOutputMaterial');l.new(al,mxs.inputs[0]);l.new(tr.outputs[0],mxs.inputs[1]);l.new(em.outputs[0],mxs.inputs[2]);l.new(mxs.outputs[0],ou.inputs[0])
    O.primitive_plane_add(size=1,rotation=(math.pi/2,0,0));p=ob();p.data.materials.append(m);p.visible_shadow=False;p.visible_diffuse=False;steam.append(p)
# falling snow
flakes=[];sm=Mo.Mat('flake',(.8,.85,.95),.6);sm.set('Emission Color',(.6,.7,.9,1));sm.set('Emission Strength',.35)
for i in range(110):
    O.primitive_ico_sphere_add(subdivisions=1,radius=random.uniform(.008,.02));p=add(sm,True);p.visible_shadow=False;flakes.append((p,random.uniform(-6,17),random.uniform(-3.2,3.5),random.uniform(0,6),random.uniform(.35,.7),random.uniform(0,6.28)))
# ---- light ----
Mo.area((-3,-5.5,9),(3,1,.5),5,420,(.36,.5,1));Mo.area((14,-5,8),(9,1,.5),5,420,(.36,.5,1));rim=Mo.area((3,6.5,6),(2,0,1.5),3,260,(.45,.6,1))
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.10,.16,.32,1);w.node_tree.nodes['Background'].inputs[1].default_value=.35
# ---- timing ----
T0=st;OFF=T0[1]-.32;LABT=8.88;OFFT=T0[3]+.1;STT=11.45;TRT=T0[4]
def wins(t):
    """brightness of each of the 53 lamps"""
    r=[]
    for i in range(53):
        if t<OFF:on=.35+i*.022 # hook: a quick wave of light
        elif i<25:on=LABT-.35+i*.036
        elif i<33:on=OFFT+(i-25)*.08
        else:on=STT+(i-33)*.062
        v=cl((t-on)/.09)*(1+.5*math.exp(-max(0,t-on)*9))
        if t<OFF:v*=1-ez((t-OFF+.45)/.35)
        r.append(v)
    return r
def bulbv(t):
    if t<OFF:return (.16+1.0*ez((t-.12)/.3)+.35*math.exp(-abs(t-.42)*9))*(1-ez((t-OFF+.45)/.35))
    if t<T0[5]-.1:return .0+.55*ez((t-LABT+.2)/.3)
    return .55+.6*ez((t-T0[5]-1.9)/.7)
def train_x(t):
    if t<OFF+.2:return 5.4-2.6*t      # hook pass, right to left
    return 17.5-3.55*max(0,t-TRT+.75) if t<T0[5]+1.5 else 13-2.4*(t-T0[5]-1.5)
KEY=[(0,(.35,-5.3,2.0),(.1,0,1.75),.4,34),(1.0,(.75,-6.6,2.1),(.75,0,1.5),.8,34),(2.7,(2.0,-9.4,2.7),(2.2,0,1.3),1.6,32),
 (3.9,(-3.6,-3.9,1.45),(-4.15,.4,1.4),.35,34),(5.35,(-5.7,-3.1,2.35),(-4.2,.4,1.5),.35,34),(6.6,(-4.35,-3.2,1.75),(-4.2,.4,1.45),.35,34),
 (8.25,(3.1,-5.2,1.5),(3.9,1.0,.95),.9,32),(9.9,(6.6,-5.4,1.6),(6.6,1.0,.95),.9,32),(10.6,(9.2,-4.9,1.4),(9.65,1.0,.85),.8,33),(11.45,(9.9,-5.1,1.4),(9.75,1.0,.85),.8,33),(12.9,(13.9,-7.2,2.1),(13.75,1,.75),1.3,30),
 (13.9,(12.5,-4.6,.95),(13.1,-.8,.75),.7,34),(16.0,(4.9,-4.8,1.05),(5.0,-.8,.78),.7,34),
 (17.3,(.6,-4.6,2.3),(0,0,2.1),.4,34),(19.1,(-.12,-3.1,2.2),(0,0,2.05),.35,34),(19.9,(-.1,-3.05,2.2),(0,0,2.05),.35,34),
 (21.5,(7.2,-12.5,4.8),(6.6,1,.9),3,25),(22.3,(6.4,-12.2,4.5),(6.0,1,.9),3,25),(23.1,(2.6,-6.4,2.0),(2.65,.5,1.25),1.0,34),(24.3,(2.2,-5.8,1.9),(2.5,.5,1.3),1.0,34),(25.6,(.75,-6.0,2.1),(.5,0,1.65),.7,34),(N/30,(.35,-5.3,2.0),(.1,0,1.75),.4,34)]
cd=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd);S.collection.objects.link(cam);S.camera=cam;cd.sensor_fit='VERTICAL';cd.sensor_height=24;cd.lens=34;cd.dof.use_dof=True;cam.rotation_mode='QUATERNION'
def camat(t):
    for a,b in zip(KEY,KEY[1:]):
        if t<=b[0]:
            u=ez((t-a[0])/(b[0]-a[0]));p=V(a[1]).lerp(V(b[1]),u);k=V(a[2]).lerp(V(b[2]),u);p+=V((.03*math.sin(t*1.3),0,.025*math.sin(t*1.7+1)));return p,k,a[3]+(b[3]-a[3])*u,a[4]+(b[4]-a[4])*u
    return V(KEY[-1][1]),V(KEY[-1][2]),KEY[-1][3],KEY[-1][4]
def state(f):
    t=f/30;W=wins(t)
    for o,v in zip(lit,W):o.color=(v,0,0,1)
    for l,(a,b) in zip(GL,((0,12),(12,25),(25,33),(33,39),(39,45))):l.data.energy=26*sum(W[a:b])/(b-a)
    v=bulbv(t);F.color=(v,0,0,1);BL.data.energy=95*v
    fk=(1+.1*math.sin(t*19)+.07*math.sin(t*31))*(1-ez((t-7.0)/.35))*(1 if t>OFF else .8);FL.color=(fk,0,0,1);FL.scale=(1+.06*math.sin(t*23),1,max(.01,(1+.08*math.sin(t*17))*min(1,fk*1.4)));FL.location.z=1.2*(1-FL.scale.z);OL.data.energy=42*fk
    g_=ez((t-T0[7]+.15)/.55);g_=max(.001,g_*(1+.12*math.sin(math.pi*cl((t-T0[7])/.9))));XT.scale=(g_,g_,g_);XT.location.z=0 if t>T0[7]-.2 else -9
    for i,p_ in enumerate(XL):v_=cl((t-T0[7]-.45-i*.007)/.08)*(1+.35*math.sin(t*7+i*2.1));p_.color=(v_,0,0,1)
    XP.data.energy=20*ez((t-T0[7]-.45)/.8)
    x=train_x(t);TR.location=(x,TY,0)
    for e,r in wheels:e.rotation_euler=(0,x/r,0)
    TLt.data.energy=14
    p,k,ap,cd.lens=camat(t)
    for i,s_ in enumerate(steam):
        age=(t*1.5+i/len(steam)*1.0)%1;born=t-age/1.5;xb=train_x(max(0,born))-.4;z=.95+1.1*age;s_.location=(xb+.35*age,TY+.02*i,z);q=.3+1.15*age;s_.scale=(q,q,q);s_.color=(.75*math.sin(math.pi*min(1,age*1.05+.06))**1.2*(1-age*.5),0,0,1)
    for o,a,b,c,s_,ph in flakes:o.location=(a+.25*math.sin(t*.8+ph),b,(c-s_*t*1.6)%6)
    cam.location=p;cam.rotation_quaternion=(k-p).to_track_quat('-Z','Y');cd.dof.focus_distance=(k-p).length-.2;cd.dof.aperture_fstop=ap
Mo.finish(S,int(A.get('w',480)),int(A.get('spp',9)),float(A.get('exp',.65)));S.cycles.use_light_tree=True;S.cycles.max_bounces=7;S.cycles.diffuse_bounces=2 if Mo.on(7) else 0;S.cycles.transmission_bounces=7
if __name__=='__main__':
    out=A.get('out','fr');os.makedirs(out,exist_ok=True)
    for f in ([int(float(x)*30) for x in A['t'].split(',')] if 't' in A else range(int(A.get('a',0)),int(A.get('b',N)))):
        p=f'{out}/{f:04d}.png'
        if os.path.exists(p) and 't' not in A:continue
        t0=time.time();state(f);S.render.filepath=os.path.abspath(p);bpy.ops.render.render(write_still=True);print('frame',f,round(time.time()-t0,1),flush=True)
