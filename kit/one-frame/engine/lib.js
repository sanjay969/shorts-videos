import * as T from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
export {T,RoundedBoxGeometry};
let s=7;export const R=()=>(s=(s*16807)%2147483647)/2147483647;
export const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(1080,1920);document.body.appendChild(r.domElement);
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.toneMapping=T.ACESFilmicToneMapping;
export const sc=new T.Scene();sc.environment=new T.PMREMGenerator(r).fromScene(new RoomEnvironment()).texture;sc.environmentIntensity=.22;
export const cam=new T.PerspectiveCamera(44,1080/1920,.1,900);
// 12 quality switches: quality.json (true/false). ?off=2,9 or ?off=all switches points off for one render (QOFF env in render.js).
const qf=await fetch('quality.json').then(x=>x.ok?x.json():{}).catch(()=>({})),qoff=(new URLSearchParams(location.search).get('off')||'').split(',');
export const Q=n=>!qoff.includes('all')&&!qoff.includes(''+n)&&(Object.entries(qf).find(([k])=>k.split('_')[0]==n)||[0,true])[1]!==false;
const polish=()=>{ // runs once in start(); keeps geometry, colours and maps the scene already set. Opt out per material: userData.q=false
let bump;const mk=()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),d=x.createImageData(256,256);let n=11;for(let i=0;i<65536;i++){n=(n*16807)%2147483647;const v=108+n/2147483647*40;d.data.set([v,v,v,255],i*4)}x.putImageData(d,0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(3,3);return t};
const seen=new Set();sc.traverse(o=>{
if(o.isDirectionalLight&&o.castShadow&&Q(3)){o.shadow.radius=Math.max(o.shadow.radius,5);o.shadow.bias=o.shadow.bias||-.0002}
if(o.isPointLight&&Q(10))o.castShadow=false;
for(const m of o.material?[].concat(o.material):[]){if(seen.has(m)||m.userData.q===false)continue;seen.add(m);
if(m.map&&Q(7))m.map.anisotropy=Math.max(m.map.anisotropy,8);
if(!m.isMeshStandardMaterial)continue;
if(Q(4)&&!m.envMap&&(m.metalness>=.4||m.roughness<=.35)){m.envMap=sc.environment;m.envMapIntensity=sc.environmentIntensity*(m.envMapIntensity===1?1.7:m.envMapIntensity)}
if(Q(2)&&!m.normalMap&&!m.bumpMap&&!m.flatShading&&!m.transparent&&m.roughness>=.5&&m.emissive.getHex()===0){m.bumpMap=bump||(bump=mk());m.bumpScale=.6}
m.needsUpdate=true}})};
const grain=[];const grainTile=i=>{if(!grain[i]){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),d=x.createImageData(256,256);let n=101+i*977;for(let j=0;j<65536;j++){n=(n*16807)%2147483647;const v=n%256;d.data.set([v,v,v,255],j*4)}x.putImageData(d,0,0);grain[i]=c}return grain[i]};
const glide=u=>{u=cl(u);return Q(5)?u*u*u*(u*(u*6-15)+10):ease(u)};
const fall=k=>{if(!Q(6))return 1-ease(k);if(k<.7)return 1-(k/.7)**2;const x=(k-.7)/.3;return .1*4*x*(1-x)*(1-x)};
export const tl=await (await fetch('tl.json')).json();
export const S=tl.starts, D=tl.dur;
export const cl=u=>Math.min(1,Math.max(0,u)), ease=u=>{u=cl(u);return u*u*(3-2*u)}, back=u=>{u=cl(u);return u<=0?0:1+2.7*(u-1)**3+1.7*(u-1)**2};
export const V=(...a)=>new T.Vector3(...a);
export const cv=(w,h,fn,rx=1,ry=1)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;return t};
export const noise=(base,dots,n,rx=1,ry=1,sz=5)=>cv(512,512,g=>{g.fillStyle=base;g.fillRect(0,0,512,512);for(let i=0;i<n;i++){g.fillStyle=dots[(R()*dots.length)|0];g.globalAlpha=.15+R()*.5;const x=R()*512,y=R()*512,q=1+R()*sz;g.beginPath();g.ellipse(x,y,q,q*(.4+R()*.6),R()*3,0,7);g.fill()}},rx,ry);
export const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.8,...o});
export const add=(g,m,x=0,y=0,z=0,p=sc)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
export const box=(w,h,d,m,x,y,z,p,rad=.03)=>add(new RoundedBoxGeometry(w,h,d,2,Math.min(rad,w/2.1,h/2.1,d/2.1)),m.isMaterial?m:M(m),x,y,z,p);
export const cyl=(a,b,h,m,x,y,z,p,n=14)=>add(new T.CylinderGeometry(a,b,h,n),m.isMaterial?m:M(m),x,y,z,p);
export const ball=(q,m,x,y,z,p,n=18)=>add(new T.SphereGeometry(q,n,n),m.isMaterial?m:M(m),x,y,z,p);
export const group=(x=0,y=0,z=0,p=sc)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g};
export const rock=(q,m,x,y,z,p,rough=.35,det=2)=>{const g=new T.IcosahedronGeometry(q,det),a=g.attributes.position,v=new T.Vector3(),seed=R()*9;for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i);const k=1+rough*(Math.sin(v.x/q*3.1+seed)*Math.sin(v.y/q*4.3+seed*2)*Math.sin(v.z/q*3.7+seed*3)+.35*Math.sin(v.x/q*9+v.y/q*7+v.z/q*8));v.multiplyScalar(k);a.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return add(g,m,x,y,z,p)};
const gt=(stops)=>cv(128,128,g=>{const q=g.createRadialGradient(64,64,0,64,64,64);stops.forEach(a=>q.addColorStop(...a));g.fillStyle=q;g.fillRect(0,0,128,128)});
export const soft=(rgb,a=.6)=>gt([[0,`rgba(${rgb},${a})`],[.4,`rgba(${rgb},${a*.55})`],[1,`rgba(${rgb},0)`]]);
export const sprite=(map,x,y,z,w,h,add_=false,p=sc)=>{const o=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,blending:add_?T.AdditiveBlending:T.NormalBlending}));o.position.set(x,y,z);o.scale.set(w,h,1);p.add(o);return o};
export const sky=(top,mid,low)=>{const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new T.Color(top)},b:{value:new T.Color(mid)},c:{value:new T.Color(low)},t:{value:0}},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`uniform vec3 a,b,c;uniform float t;varying vec3 p;float h(vec2 q){return fract(sin(dot(q,vec2(12.9,78.2)))*43758.5);}float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 d=normalize(p);float y=d.y;vec3 col=y<.12?mix(c,b,smoothstep(-.02,.12,y)):mix(b,a,smoothstep(.12,.6,y));vec2 q=d.xz/(abs(y)+.18)*2.2+vec2(t*.03,0);float f=n(q)*.55+n(q*2.7)*.3+n(q*6.)*.15;col=mix(col,col*1.55+.015,smoothstep(.45,.75,f)*smoothstep(0.,.2,y)*.6);gl_FragColor=vec4(col,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});const o=new T.Mesh(new T.SphereGeometry(400,48,32),m);o.frustumCulled=false;sc.add(o);return o};
export const sun=(col,i,x,y,z,ext=14)=>{const l=new T.DirectionalLight(col,i);l.position.set(x,y,z);l.castShadow=true;l.shadow.mapSize.set(2048,2048);l.shadow.radius=4;Object.assign(l.shadow.camera,{left:-ext,right:ext,top:ext,bottom:-ext,far:90});l.shadow.normalBias=.03;sc.add(l);return l};
// build-up: parts of a group appear one after another and drop into place
export const events={pop:[],whoosh:[],boom:[]};const builds=[];
export const build=(g,t0,dur=.9,drop=.6,sound=true)=>{const parts=g.children.slice(),n=parts.length;parts.forEach((o,i)=>{o.userData.p=o.position.clone();o.userData.s=o.scale.clone()});builds.push({parts,t0,dur,drop,n});if(sound){const k=Math.min(n,6);for(let i=0;i<k;i++)events.pop.push(t0+dur*i/k)}return g};
export const ups=[],ovs=[],labels=[];
export const label=(a,b,pt,title,sub,y=360)=>{labels.push({a,b,pt,title,sub,y});events.pop.push(a)};
export let K=[];export const keys=(k)=>{K=k;for(let i=1;i<k.length;i++){const a=V(...k[i-1][1]),b=V(...k[i][1]);if(a.distanceTo(b)>1.2)events.whoosh.push(k[i-1][0])}};
const out=document.createElement('canvas');out.width=1080;out.height=1920;const g=out.getContext('2d');
const bl=document.createElement('canvas');bl.width=270;bl.height=480;const bg=bl.getContext('2d');
export const stroke=(txt,x,y,size,fill,al='center',lw=.15)=>{g.font=`900 ${size}px 'DejaVu Sans'`;g.textAlign=al;g.lineJoin='round';g.lineWidth=size*lw;g.strokeStyle='#14100c';g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=18;g.shadowOffsetY=6;g.strokeText(txt,x,y);g.shadowColor='transparent';g.shadowBlur=0;g.shadowOffsetY=0;g.fillStyle=fill;g.fillText(txt,x,y)};
export const project=(pt)=>{const v=V(...pt).project(cam);return[(v.x+1)*540,(1-v.y)*960,v.z]};
export const start=(cfg)=>{const A=cfg.accent;polish();if(Q(7)){cam.near=Math.max(cam.near,.2)}
const P=Q(9)?{c:1.05,b:.3,v:.32}:{c:1.08,b:.45,v:.45};
window.events=events;
window.frame=(t,o={})=>{
let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const[a,p,q,f]=K[i],[b,p2,q2,f2]=K[i+1];const u=glide((t-a)/(b-a));
cam.position.lerpVectors(V(...p),V(...p2),u);const tg=V(...q).lerp(V(...q2),u);
cam.position.x+=Math.sin(t*.9)*.07;cam.position.y+=Math.sin(t*1.3+1)*.045;cam.fov=(f||44)+((f2||44)-(f||44))*u;cam.updateProjectionMatrix();
if(cfg.shake){const k=cfg.shake(t);cam.position.x+=Math.sin(t*67)*k;cam.position.y+=Math.sin(t*83)*k}
cam.lookAt(tg);cam.updateMatrixWorld();
for(const B of builds){B.parts.forEach((o,n)=>{const d0=B.t0+B.dur*.65*n/Math.max(1,B.n-1),k=cl((t-d0)/(B.dur*.35));const e=o.userData;o.visible=k>0;o.scale.copy(e.s).multiplyScalar(Math.max(.001,back(k)));o.position.copy(e.p);o.position.y+=fall(k)*B.drop})}
for(const f of ups)f(t,o);
r.render(sc,cam);g.filter=`contrast(${P.c}) saturate(1.02)`;g.drawImage(r.domElement,0,0);g.filter='none';
bg.filter='brightness(.6) contrast(2.6) blur(5px)';bg.drawImage(r.domElement,0,0,270,480);g.globalCompositeOperation='screen';g.globalAlpha=P.b;g.drawImage(bl,0,0,1080,1920);g.globalAlpha=1;g.globalCompositeOperation='source-over';
const vg=g.createRadialGradient(540,900,500,540,960,1250);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,`rgba(0,0,0,${P.v})`);g.fillStyle=vg;g.fillRect(0,0,1080,1920);
if(Q(12)){g.globalCompositeOperation='overlay';g.globalAlpha=.045;g.fillStyle=g.createPattern(grainTile(Math.round(t*30)%4),'repeat');g.fillRect(0,0,1080,1920);g.globalAlpha=1;g.globalCompositeOperation='source-over'}
if(o.cover){const w=o.cover.split('|');w.forEach((x,n)=>{let sz=170;g.font=`900 ${sz}px 'DejaVu Sans'`;while(g.measureText(x).width>960){sz-=4;g.font=`900 ${sz}px 'DejaVu Sans'`}stroke(x,cfg.coverX||540,(cfg.coverY||1230)+n*185,sz,n==w.length-1?A:'#fff',cfg.coverAl||'center')});return out.toDataURL('image/jpeg',.93)}
for(const L of labels){const al=cl(Math.min((t-L.a)/.2,(L.b-t)/.2));if(!al)continue;const[x,y,z]=project(L.pt),dr=ease((t-L.a)/.35);if(z>1)continue;
g.globalAlpha=al;g.font="900 50px 'DejaVu Sans'";const tw=g.measureText(L.title).width;g.font="36px 'DejaVu Sans'";const w=Math.max(tw,g.measureText(L.sub).width)+80,bx=Math.max(70,Math.min(1010-w,x-w/2)),by=L.y;
g.strokeStyle='#fff';g.lineWidth=4;g.beginPath();const sx=bx+w/2,sy=by+140;g.moveTo(sx,sy);g.lineTo(sx+(x-sx)*dr,sy+(y-sy)*dr);g.stroke();if(dr>.95){g.fillStyle=A;g.beginPath();g.arc(x,y,13+3*Math.sin(t*7),0,7);g.fill();g.stroke()}
g.fillStyle='rgba(20,18,16,.84)';g.beginPath();g.roundRect(bx,by,w,140,18);g.fill();g.fillStyle=A;g.fillRect(bx,by+24,8,92);g.textAlign='left';g.fillStyle='#fff';g.font="900 50px 'DejaVu Sans'";g.fillText(L.title,bx+40,by+62);g.fillStyle='#e4dccd';g.font="36px 'DejaVu Sans'";g.fillText(L.sub,bx+40,by+114);g.globalAlpha=1}
for(const f of ovs)f(g,t);
const gr=tl.caps.find((x,n)=>t>=x[0][1]-.02&&t<Math.min(x[x.length-1][2]+.12,(tl.caps[n+1]||[[0,1e9]])[0][1]-.02));
if(gr){let fs=88;const tx=gr.map(w=>w[0]).join(' ');g.font=`900 ${fs}px 'DejaVu Sans'`;while(g.measureText(tx).width>930){fs-=4;g.font=`900 ${fs}px 'DejaVu Sans'`}let x=540-g.measureText(tx).width/2;const pop=1+.09*(1-ease((t-gr[0][1])/.14));g.save();g.translate(540,1420);g.scale(pop,pop);g.translate(-540,-1420);
for(const w of gr){g.font=`900 ${fs}px 'DejaVu Sans'`;const ww=g.measureText(w[0]+' ').width,on=t>=w[1]&&t<w[2];stroke(w[0],x,1420,fs,w[3]?A:(on?'#ffe9b0':'#fff'),'left',.17);x+=ww}g.restore()}
return out.toDataURL('image/jpeg',.92)};
window.done=1};
