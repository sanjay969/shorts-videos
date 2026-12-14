import * as L from './lib.js';
const {T,r,sc,cam,tl,S,R,cl,ease,back,V,cv,noise,M,add,box,cyl,ball,group,rock,soft,sprite,RoundedBoxGeometry}=L;
const TOT=tl.total,R0=S[1]-.4,AC='#7de3a8',HIT=.62;
r.toneMappingExposure=1.18;
const SKY=L.sky(0x0b1436,0x24427a,0x6d7fae);
sc.add(new T.HemisphereLight(0x9fb4e6,0x3a3040,1.15));L.sun(0xcfdcff,2.0,-10,18,12,16);
const lamp=(c,i,x,y,z,d=14)=>{const p=new T.PointLight(c,i,d,1.5);p.position.set(x,y,z);sc.add(p);return p};
// stars + moon
{const n=1400,a=new Float32Array(n*3);for(let i=0;i<n;i++){const t=R()*6.283,y=R()*.98+.02,q=Math.sqrt(1-y*y);a.set([Math.cos(t)*q*330,y*330,Math.sin(t)*q*330],i*3)}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(a,3));sc.add(new T.Points(g,new T.PointsMaterial({color:0xffffff,size:1.7,sizeAttenuation:false,fog:false})))}
sprite(soft('230,236,255',.95),-70,95,-240,22,22,true);
// ---- yard ----
const lawn=noise('#35543a',['#24402a','#4d7148','#6c8754','#2a3a22','#8a9a70'],9000,7,7,4);
add(new T.CircleGeometry(60,64),M(0xffffff,{map:lawn,roughness:1}),0,0,0).rotation.x=-Math.PI/2;
const blade=new T.ConeGeometry(.02,.22,3);const gm=M(0x4f7a48,{roughness:1});for(let i=0;i<900;i++){const q=add(blade,gm,(R()-.5)*16,.08,(R()-.5)*14);q.rotation.z=(R()-.5)*.7;q.castShadow=false;q.scale.setScalar(.5+R()*.8)}
const wood=noise('#8b6440',['#5a3d24','#a87d52','#3b2817'],900,1,3,6),wm=M(0xffffff,{map:wood});
for(let x=-13;x<=13;x+=.52){box(.42,2.1+R()*.08,.1,wm,x,1.05,-7)}for(const y of[.6,1.6])box(27,.12,.08,0x5a3d24,0,y,-7.1);
// house
const siding=cv(256,256,g=>{g.fillStyle='#8f9bb0';g.fillRect(0,0,256,256);for(let y=0;y<256;y+=22){g.fillStyle='rgba(20,25,40,.35)';g.fillRect(0,y,256,3)}},3,2);
const house=group(6.2,0,-9.6);box(8,4.2,3,M(0xffffff,{map:siding}),0,2.1,0,house);const roofm=noise('#3d3440',['#27202b','#57495a'],1800,4,2,8);
for(const s of[-1,1]){const q=box(8.6,.16,2.3,M(0xffffff,{map:roofm}),0,4.85,s*.92,house);q.rotation.x=s*.66}
box(.6,1.4,.6,0x7a4438,2.4,5.6,0,house);
for(const x of[-2.6,-.6,1.6]){box(1.15,1.15,.08,M(0xffd48a,{emissive:0xffa844,emissiveIntensity:1.1}),x,2.3,1.52,house);box(1.3,.09,.12,0xe8e2d5,x,2.3,1.55,house);box(.09,1.3,.12,0xe8e2d5,x,2.3,1.55,house);for(const y of[1.66,2.94])box(1.35,.12,.14,0xe8e2d5,x,y,1.55,house)}
box(1.0,2.1,.08,0x4a2b22,3.1,1.05,1.52,house);ball(.05,0xd8b25a,2.75,1.05,1.6,house);lamp(0xffb860,14,5,2.4,-7,12);
// pines and bare trees
const pm=M(0x1f3b33,{roughness:1}),tm=M(0x3a2c22);for(const[x,z,k]of[[-8,-9,1.4],[-11,-8,1.1],[-5.6,-10,1.7],[-13,-5,1.3],[12,-6,1.2],[-9,-13,2],[13,-11,1.8],[1,-13,1.5]]){const g=group(x,0,z);g.scale.setScalar(k);cyl(.14,.18,1,tm,0,.5,0,g);for(let j=0;j<5;j++)add(new T.ConeGeometry(1.3-j*.22,1.25,11),pm,0,1.3+j*.62,0,g)}
// string lights
const bulbs=[];for(let i=0;i<=30;i++){const u=i/30,x=-7+u*9,y=3.3-Math.sin(u*Math.PI*3)**2*.45,z=-6.6;const b=ball(.06,M(0xffe0a0,{emissive:0xffb648,emissiveIntensity:1.6}),x,y,z,undefined,8);bulbs.push(b);if(i<30){const c=cyl(.008,.008,.34,0x111111,x+.15,y,z);c.rotation.z=1.5708}}
for(const x of[-7,-4,-1,2])cyl(.05,.05,3.4,0x3b2a1e,x,1.7,-6.65);
// props
const prop=group();
// telescope
for(let i=0;i<3;i++){const a=i*2.09,l=cyl(.035,.035,1.5,0x8a8f98,-2.6+Math.cos(a)*.3,.7,-1.4+Math.sin(a)*.3,prop);l.rotation.z=Math.cos(a)*.38;l.rotation.x=-Math.sin(a)*.38}
const tube=cyl(.2,.17,1.5,M(0xb8432f,{metalness:.5,roughness:.3}),-2.6,1.65,-1.4,prop,24);tube.rotation.z=.75;tube.rotation.x=-.3;
// table mug lantern books cooler
cyl(.55,.55,.07,wm,2.35,.8,.2,prop,28);cyl(.05,.08,.8,0x3b2a1e,2.35,.4,.2,prop);cyl(.11,.1,.22,0xd9d4c7,2.15,.95,.35,prop);
box(.28,.4,.28,M(0xffd9a0,{emissive:0xffa030,emissiveIntensity:1.8}),2.55,1.08,.05,prop);box(.36,.07,.36,0x222222,2.55,1.31,.05,prop);const lan=lamp(0xffb050,7,2.5,1.5,.4,8);
for(const[c,i]of[[0x2f5a80,0],[0xc9b48a,1]])box(.45,.07,.32,c,2.4,.87+i*.075,.45,prop);
box(.9,.55,.55,0x2d6a8a,3.3,.3,1.1,prop,.1);box(.94,.14,.6,0xe8e8e2,3.3,.64,1.1,prop,.06);
// doghouse, pots, ball, gnome-free garden
box(1.1,.8,1,0x8a3a30,-4.6,.4,-4.4,prop);for(const s of[-1,1]){const q=box(.8,.08,1.15,0x3d3440,-4.6+s*.3,1.0,-4.4,prop);q.rotation.z=-s*.7}ball(.22,0x1a1010,-4.6,.3,-3.95,prop).scale.z=.3;
for(const[x,z]of[[4.6,-1.6],[5.1,-.6],[-4.2,1.2]]){cyl(.24,.17,.4,0xa8583a,x,.2,z,prop);for(let j=0;j<14;j++)ball(.1,0x3f7048,x+(R()-.5)*.35,.5+R()*.3,z+(R()-.5)*.35,prop,8)}
ball(.24,0xc9502f,1.9,.24,2.1,prop);
for(let i=0;i<26;i++)rock(.06+R()*.12,M(0x7d7a80),(R()-.5)*14,.06,2+R()*4,prop,.3,1);
const blanket=box(2.4,.04,2,M(0xffffff,{map:cv(128,128,g=>{g.fillStyle='#8c3a3a';g.fillRect(0,0,128,128);g.fillStyle='rgba(240,220,190,.35)';for(let i=0;i<128;i+=32){g.fillRect(i,0,8,128);g.fillRect(0,i,128,8)}},3,3)}),-1.5,.03,1.8,prop);blanket.rotation.y=.3;
// ---- crash-test dummy in lawn chair ----
const dum=group(.5,0,-.2);const yel=M(0xe9b32c,{roughness:.45}),blk=M(0x1c1c1e,{roughness:.5}),steel=M(0xc4c8cf,{metalness:.8,roughness:.3});
const quad=cv(256,128,g=>{g.fillStyle='#e9b32c';g.fillRect(0,0,256,128);g.fillStyle='#161616';for(let i=0;i<4;i++){g.fillRect(i*64+(i%2?0:0),i%2?64:36,32,28)}});
for(const x of[-.55,.55]){for(const[z,h,rx]of[[.45,.7,0],[-.45,.7,0]]){cyl(.035,.035,h,steel,x,h/2,z,dum)}cyl(.035,.035,1.05,steel,x,.7,0,dum).rotation.x=1.5708;cyl(.035,.035,1.3,steel,x,1.2,-.62,dum).rotation.x=-.3}
for(let i=0;i<6;i++)box(1.05,.06,.14,0x2f7a78,0,.7,-.35+i*.15,dum);for(let i=0;i<6;i++)box(1.05,.14,.05,0x2f7a78,0,.9+i*.16,-.5-i*.047,dum);
box(.62,.8,.4,yel,0,1.28,-.25,dum,.17).rotation.x=-.18;box(.56,.25,.4,blk,0,.86,-.13,dum,.09);
ball(.09,blk,0,1.74,-.32,dum);ball(.29,M(0xffffff,{map:quad,roughness:.4}),0,2.03,-.34,dum,28);
for(const s of[-1,1]){ball(.12,blk,s*.39,1.55,-.3,dum);const u=box(.15,.48,.15,yel,s*.46,1.3,-.22,dum,.07);u.rotation.z=s*.2;ball(.08,blk,s*.52,1.06,-.17,dum);const f=box(.13,.13,.46,yel,s*.52,.99,.08,dum,.06);ball(.085,blk,s*.52,.99,.34,dum);
 box(.19,.19,.62,yel,s*.18,.85,.18,dum,.09);ball(.11,blk,s*.18,.85,.52,dum);box(.16,.7,.16,yel,s*.18,.47,.56,dum,.07);box(.2,.11,.34,blk,s*.18,.07,.66,dum,.05)}
