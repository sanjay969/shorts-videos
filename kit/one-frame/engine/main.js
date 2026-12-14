import * as L from './lib.js';
const {T,r,sc,cam,tl,S,R,cl,ease,back,V,cv,noise,M,add,box,cyl,ball,group,rock,soft,sprite}=L;
const TOT=tl.total,R0=S[1]-.45,HIT=.62,AC='#ffc24d';
r.toneMappingExposure=1.12;
const SKY=L.sky(0x16285c,0x4c6fb4,0xe8a37c),U=SKY.material.uniforms;
const hemi=new T.HemisphereLight(0xb7c6f2,0x6a5648,1.05);sc.add(hemi);const key=L.sun(0xffd9b4,2.3,-7,11,11,11);
const rim=new T.DirectionalLight(0x8fb4ff,1.1);rim.position.set(8,6,-4);sc.add(rim);
const lamp=(c,i,x,y,z,d=9,p=sc)=>{const l=new T.PointLight(c,i,d,1.6);l.position.set(x,y,z);p.add(l);return l};
const phys=(c,o={})=>new T.MeshPhysicalMaterial({color:c,roughness:.35,...o});
const glow=(c,i=1.4)=>M(c,{emissive:c,emissiveIntensity:i});
// stars
const starM=new T.PointsMaterial({color:0xffffff,size:2.2,sizeAttenuation:false,fog:false,transparent:true});{const n=1600,a=new Float32Array(n*3);for(let i=0;i<n;i++){const t=R()*6.283,y=R()*.97+.03,q=Math.sqrt(1-y*y);a.set([Math.cos(t)*q*320,y*320,Math.sin(t)*q*320],i*3)}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(a,3));sc.add(new T.Points(g,starM))}
// ---- ground ----
const snow=noise('#d9e0ee',['#ffffff','#b9c4da','#c9d2e6','#eef2fa'],5000,8,8,6);
add(new T.CircleGeometry(60,64),M(0xffffff,{map:snow,roughness:.95}),0,0,0).rotation.x=-Math.PI/2;
const asph=noise('#3a3d46',['#262830','#555a66','#1d1f26','#70747f'],9000,2,4,3);
const drive=add(new T.PlaneGeometry(6.4,16),M(0xffffff,{map:asph,roughness:.55,metalness:.15}),.8,.012,4);drive.rotation.x=-Math.PI/2;
for(let i=0;i<260;i++){const s=R()<.5?-1:1,x=.8+s*(3.25+R()*.45),z=-3+R()*12;const q=ball(.09+R()*.2,M(0xe8edf8,{roughness:1}),x,.02,z,undefined,8);q.scale.y=.55}
// ---- house ----
const siding=cv(256,256,g=>{g.fillStyle='#c25f4c';g.fillRect(0,0,256,256);for(let y=0;y<256;y+=21){g.fillStyle='rgba(40,10,5,.35)';g.fillRect(0,y,256,3);g.fillStyle='rgba(255,230,210,.12)';g.fillRect(0,y+3,256,3)}for(let i=0;i<900;i++){g.fillStyle=`rgba(0,0,0,${R()*.1})`;g.fillRect(R()*256,R()*256,3,2)}},4,2);
const shing=cv(256,256,g=>{g.fillStyle='#3c3a4a';g.fillRect(0,0,256,256);for(let y=0;y<256;y+=32)for(let x=-16;x<256;x+=34){const o=(y/32)%2?17:0;g.fillStyle=`hsl(245,13%,${22+R()*13}%)`;g.fillRect(x+o,y,32,29);g.fillStyle='rgba(0,0,0,.4)';g.fillRect(x+o,y+27,32,4)}},5,2);
const house=group(-.4,0,-4.6),white=M(0xf1ece2,{roughness:.6});
box(10,3.6,2.6,M(0xffffff,{map:siding}),0,1.8,0,house);box(10.1,.3,2.7,0x6e6a70,0,.15,0,house);
const slope=.62;for(const s of[-1,1]){const q=box(10.8,.16,2.05,M(0xffffff,{map:shing}),0,4.16,s*.82,house);q.rotation.x=s*slope}
box(10.85,.14,.2,0x2a2833,0,4.76,0,house);box(10.8,.17,.14,white,0,3.56,1.68,house);
{const sh=new T.Shape([new T.Vector2(-1.3,0),new T.Vector2(1.3,0),new T.Vector2(0,1.0)]);for(const x of[-5,4.85]){const m=add(new T.ExtrudeGeometry(sh,{depth:.15,bevelEnabled:false}),M(0xa9503f),x,3.6,0,house);m.rotation.y=Math.PI/2}}
const win=(x,y,w,h,p)=>{const pane=box(w,h,.06,glow(0xffc873,.95),x,y,1.32,p);for(const dx of[-w/2,0,w/2])box(dx?.11:.06,h+.11,.12,white,x+dx,y,1.35,p);for(const dy of[-h/2,0,h/2])box(w+.11,dy?.11:.06,.12,white,x,y+dy,1.35,p);box(w+.3,.1,.24,white,x,y-h/2-.09,1.4,p);for(const s of[-1,1])box(.28,h+.1,.07,0x2f5a50,x+s*(w/2+.22),y,1.34,p);return pane};
win(-2.3,1.95,1.25,1.35,house);win(2.0,1.95,1.25,1.35,house);win(4.1,1.95,.9,1.35,house);
box(1.1,2.25,.08,0x2f5a50,-.3,1.3,1.32,house);box(1.34,.14,.14,white,-.3,2.5,1.36,house);ball(.055,M(0xe8c063,{metalness:.8}),.05,1.25,1.4,house);
add(new T.TorusGeometry(.24,.08,10,32),M(0x2f6a3c,{roughness:1}),-.3,1.85,1.4,house);box(.14,.1,.07,0xc0392b,-.3,1.62,1.46,house);
box(1.9,.2,.8,0x8d8a92,-.3,.1,1.65,house);
box(.7,1.5,.7,0x8a4a3c,3.2,4.9,-.4,house);box(.82,.14,.82,0xe8edf8,3.2,5.68,-.4,house);
const xm=[0xff4a3d,0x3dd16a,0xffc83d,0x4d9bff],bulbs=[];for(let i=0;i<46;i++){const x=-5.3+i*.235,y=3.42-Math.abs(Math.sin(i*.7))*.09;const b=ball(.05,glow(xm[i%4],1.7),x,y,1.78,house,8);b.scale.y=1.5;bulbs.push(b)}
lamp(0xffb45a,7,-2.7,1.9,-2.6,7);lamp(0xffb45a,7,1.6,1.9,-2.6,7);
// hedges, pines, mailbox, fence, lamp post, bin, snowman
for(let i=0;i<24;i++){const x=-5+i*.42;if(x>-1.6&&x<1)continue;const q=rock(.26+R()*.1,M(0x2c5340,{roughness:1}),x,.28,-2.85,undefined,.22,2);const s=ball(.17,M(0xe8edf8),x,.52,-2.85,undefined,8);s.scale.y=.4}
const pine=(x,z,k)=>{const g=group(x,0,z);g.scale.setScalar(k);cyl(.12,.17,.8,0x3b2b20,0,.4,0,g);for(let j=0;j<5;j++){add(new T.ConeGeometry(1.15-j*.19,1.0,14),M(0x23483d,{roughness:1}),0,1.05+j*.55,0,g);add(new T.ConeGeometry(.55-j*.09,.34,14),M(0xe2e9f6),0,1.4+j*.55,0,g)}};
pine(-7,-5,1.5);pine(7.2,-4.6,1.7);pine(-8.5,-9,2.2);pine(9,-10,2.4);pine(1,-11,2.3);pine(-4,-10,1.8);pine(-4.6,.2,.75);
cyl(.06,.06,1.1,0x4a3526,4.4,.55,1.2);box(.5,.34,.34,M(0x2b4a78,{metalness:.5,roughness:.35}),4.4,1.2,1.2,undefined,.14);box(.04,.3,.1,0xd8402f,4.66,1.36,1.2);
for(let i=0;i<16;i++){const x=-6.6+(i%2)*.02,z=-2+i*.55;box(.09,.85,.09,white,x,.43,z);if(i)box(.05,.07,.55,white,x,.62,z-.27)}
cyl(.05,.08,3.6,0x1d1f26,-4.4,1.8,-1.6);box(.34,.4,.34,glow(0xffd694,1.6),-4.4,3.75,-1.6);box(.46,.09,.46,0x1d1f26,-4.4,3.99,-1.6);lamp(0xffc078,9,-4.4,3.6,-1.3,8);
box(.55,.85,.55,0x3a6b4a,4.6,.43,-2.0);box(.62,.1,.62,0x2c533a,4.6,.9,-2.0);
{const g=group(3.8,0,-.9);ball(.42,M(0xf4f7ff),0,.36,0,g);ball(.3,M(0xf4f7ff),0,.9,0,g);ball(.21,M(0xf4f7ff),0,1.3,0,g);for(const x of[-.08,.08])ball(.028,0x111111,x,1.36,.19,g,8);const n=add(new T.ConeGeometry(.04,.2,8),M(0xf08030),0,1.29,.28,g);n.rotation.x=Math.PI/2;add(new T.TorusGeometry(.2,.055,8,24),M(0xc0392b),0,1.12,0,g).rotation.x=Math.PI/2;cyl(.15,.15,.24,0x1d1f26,0,1.6,0,g);cyl(.23,.23,.04,0x1d1f26,0,1.48,0,g)}
// ---- car ----
const car=group(1.25,0,.55);car.rotation.y=-.12;
const paint=phys(0x1f86c9,{metalness:.55,roughness:.28,clearcoat:1,clearcoatRoughness:.12});
const prof=(pts,depth,mat,bev=.1)=>{const s=new T.Shape();s.moveTo(...pts[0]);for(const p of pts.slice(1))p.length===4?s.quadraticCurveTo(p[2],p[3],p[0],p[1]):s.lineTo(...p);const g=new T.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelSize:bev,bevelThickness:bev,bevelSegments:4,curveSegments:16});g.translate(0,0,-depth/2);return add(g,mat,0,0,0,car)};
prof([[-1.75,.42],[1.72,.42],[1.86,.55,1.86,.42],[1.86,.78],[1.5,.98,1.84,.94],[-1.55,1.02],[-1.85,.8,-1.84,1.02],[-1.85,.52],[-1.75,.42,-1.85,.42]],1.3,paint,.12);
prof([[-1.3,1.02],[-.95,1.55,-1.18,1.5],[.25,1.6,-.35,1.66],[1.0,1.04,.68,1.5],[-1.3,1.02]],1.14,paint,.08);
const gm=phys(0x6f9cc4,{roughness:.06,metalness:.75,envMapIntensity:2.4});
for(const z of[.66,-.66]){const mk=(pts)=>{const s=new T.Shape();s.moveTo(...pts[0]);pts.slice(1).forEach(p=>s.lineTo(...p));const m=add(new T.ShapeGeometry(s),gm,0,0,z,car);if(z<0)m.material=gm;m.material.side=2};mk([[-1.14,1.09],[-.9,1.48],[-.32,1.53],[-.32,1.09]]);mk([[-.22,1.09],[-.22,1.53],[.22,1.52],[.82,1.09]])}
for(const x of[-1.18,1.18])for(const z of[-.72,.72]){const w=group(x,.4,z,car);add(new T.TorusGeometry(.29,.13,14,32),M(0x151518,{roughness:.9}),0,0,0,w);const h=cyl(.22,.22,.14,M(0xc9ced8,{metalness:.9,roughness:.25}),0,0,0,w,24);h.rotation.x=Math.PI/2;for(let i=0;i<5;i++){const s=box(.05,.36,.04,0x777d88,0,0,z>0?.08:-.08,w);s.rotation.z=i*1.257}ball(.06,0x333844,0,0,z>0?.1:-.1,w);add(new T.TorusGeometry(.46,.05,8,32,Math.PI),M(0x14202e),x,.42,z>0?.78:-.78,car)}
box(.08,.16,.34,glow(0xfff0c0,1.3),1.95,.76,.42,car);box(.08,.16,.34,glow(0xfff0c0,1.3),1.95,.76,-.42,car);
for(const z of[.42,-.42])box(.08,.16,.32,glow(0xff3020,1.2),-1.95,.82,z,car);
box(.2,.12,.12,paint,.86,1.1,.84,car);box(.16,.035,.03,0xd6dbe4,-.1,.9,.79,car);box(.16,.035,.03,0xd6dbe4,-.95,.9,.79,car);box(.015,.5,.02,0x0e4666,-.27,.76,.778,car);box(.015,.5,.02,0x0e4666,.62,.76,.778,car);
box(3.5,.12,1.42,0x14202e,0,.45,0,car);
const roofSnow=box(.9,.09,.95,0xf4f7ff,-.38,1.65,0,car,.05);
// ---- "you" ----
const you=group(-1.45,0,.95);const hood=M(0xd9482f,{roughness:.85}),jean=M(0x2d3f66,{roughness:.9}),skin=M(0xe8b48c,{roughness:.7});
const cap=(q,len,m,x,y,z,p)=>add(new T.CapsuleGeometry(q,len,6,16),m,x,y,z,p);
for(const s of[-1,1]){cap(.12,.55,jean,s*.14,.46,0,you);box(.21,.14,.36,0x2a2420,s*.14,.08,.07,you,.07)}
const torso=cap(.27,.42,hood,0,1.17,0,you);torso.scale.z=.8;box(.34,.18,.06,0xb83a25,0,1.05,.22,you,.03);for(const x of[-.06,.06])cyl(.01,.01,.22,0xf1ece2,x,1.34,.23,you);
const head=group(0,1.83,0,you);ball(.3,skin,0,0,0,head,32);const hair=add(new T.SphereGeometry(.318,32,16,0,6.283,0,1.25),M(0x4a2c1a),0,.015,-.02,head);hair.rotation.x=-.3;
for(const s of[-1,1])ball(.06,skin,s*.3,-.01,0,head,12);
const eyes=[],pups=[],brows=[];for(const s of[-1,1]){const e=ball(.072,M(0xffffff,{roughness:.2}),s*.105,.02,.255,head,16);e.scale.z=.55;eyes.push(e);pups.push(ball(.034,M(0x14100c,{roughness:.1}),s*.105,.02,.298,head,12));const b=box(.11,.03,.03,0x3a2012,s*.108,.125,.285,head,.01);b.userData.s=s;brows.push(b)}
ball(.035,skin,0,-.05,.3,head,12);
const smile=add(new T.TorusGeometry(.085,.017,8,20,Math.PI),M(0x7a2a24),0,-.1,.285,head);smile.rotation.z=Math.PI;const oh=ball(.06,0x45100e,0,-.14,.265,head,16);oh.scale.set(.85,1.1,.5);
const arm=s=>{const a=group(s*.33,1.42,0,you);cap(.085,.34,hood,0,-.23,0,a);const f=group(0,-.45,0,a);cap(.075,.28,hood,0,-.18,0,f);ball(.085,skin,0,-.42,0,f,14);return[a,f]};
const[aL,fL]=arm(-1),[aR,fR]=arm(1);
const umb=group(0,0,0,you);cyl(.018,.018,1.15,0x2b2b30,0,0,0,umb);
const can=group(0,.6,0,umb);const cm=M(0xffc23a,{side:2,roughness:.6}),cm2=M(0x2a2d3a,{side:2,roughness:.6});for(let i=0;i<8;i++)add(new T.SphereGeometry(.85,4,8,i*.785,.785,0,1.05),i%2?cm:cm2,0,-.6,0,can);ball(.04,0x2b2b30,0,.27,0,can);
const uholes=[];for(const[x,z]of[[.25,.62],[-.42,.5],[.02,.76]]){const g=group(0,-.6,0,can);const n=V(x,.0,z);n.y=Math.sqrt(.85*.85-x*x-z*z);const h=add(new T.CircleGeometry(.09,9),new T.MeshBasicMaterial({color:0xfff2c8,side:2}),n.x*1.012,n.y*1.012,n.z*1.012,g);h.lookAt(h.getWorldPosition(V(0,0,0)).add(n));const rg=add(new T.RingGeometry(.09,.13,9),new T.MeshBasicMaterial({color:0x1a0d06,side:2}),n.x*1.014,n.y*1.014,n.z*1.014,g);rg.quaternion.copy(h.quaternion);for(const[geo,c,k]of[[new T.CircleGeometry(.12,10),0xfff2c8,.982],[new T.RingGeometry(.12,.17,10),0x1a0d06,.98]]){const q=add(geo,new T.MeshBasicMaterial({color:c,side:2}),n.x*k,n.y*k,n.z*k,g);q.quaternion.copy(h.quaternion);q.castShadow=false}uholes.push(g)}
// ---- damage decals ----
const holeT=cv(128,128,g=>{g.clearRect(0,0,128,128);g.strokeStyle='rgba(235,245,255,.9)';for(let i=0;i<11;i++){const a=i/11*6.283+R();g.lineWidth=2;g.beginPath();g.moveTo(64,64);g.lineTo(64+Math.cos(a)*(30+R()*32),64+Math.sin(a)*(30+R()*32));g.stroke()}g.fillStyle='#d8dde6';g.beginPath();g.arc(64,64,19,0,7);g.fill();g.fillStyle='#0a0604';g.beginPath();g.arc(64,64,12,0,7);g.fill();g.strokeStyle='#ffb347';g.lineWidth=4;g.beginPath();g.arc(64,64,13,0,7);g.stroke()});
const decal=(x,y,z,s,p,flat)=>{const m=new T.Mesh(new T.PlaneGeometry(s,s),new T.MeshBasicMaterial({map:holeT,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}));m.position.set(x,y,z);if(flat)m.rotation.x=flat;p.add(m);return m};
const DOOR=[.15,.78,.80];const hookHole=decal(...DOOR,.5,car);const winCrack=decal(-.55,1.32,.675,.55,car);
const dmg=[]; // [mesh, time]
const addDmg=(m,t)=>{dmg.push([m,t]);L.events.boom.push&&0};
addDmg(decal(-.55,1.3,1.385,.95,house),S[5]+.25);addDmg(decal(-2.3,2.2,1.385,.6,house),S[5]+.55);
for(const[x,z,t]of[[-2.6,.9,.95],[-1.2,1.0,1.2],[.2,.85,1.4],[-3.4,.75,1.55],[1.4,1.05,1.7]]){const m=decal(x,4.25+.12-(z-.82)*Math.tan(slope),z+.02,.55,house,-Math.PI/2+slope);addDmg(m,S[5]+t)}
addDmg(decal(-1.0,.98,.8,.34,car),S[3]+1.6);addDmg(decal(1.3,.72,.8,.34,car),S[6]+.3);
// ---- hook debris ----
const shards=[];const sm=new T.MeshStandardMaterial({color:0xbfe2ff,roughness:.1,metalness:.6,side:2});for(let i=0;i<46;i++){const m=add(new T.TetrahedronGeometry(.025+R()*.05),sm,0,-3,0);shards.push({m,d:V(R()-.5,R()*.8,.3+R()).normalize().multiplyScalar(1.5+R()*3)})}
const spm=soft('255,206,110',1);const sparks=[];for(let i=0;i<150;i++)sparks.push({o:sprite(spm,0,-3,0,.1,.1,true),d:V(R()-.5,R()-.3,R()-.2).normalize().multiplyScalar(2+R()*5)});
const flash=sprite(soft('255,232,190',1),0,0,0,1,1,true),fl=lamp(0xffa84a,0,0,0,0,12);
// grain
const grm=M(0xc9793a,{flatShading:true,emissive:0xff6a10,emissiveIntensity:.55,roughness:.7});
const grain=rock(.17,grm,0,-3,0,undefined,.3,1);const gh=sprite(soft('255,140,50',.45),0,0,0,1.6,1.6,true);
const tt=cv(256,32,g=>{const q=g.createLinearGradient(0,0,256,0);q.addColorStop(0,'rgba(255,120,30,0)');q.addColorStop(.8,'rgba(255,190,90,.9)');q.addColorStop(1,'rgba(255,255,240,1)');g.fillStyle=q;g.beginPath();g.moveTo(0,16);g.lineTo(240,4);g.arc(240,16,12,-1.57,1.57);g.closePath();g.fill()});
const streak=(w)=>{const o=new T.Sprite(new T.SpriteMaterial({map:tt,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}));sc.add(o);return o};
const big=streak();
// screen-space aligned streak: rotate sprite to match 3D motion
const aim=(o,head,dir,len,w)=>{const a=head.clone().project(cam),b=head.clone().addScaledVector(dir,-.3).project(cam);o.material.rotation=Math.atan2((a.y-b.y)*960,(a.x-b.x)*540);o.center.set(.94,.5);o.position.copy(head);o.scale.set(len,w,1)};
// rain
const rain=[];for(let i=0;i<70;i++)rain.push({o:streak(),k:R(),v:.8+R()*.8,x:-6+R()*12,z:-5+R()*8,g:R()<.5?0:R()*.3});
const puffs=[];for(let i=0;i<70;i++)puffs.push({o:sprite(spm,0,-3,0,.1,.1,true)});
const sky_=[];for(let i=0;i<14;i++)sky_.push({o:streak(),k:R(),v:.35+R()*.4,x:-18+R()*36,y:9+R()*12,z:-16-R()*14});
const booms=[];for(let i=0;i<10;i++)booms.push({c:sprite(soft('255,245,220',1),0,-9,0,1,1,true),h:sprite(soft('255,140,40',.9),0,-9,0,1,1,true)});
// moon
const moonT=cv(1024,512,g=>{g.fillStyle='#c9c6bf';g.fillRect(0,0,1024,512);for(let i=0;i<26;i++){g.fillStyle=`rgba(95,95,105,${.12+R()*.2})`;g.beginPath();g.ellipse(R()*1024,R()*512,30+R()*90,20+R()*60,R()*3,0,7);g.fill()}for(let i=0;i<520;i++){const x=R()*1024,y=R()*512,q=2+R()*R()*26;g.fillStyle='rgba(80,78,80,.4)';g.beginPath();g.arc(x,y,q,0,7);g.fill();g.strokeStyle='rgba(255,252,240,.55)';g.lineWidth=1+q*.12;g.beginPath();g.arc(x+1,y+1,q,3.6,6.9);g.stroke()}});
const MOON=V(.6,11,-17);const moon=add(new T.SphereGeometry(3.1,64,48),M(0xffffff,{map:moonT,roughness:1,emissive:0x333338,emissiveMap:moonT}),MOON.x,MOON.y,MOON.z);moon.castShadow=moon.receiveShadow=false;
const hits=[];for(let i=0;i<14;i++){const n=V((R()-.5)*1.5,(R()-.5)*1.5,1).normalize();hits.push({o:sprite(soft('255,236,190',1),MOON.x+n.x*3.2,MOON.y+n.y*3.2,MOON.z+n.z*3.2,1,1,true),n,t:S[6]+.5+i*.17,s:streak()})}
// air shield
const dm=new T.ShaderMaterial({transparent:true,depthWrite:false,side:2,uniforms:{k:{value:1},t:{value:0},a:{value:.3}},vertexShader:'varying vec3 n,w,v;void main(){w=(modelMatrix*vec4(position,1.)).xyz;n=normalize(mat3(modelMatrix)*normal);v=cameraPosition-w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
fragmentShader:`uniform float k,t,a;varying vec3 n,w,v;void main(){if(w.y>k*19.)discard;float f=pow(1.-abs(dot(normalize(n),normalize(v))),2.);float hx=max(smoothstep(.93,1.,sin(w.x*1.7+t)),smoothstep(.93,1.,sin(w.z*1.7-t*.7)));float edge=smoothstep(1.6,0.,k*19.-w.y)*step(k,.99);gl_FragColor=vec4(.4,.75,1.,clamp(a*(f*.6+hx*.45+.12)+edge*.9,0.,.9));}`});
const dome=add(new T.SphereGeometry(17,64,32,0,6.283,0,Math.PI/2),dm,0,0,-2);dome.castShadow=dome.receiveShadow=false;
// ---- timeline ----
const OFF=S[3]+.75,ON=S[7]+.45;
const air=t=>t<OFF?1:t<ON?1-ease((t-OFF)/.35):ease((t-ON)/.5);
const C0=new T.PerspectiveCamera(48,1080/1920,.1,100);C0.position.set(3.5,1.9,6.9);C0.lookAt(1,1.75,.6);C0.updateMatrixWorld();const P0=(()=>{const d=V(.34,.22,.5).unproject(C0).sub(C0.position).normalize();return C0.position.clone().addScaledVector(d,4.7)})();const doorW=()=>car.localToWorld(V(DOOR[0],DOOR[1],DOOR[2]));car.updateMatrixWorld();const P1=doorW();
const holeAt=t=>V(...[0,0,0]);
L.events.boom.push(HIT);for(const[m,t]of dmg)L.events.pop.push(t);
const ev={hit:[HIT],crack:dmg.map(d=>d[1]),click:[OFF-.1,ON-.1],um:[S[4]+.55,S[4]+.85,S[4]+1.1],moon:hits.map(h=>h.t),burn:[],off:OFF,on:ON,rew:R0,end:S[9]};
for(let i=0;i<10;i++)ev.burn.push(S[8]+.15+i*.19);
Object.assign(L.events,ev);
L.ups.push(t=>{
 const a=air(t),off=1-a;
 U.a.value.set(0x16285c).lerp(new T.Color(0x000005),off);U.b.value.set(0x4c6fb4).lerp(new T.Color(0x02030d),off);U.c.value.set(0xe8a37c).lerp(new T.Color(0x0b0d1e),off);U.t.value=t;SKY.position.copy(cam.position);
 starM.opacity=.45+.55*off;hemi.intensity=1.05-.35*off;key.color.set(0xffd9b4).lerp(new T.Color(0xdfe6ff),off);
 dome.visible=a>.02;dm.uniforms.t.value=t;dm.uniforms.k.value=t>=ON?cl((t-ON)/.9):1;dm.uniforms.a.value=(t>=ON&&t<S[10]?.55:.12)*a;
 car.updateMatrixWorld();const tgt=doorW();
 // hook grain
 let gp=null,hitT=-1;
 if(t<HIT){gp=P0.clone().lerp(tgt,Math.pow(cl(t/HIT),1.6));hitT=-1}
 else if(t<R0){hitT=t-HIT}
 else if(t<S[1]){const u=ease((t-R0)/.45);hitT=(R0-HIT)*(1-u);gp=tgt.clone().lerp(P0,u)}
 else if(t>=TOT-.8){const u=ease((t-TOT+.8)/.8);gp=P0.clone().add(V(.6,2.6,-1)).lerp(P0,u)}
 const hero=t>=S[2]-.1&&t<S[3]-.15;if(hero){const u=t-S[2];gp=V(.9-u*.55,4.6-u*.16,.8)}
 grain.visible=gh.visible=big.visible=!!gp;if(gp){const s=hero?2.6:3.0;grain.position.copy(gp);grain.scale.setScalar(s);grain.rotation.set(t*8,t*5,0);gh.position.copy(gp);gh.scale.setScalar(s*(hero?1.3:1.0));aim(big,gp,hero?V(-1,-.3,0):P1.clone().sub(P0).normalize(),hero?5:4.5,hero?.85:1.1)}
 const broke=hitT>0&&(t<R0||t<S[1]);hookHole.visible=broke;winCrack.visible=broke&&hitT>.04;
 shards.forEach(p=>{p.m.visible=hitT>0;if(hitT<=0)return;const h=Math.min(hitT,.85);p.m.position.copy(tgt).addScaledVector(p.d,h*.75);p.m.position.y=Math.max(.04,p.m.position.y-h*h*2.6);p.m.rotation.set(h*11,h*7,h*5)});
 const sorig=t<S[1]?tgt:t>=S[8]?V(0,8,-3):tgt;
 sparks.forEach((p,i)=>{let h=hitT,o=tgt;p.o.visible=h>0&&h<1.1;if(!p.o.visible)return;p.o.position.copy(o).addScaledVector(p.d,h*.42);p.o.position.y-=h*h*2.4;p.o.scale.setScalar(.17*(1-h/1.1)*(1+(i%3)*.6))});
 const fk=hitT>0?Math.max(0,1-hitT*2.2):0;flash.visible=fk>0;flash.position.copy(tgt);flash.position.z+=.3;flash.scale.setScalar(.25+1.25*(1-fk));flash.material.opacity=fk*.65;fl.position.copy(flash.position);fl.intensity=fk*16;
 car.position.y=hitT>0&&hitT<.6?Math.abs(Math.sin(hitT*16))*.09*(1-hitT/.6):0;car.rotation.z=hitT>0&&hitT<.7?Math.sin(hitT*19)*.035*(1-hitT/.7):0;
 // damage (heals when the air returns)
 const heal=t>=ON?1-ease((t-ON)/.6):1;dmg.forEach(([m,dt])=>{const k=t>=dt&&t<S[9]?cl((t-dt)/.12):0;m.visible=k*heal>0;m.scale.setScalar(Math.max(.001,back(k)*heal))});
 // meteor rain (air off)
 const rn=t>=OFF+.3&&t<ON+.2;rain.forEach((p,i)=>{const k=(p.k+t*p.v)%1;p.o.visible=rn&&!(t>S[6]+.5&&t<S[7]&&p.k>.35);if(!p.o.visible)return;const h=V(p.x+(1-k)*2.6,.1+(1-k)*11,p.z);aim(p.o,h,V(-.24,-1,0).normalize(),1.3+p.g*3,.16+p.g*.35)});
 puffs.forEach((p,i)=>{const q=rain[i],k=(q.k+t*q.v)%1,v=cl(k/.2);p.o.visible=rn&&k<.2;if(!p.o.visible)return;p.o.position.set(q.x,.12+v*.35,q.z);p.o.scale.setScalar((.2+v*.7)*(1-v*.5));p.o.material.opacity=1-v});
 // calm shooting stars
 sky_.forEach((p,i)=>{const k=(p.k+t*p.v)%1;const on=(t>=S[1]-.05&&t<OFF)||(t>=ON);p.o.visible=on&&k<.55;if(!p.o.visible)return;const u=k/.55;const h=V(p.x-u*7,p.y-u*5,p.z);aim(p.o,h,V(-.8,-.58,0),5*Math.sin(u*3.14)+.2,.35);p.o.material.opacity=Math.sin(u*3.14)});
 // burn-up hits on the shield
 ev.burn.forEach((bt,i)=>{const p=rain[i],u=t-bt;if(u<-.35||u>.35||t<ON)return;const at=V(-2.6+((i*37)%52)/10,6.6+((i*13)%25)/10,-4+(i%3));p.o.visible=true;if(u<0){aim(p.o,at.clone().add(V(-u*3,-u*12,0)),V(-.24,-1,0).normalize(),2.4,.4);p.o.material.opacity=1}else{p.o.visible=false}const b=booms[i];b.c.visible=b.h.visible=u>=0;b.c.position.copy(at);b.h.position.copy(at);b.c.scale.setScalar(.5+Math.max(0,u)*3);b.h.scale.setScalar(.9+Math.max(0,u)*9);b.c.material.opacity=b.h.material.opacity=1-Math.max(0,u)/.35});
 rain.forEach((p,i)=>{if(rn){p.o.material.opacity=1}});
 booms.forEach((b,i)=>{const u=t-ev.burn[i];if(u<0||u>.35||t<ON)b.c.visible=b.h.visible=false});
 // moon
 const mk=t>=S[6]-.2&&t<ON?back((t-S[6]+.1)/.7):0;moon.visible=mk>0;moon.scale.setScalar(Math.max(.001,mk));moon.rotation.y=2+(t-S[6])*.12;
 hits.forEach(h=>{const u=t-h.t;h.o.visible=moon.visible&&u>0&&u<.4;if(h.o.visible){h.o.scale.setScalar(.3+u*4);h.o.material.opacity=1-u/.4}h.s.visible=moon.visible&&u>-.3&&u<=0;if(h.s.visible)aim(h.s,h.o.position.clone().add(V(-u*7,-u*9,0)),V(-.6,-.8,0),2.6,.35)});
 // you
 const scared=(t<S[1]&&t>=HIT)||(t>=OFF&&t<ON), um=t>=S[4]-.15&&t<S[6]-.1;
 const duck=um?ease((t-S[4]-.65)/.35):0;const jump=hitT>0&&t<R0?Math.sin(cl(hitT/.4)*Math.PI)*.22:0;
 you.position.set(-1.45-(hitT>0&&t<S[1]?cl(hitT/.3)*.25:0),jump-duck*.22,.95);you.rotation.y=(t>=S[1]&&t<S[2]?.15:t<S[1]?.55:.2);torso.rotation.x=duck*.15;
 const look=(t>=S[1]&&t<S[3])||(t>=S[6]&&t<S[10]&&!(t>=S[7]&&t<S[8]));head.rotation.x=look?-.42:duck*.2;head.rotation.y=(t<S[1]?.35:0)+Math.sin(t*1.7)*.07;head.position.y=1.83+Math.sin(t*3)*.008;
 const blink=((t+.6)%2.7)<.1;eyes.forEach((e,i)=>{e.scale.y=blink?.15:scared?1.3:1;pups[i].scale.setScalar(scared?.7:1);pups[i].visible=!blink});
 brows.forEach(b=>{b.position.y=scared?.16:.125;b.rotation.z=scared?b.userData.s*-.3:0});oh.visible=scared;smile.visible=!scared;
 const set=(a_,f,z,x,fx)=>{a_.rotation.set(x,0,z);f.rotation.set(fx,0,0)};
 umb.visible=um;
 if(um){const k=back((t-S[4]+.15)/.35);set(aR,fR,.25,-1.2,-1.35);set(aL,fL,-.3,-.9,-1.5);umb.position.set(.1,1.85,.28);umb.scale.setScalar(Math.max(.001,k));umb.rotation.z=Math.sin(t*9)*.04}
 else if(scared){set(aL,fL,-2.3,-.2,-.9);set(aR,fR,2.3,-.2,-.9)}
 else if(t>=S[1]+.3&&t<S[2]){set(aL,fL,-.18,0,-.1);set(aR,fR,.35,-2.3,-.25)}
 else if(t>=S[9]+.6&&t<TOT-.8){set(aL,fL,-.18,0,-.1);set(aR,fR,2.3+Math.sin(t*9)*.35,0,0)}
 else{set(aL,fL,-.18+Math.sin(t*2)*.03,0,-.12);set(aR,fR,.18-Math.sin(t*2)*.03,0,-.12)}
 uholes.forEach((h,i)=>{h.visible=um&&t>=ev.um[i]});
 bulbs.forEach((b,i)=>b.material.emissiveIntensity=1.3+.8*Math.sin(t*5+i*1.7));
});
const HK=[[3.5,1.9,6.9],[1.0,1.75,.6],48];
L.keys([[0,HK[0],HK[1],48],[.5,[3.3,1.8,6.5],[1.0,1.6,.6],48],[.68,[2.4,1.25,4.1],[1.1,.95,.8],46],[1.35,[2.2,1.2,3.8],[1.2,.95,.8],44],[1.62,[-.2,1.9,5.4],[-.9,1.45,.6],46],[R0,[0,1.9,5.6],[-.8,1.4,.6],46],
[S[1]+.25,[.6,1.1,8.6],[-.4,2.9,-2],54],[S[2]-.3,[.2,1.0,8.0],[-.5,3.2,-2],56],
[S[2]+.25,[1.2,3.3,8],[.1,4.3,0],46],[S[3]-.35,[.6,3.3,7.4],[-.3,4.1,0],44],
[S[3]+.45,[.2,2.2,10.5],[-.2,2.6,-1],50],[S[4]-.15,[.1,2.1,10],[-.3,2.5,-1],50],
[S[4]+.45,[-.7,1.7,5.6],[-1.4,2.0,.9],46],[S[5]-.1,[-1.0,1.8,4.9],[-1.45,2.05,.9],46],
[S[5]+.45,[-.6,2.1,4.4],[-.9,1.8,-3.2],46],[S[5]+.95,[-.9,2.4,4.6],[-1.0,2.2,-3.2],46],[S[5]+1.45,[-.6,6.4,6.2],[-1.2,3.9,-3.6],48],[S[6]-.15,[-.4,6.6,6.6],[-1.1,3.9,-3.6],48],
[S[6]+.7,[.4,2.4,8.5],[.5,8.3,-12],52],[S[7]-.2,[.5,3.2,5.5],[.6,9.6,-16],48],
[S[7]+.4,[.2,2.2,10.5],[-.1,3.2,-1],52],[S[8]-.1,[.2,1.9,10],[-.2,3.6,-1],52],
[S[8]+.55,[.5,1.2,8],[-.3,6.0,-4],56],[S[9]-.15,[0,1.2,7.6],[-.6,6.2,-4],56],
[S[9]+.55,[-.5,1.9,5.6],[-1.3,2.05,.9],46],[S[10]-.1,[-.8,1.9,4.9],[-1.4,1.95,.9],44],[S[10]+.6,[.2,2.0,7.6],[-.3,1.8,0],48],[TOT-.85,[.5,2.0,7.8],[-.2,1.8,0],48],[TOT,HK[0],HK[1],48]]);
L.label(S[1]+.7,S[2]-.2,[-3,7.5,-10],'GEMINIDS','Dec meteor shower',330);
L.label(S[6]+.95,S[7]-.15,[.6,11,-13.9],'THE MOON','hit all the time',300);
L.ovs.push((g,t)=>{
 const rr=(x,y,w,h,q,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,q);g.fill()};
 if(t<R0){const k=.96+.09*Math.max(0,1-t/.18);g.save();g.translate(540,270);g.scale(k,k);L.stroke('NO AIR?',0,0,170,'#fff');L.stroke('SAND = BULLET',0,150,100,AC);g.restore()}
 if(t>=R0&&t<S[1]){g.fillStyle=`rgba(200,225,255,${.35*(1-(t-R0)/.45)})`;g.fillRect(0,0,1080,1920);L.stroke('◀◀ REWIND',540,900,96,'#fff')}
 if(t>=HIT&&t<HIT+.25){g.fillStyle=`rgba(255,236,200,${.28*(1-(t-HIT)/.25)})`;g.fillRect(0,0,1080,1920)}
 if(t>=S[2]+.2&&t<S[3]-.2){const u=ease((t-S[2]-.2)/1.5),v=Math.round(78000*u/100)*100;L.stroke(v.toLocaleString('en-US'),540,330,200,AC);L.stroke('MILES AN HOUR',540,420,66,'#fff')}
 // AIR switch
 if(t>=S[3]-.1&&t<S[9]){const a=air(t),k=back((t-S[3]+.1)/.3),on=t<OFF-.05||t>=ON-.05,sw=t<ON-.2?ease((t-OFF+.2)/.2):1-ease((t-ON+.2)/.2);
  g.save();g.translate(540,215);g.scale(k,k);rr(-260,-80,520,160,80,'rgba(16,16,24,.85)');L.stroke('AIR',-175,32,88,'#fff');rr(-65,-52,230,104,52,sw<.5?'#2fbf71':'#d8352a');g.fillStyle='#fff';g.beginPath();g.arc(113-126*sw,0,42,0,7);g.fill();L.stroke(sw<.5?'ON':'OFF',222,26,56,sw<.5?'#7dffb0':'#ff6a5c');g.restore()}
 if(t>=OFF&&t<OFF+.3){g.fillStyle=`rgba(255,40,30,${.3*(1-(t-OFF)/.3)})`;g.fillRect(0,0,1080,1920)}
 if(t>=ON&&t<ON+.35){g.fillStyle=`rgba(120,200,255,${.3*(1-(t-ON)/.35)})`;g.fillRect(0,0,1080,1920)}
 if(t>=S[10]+.1&&t<TOT-.45){const k=back((t-S[10]-.1)/.3),pr=t>S[10]+1.1;g.save();g.translate(540,1630);g.scale(k,k);rr(-250,-62,500,124,62,pr?'#4a4742':'#d8352a');L.stroke(pr?'SUBSCRIBED ✓':'SUBSCRIBE',0,20,56,'#fff');g.restore()}
});
L.start({accent:AC,shake:t=>t>=HIT&&t<HIT+.45?.11*(1-(t-HIT)/.45):(t>=S[4]&&t<S[6]?.012:0),coverY:250});