// ---- meteor grain ----
const rm=M(0x8a6a50,{roughness:.9,flatShading:true,emissive:0xff6a18,emissiveIntensity:1.2});
const grain=rock(.5,rm,0,0,0,undefined,.3,2);
const hot=sprite(soft('255,190,90',.9),0,0,0,3,3,true),core=sprite(soft('255,244,220',.95),0,0,0,1.1,1.1,true);
const tail=[];const tm1=soft('255,140,50',.75);for(let i=0;i<60;i++)tail.push({o:sprite(tm1,0,0,0,1,1,true),k:i/60,j:V((R()-.5),(R()-.5),(R()-.5))});
const sparks=[];const spm=soft('255,205,110',1);for(let i=0;i<110;i++)sparks.push({o:sprite(spm,0,0,0,.14,.14,true),d:V(R()-.5,R()-.2,R()-.35).normalize().multiplyScalar(3+R()*6)});
const chunks=[];for(let i=0;i<16;i++)chunks.push({o:rock(.05+R()*.08,M(0x2f7a78),0,-5,0,undefined,.4,0),d:V(R()-.5,R()*.9,R()-.3).normalize().multiplyScalar(2+R()*4)});
const boomLight=lamp(0xffa040,0,.6,2,.8,16),gl=lamp(0xff9040,0,0,0,0,18);
const flashS=sprite(soft('255,224,170',1),.6,1.5,.5,1,1,true);
// ---- background meteors ----
const streakT=cv(256,16,g=>{const q=g.createLinearGradient(0,0,256,0);q.addColorStop(0,'rgba(120,230,180,0)');q.addColorStop(.85,'rgba(200,255,225,.9)');q.addColorStop(1,'rgba(255,255,255,1)');g.fillStyle=q;g.fillRect(0,5,256,6)});
const streaks=[];for(let i=0;i<22;i++){const o=new T.Mesh(new T.PlaneGeometry(1,.55),new T.MeshBasicMaterial({map:streakT,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:2,fog:false}));sc.add(o);streaks.push({o,k:R(),x:-55+R()*110,y:30+R()*55,v:.45+R()*.4})}
// ---- high stations ----
// penny beside a grain
const pen=group(-30,34,-10);const coin=cv(256,256,g=>{g.fillStyle='#b8733f';g.fillRect(0,0,256,256);g.strokeStyle='#d79a66';g.lineWidth=10;g.beginPath();g.arc(128,128,112,0,7);g.stroke();g.fillStyle='#7d4a27';g.font='900 74px DejaVu Sans';g.textAlign='center';g.fillText('1¢',128,154)});coin.center.set(.5,.5);coin.rotation=Math.PI/2;
const pc=cyl(1.7,1.7,.26,[M(0xb8733f,{metalness:.8,roughness:.35}),M(0xffffff,{map:coin,metalness:.6,roughness:.4}),M(0xffffff,{map:coin,metalness:.6,roughness:.4})].at(1),-.5,0,0,pen,48);pc.rotation.x=Math.PI/2;pc.rotation.z=.12;
const tiny=group(2.0,-1.0,.5,pen);for(let i=0;i<34;i++)rock(.1+R()*.14,M(new T.Color(0xc9a46a).offsetHSL(0,0,(R()-.5)*.2).getHex(),{flatShading:true,emissive:0x33220c}),(R()-.5)*.55,(R()-.5)*.5,(R()-.5)*.5,tiny,.4,0);
// asteroid Phaethon
const ast=group(24,46,-26);const am=()=>M(new T.Color(0x77716c).offsetHSL(0,0,(R()-.5)*.1).getHex(),{flatShading:true,roughness:1});
rock(3.4,am(),0,0,0,ast,.22,4);for(let i=0;i<30;i++){const a=V(R()-.5,R()-.5,R()-.5).normalize().multiplyScalar(3.1+R()*.5);rock(.3+R()*.8,am(),a.x,a.y,a.z,ast,.3,1)}
const deb=[];for(let i=0;i<150;i++)deb.push({o:rock(.05+R()*.16,am(),0,0,0,undefined,.3,0),k:R(),j:V(R()-.5,R()-.5,R()-.5)});
// rifle round beside grain
const bul=group(-2.1,29.6,-34);const br=M(0xc9a24b,{metalness:.95,roughness:.25});cyl(.62,.62,3.4,br,0,0,0,bul,36);cyl(.68,.68,.3,br,0,-1.85,0,bul,36);cyl(.45,.62,.6,br,0,2,0,bul,36);cyl(.45,.45,.45,br,0,2.5,0,bul,36);
{const g=new T.ConeGeometry(.45,1.5,36);add(g,M(0xb06a45,{metalness:.9,roughness:.3}),0,3.45,0,bul)}
const g2=rock(.9,M(0xcaa36a,{flatShading:true,emissive:0x3a2408}),0,30,-34,undefined,.3,2);
const starfill=lamp(0xfff0d8,0,0,0,0,30);
// atmosphere shield
const domeMat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:2,uniforms:{k:{value:0},t:{value:0},h:{value:0},hp:{value:V(0,0,0)}},vertexShader:'varying vec3 n,w,v;void main(){w=(modelMatrix*vec4(position,1.)).xyz;n=normalize(mat3(modelMatrix)*normal);v=cameraPosition-w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
fragmentShader:`uniform float k,t,h;uniform vec3 hp;varying vec3 n,w,v;void main(){if(w.y>k*24.)discard;float f=pow(1.-abs(dot(normalize(n),normalize(v))),2.2);float band=smoothstep(.9,1.,sin(w.y*1.3-t*2.))*.18;float edge=smoothstep(1.4,0.,k*24.-w.y)*step(k,.995);float d=distance(w,hp);float rip=h*smoothstep(7.,0.,d)*(.5+.5*sin(d*3.-t*14.));vec3 c=mix(vec3(.3,.62,1.),vec3(1.,.6,.25),clamp(rip*1.6,0.,1.));gl_FragColor=vec4(c,clamp(f*.75+band+edge*.8+rip*.6+.05,0.,.9));}`});
const dome=add(new T.SphereGeometry(21,64,32,0,6.283,0,Math.PI/2),domeMat,0,0,0);dome.castShadow=dome.receiveShadow=false;
// ---- paths ----
const lerp=(a,b,u)=>V(...a).lerp(V(...b),u);
const chest=[.55,1.45,.05],HP0=[-6.5,9.5,-4];
const HIGH=[-7,31,-3],SHIELD=[-3,19.6,7];
const grainAt=t=>{ // [pos, size, heat, tailDir]
 const hookPos=x=>lerp(HP0,chest,cl(.36+x/HIT*.64));
 if(t<HIT)return[hookPos(t),2.3,1,V(-7,8,-4)];
 if(t<R0)return[V(...chest),0,0,V(-7,8,-4)];
 if(t<S[1]){const u=ease((t-R0)/.4);return[lerp(chest,HP0,u),1.8,1,V(-7,8,-4)]}
 if(t>=S[4]-.1&&t<S[5]-.05){const u=(t-S[4]);return[V(-22+u*4.2,40-u*2.2,-24+u*.6),1.6,1,V(-4,2,-.6)]}
 if(t>=S[6]+.2&&t<S[8]){const hit=S[7]-.05,u=cl((t-S[6]-.2)/(hit-S[6]-.2));if(t<hit)return[lerp([-13,33,9],SHIELD,u),1.5,u*.7,V(-10,13,2)];const v=cl((t-hit)/(S[8]-hit-.5));return[lerp(SHIELD,[2,12,6],v),1.5*(1-v),1-v*.3,V(-10,13,2)]}
 if(t>=TOT-.9){const u=ease((t-TOT+.9)/.9);return[lerp([-13,17,-7],HP0,u).lerp(lerp(HP0,chest,.36),u),2.3*ease((t-TOT+.9)/.3),1,V(-7,8,-4)]}
 return[V(0,-30,0),0,0,V(0,1,0)]};
const reveal=(list,k,dy=.8)=>{const n=list.length;list.forEach((o,i)=>{const e=o.userData;if(!e.p){e.p=o.position.clone();e.s=o.scale.clone()}const u=cl(k*(1+n*.05)-i*.05);o.visible=u>0;o.scale.copy(e.s).multiplyScalar(Math.max(.001,back(u)));o.position.copy(e.p);o.position.y+=(1-ease(u))*dy})};
const pk=pen.children.slice(),ak=ast.children.slice(),bk=bul.children.slice(),tk=tiny.children.slice(),prk=prop.children.slice();
for(let i=0;i<6;i++){L.events.pop.push(S[1]+.15+i*.13,S[2]+.35+i*.14,S[3]+.15+i*.15);L.events.pop.push(S[5]+.6+i*.12)}
L.events.boom.push(HIT,S[7]-.05);L.events.pop.push(S[8]+.2);L.events.whoosh.push(.02,S[4],S[8]+.1,TOT-.9);
L.ups.push(t=>{
 SKY.position.copy(cam.position);SKY.material.uniforms.t.value=t;
 const[gp,gs,heat,dir]=grainAt(t);const vis=gs>.02;grain.visible=hot.visible=core.visible=vis;grain.position.copy(gp);grain.scale.setScalar(gs||.001);grain.rotation.set(t*7,t*5,t*3);
 rm.emissiveIntensity=.2+heat*1.6;hot.position.copy(gp);hot.scale.setScalar(.1+gs*3.6*heat*(1+.1*Math.sin(t*40)));core.position.copy(gp);core.scale.setScalar(.1+gs*1.3*heat);
 gl.position.copy(gp);gl.intensity=vis?30*heat:0;
 const d=dir.clone().normalize();tail.forEach((p,i)=>{const k=(p.k+t*3)%1;p.o.visible=vis&&heat>.05;p.o.position.copy(gp).addScaledVector(d,k*gs*6.5).addScaledVector(p.j,k*gs*.9);p.o.scale.setScalar(gs*(1-k)*1.3+.05);p.o.material.opacity=heat*(1-k)});
 // impact
 const hitT=t<R0?t-HIT:t<S[1]?(R0-HIT)*(1-(t-R0)/.4):-1;
 const tip=t<R0?ease((t-HIT)/.45):t<S[1]?1-ease((t-R0)/.4):0;
 dum.rotation.x=-.75*tip;dum.position.z=-.2-.5*tip;dum.position.y=.25*Math.sin(tip*Math.PI)+.12*tip;
 sparks.forEach((p,i)=>{let h=hitT,o=V(...chest);if(h<0&&t>=S[7]-.05&&t<S[8]){h=(t-S[7]+.05)*.8;o=V(...SHIELD)}p.o.visible=h>0&&h<1.3;if(!p.o.visible)return;p.o.position.copy(o).addScaledVector(p.d,h*.55);p.o.position.y-=h*h*2.2;p.o.scale.setScalar(.22*(1-h/1.3)*(1+(i%3)*.5))});
 chunks.forEach(p=>{p.o.visible=hitT>0;if(!p.o.visible)return;const h=Math.min(hitT,.9);p.o.position.set(...chest).addScaledVector(p.d,h*.8);p.o.position.y=Math.max(.08,p.o.position.y-h*h*3);p.o.rotation.set(h*9,h*7,0)});
 const fk=hitT>0?Math.max(0,1-hitT*1.6):0;flashS.visible=fk>0;flashS.scale.setScalar(.8+4.5*(1-fk));flashS.material.opacity=fk;boomLight.intensity=fk*45+(hitT>0?8:0);
 // streaks
 const many=t<R0?.5:1;streaks.forEach((p,i)=>{const k=(p.k+t*p.v)%1;p.o.visible=i<22*many;p.o.position.set(p.x+k*16,p.y-k*13,-75);p.o.rotation.z=-.68;const q=Math.sin(k*Math.PI);p.o.scale.set(1+q*13,1,1);p.o.material.opacity=q});
 if(t>=S[8]&&t<S[8]+1.3){const u=(t-S[8])/1.3,p=streaks[0];p.o.visible=true;p.o.position.set(-24+u*30,48-u*24,-60);p.o.scale.set(34*Math.sin(u*Math.PI)+1,3.2,1);p.o.material.opacity=Math.sin(u*Math.PI)}else streaks[0].o.scale.y=1;
 // builds
 reveal(prk,t<R0?1:t<S[1]?1:1,0);
 pen.visible=t>=S[2]-.1&&t<S[3]+.5;reveal(pk,cl((t-S[2])/.6),1.5);reveal(tk,cl((t-S[2]-.5)/1.1),2.5);pc.rotation.y=Math.sin(t*1.5)*.14;
 ast.visible=t>=S[3]-.1&&t<S[5];reveal(ak,cl((t-S[3]-.05)/1.3),3);ast.rotation.set(t*.12,t*.25,0);
 deb.forEach((p,i)=>{p.o.visible=ast.visible&&t>S[3]+.8;const k=(p.k+t*.13)%1;p.o.position.set(24,46,-26).addScaledVector(V(-1,-.28,.25),4+k*34).addScaledVector(p.j,2+k*7);p.o.rotation.set(t*2+i,t,0)});
 bul.visible=g2.visible=t>=S[5]-.05&&t<S[6]+.2;reveal(bk,cl((t-S[5]-.45)/.9),2);bul.rotation.y=t;g2.position.set(1.6,30+Math.sin(t*2)*.2,-34);g2.scale.setScalar(Math.max(.001,back((t-S[5]-.05)/.45)));g2.rotation.set(t*.8,t,0);
 starfill.intensity=(pen.visible||bul.visible||ast.visible)?60:0;if(pen.visible)starfill.position.set(-27,38,-2);else if(bul.visible)starfill.position.set(2,35,-26);else if(ast.visible)starfill.position.set(17,50,-18);
 starfill.distance=30;
 const dk=t>=S[6]-.05&&t<S[9]+.3?ease((t-S[6]+.05)/1.0):0;dome.visible=dk>0;domeMat.uniforms.k.value=dk*(1-ease((t-S[9])/.3));domeMat.uniforms.t.value=t;domeMat.uniforms.h.value=t>S[7]-.05?Math.max(0,1-(t-S[7])*.7):0;domeMat.uniforms.hp.value.set(...SHIELD);
 lan.intensity=7+Math.sin(t*13)*.8;bulbs.forEach((b,i)=>b.material.emissiveIntensity=1.3+.6*Math.sin(t*4+i*1.9));
});
const HK=[[2.6,2.2,9.6],[-.9,3.2,-1],50];
L.keys([[0,HK[0],HK[1],50],[.48,[2.6,2.2,9.2],[-.8,3.0,-1],50],[.66,[1.6,1.5,4.4],[.3,1.5,0],48],[1.3,[1.9,1.7,4.8],[.2,1.5,-.2],48],[1.55,[-4.6,4.2,4.6],[.4,1.1,-.4],48],[R0,[-4.3,4.0,4.8],[.4,1.1,-.4],48],
[S[1]+.2,[1.5,2.4,11.5],[0,3.6,-2],50],[S[1]+1.1,[.8,1.7,9],[.6,2.2,-2],54],[S[2]-.45,[.5,1.5,8.6],[0,9,-12],58],
[S[2]+.3,[-30,34.5,4],[-30,33.6,-10],46],[S[2]+1.3,[-29,34,3],[-29.6,33.4,-10],44],[S[3]-.2,[-26,33.5,1],[-27.9,32.7,-10],40],
[S[3]+.55,[14,46,-2],[23,45,-26],48],[S[4]-.3,[17,47,-5],[23,45.5,-26],46],
[S[4]+.35,[-13,40,-6],[-19.5,39,-23.6],52],[S[5]-.2,[-7,36,-10],[-8,33,-22.6],52],
[S[5]+.45,[0,31.5,-19],[0,31,-34],46],[S[6]-.15,[.6,31.2,-20],[0,31,-34],46],
[S[6]+.75,[16,22,44],[-3,15,0],52],[S[7]-.2,[12,21,38],[-4,17,2],50],[S[7]+.6,[3,19.5,24],[-2.5,18,6],48],[S[8]-.3,[2,17,23],[-1,15,5],48],
[S[8]+.6,[2.8,3.3,8.2],[-.6,6.5,-3],56],[S[9]-.1,[2.2,2.6,7.6],[0,4,-2],52],[S[9]+.7,[1.4,1.9,6.4],[.4,1.7,-.3],48],[TOT-.95,[1.6,1.9,6.8],[.3,1.8,-.3],48],[TOT,HK[0],HK[1],50]]);
L.label(S[1]+.5,S[2]-.35,[-3,12,-30],'GEMINIDS','peak: December 13-14',330);
L.label(S[2]+.8,S[3]-.15,[-27.8,32.6,-9.5],'SPACE GRAIN','often sand-sized',300);
L.label(S[3]+.8,S[4]-.15,[24,46,-23],'PHAETHON','the parent asteroid',300);
L.label(S[5]+.9,S[6]-.15,[1.6,30,-34],'ENERGY MATCH','coarse grain ≈ rifle round',300);
L.label(S[6]+.7,S[7]-.15,[-3,19,9],'ATMOSPHERE','your shield',300);
L.label(S[7]+.45,S[8]-.15,[-2.5,19,7],'BURNS UP','miles above the ground',300);
L.ovs.push((g,t)=>{
 if(t<R0){const k=.95+.1*Math.max(0,1-t/.18);g.save();g.translate(540,290);g.scale(k,k);L.stroke('SPACE SAND',0,0,116,'#fff');L.stroke('= BULLET?',0,155,136,AC);g.restore()}
 if(t>=R0&&t<S[1]){g.fillStyle=`rgba(200,225,255,${.4*(1-(t-R0)/.4)})`;g.fillRect(0,0,1080,1920);L.stroke('◀◀ REWIND',540,960,96,'#fff')}
 if(t<R0&&t>=HIT&&t<HIT+.3){g.fillStyle=`rgba(255,236,200,${.3*(1-(t-HIT)/.3)})`;g.fillRect(0,0,1080,1920)}
 if(t>=S[4]+.15&&t<S[5]-.1){const u=ease((t-S[4]-.15)/1.6),v=Math.round(78000*u/100)*100;L.stroke(v.toLocaleString('en-US'),540,400,190,AC);L.stroke('MILES AN HOUR',540,480,62,'#fff');
  g.strokeStyle='rgba(220,240,255,.35)';g.lineWidth=4;for(let i=0;i<24;i++){const y=560+((i*137)%760),x=((i*251+t*2600)%1500)-200;g.beginPath();g.moveTo(1080-x,y);g.lineTo(1080-x+150,y-70);g.stroke()}}
 if(t>=S[9]+.1&&t<TOT-.5){const k=back((t-S[9]-.1)/.3),pr=t>S[9]+1.15;g.save();g.translate(540,1630);g.scale(k,k);g.fillStyle=pr?'#4a4742':'#d8352a';g.beginPath();g.roundRect(-250,-62,500,124,62);g.fill();L.stroke(pr?'SUBSCRIBED ✓':'SUBSCRIBE',0,20,56,'#fff');g.restore()}
 if(t>=S[7]+.4&&t<S[7]+2.6){g.font="28px 'DejaVu Sans'";g.textAlign='right';g.fillStyle='#fff';g.fillText('Source: NASA Science',1030,1720)}
});
L.start({accent:AC,shake:t=>t>=HIT&&t<HIT+.5?.14*(1-(t-HIT)*2):0,coverY:260});
