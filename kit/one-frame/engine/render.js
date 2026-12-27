const {chromium}=require('/opt/npm-tools/node_modules/playwright');const http=require('http'),fs=require('fs'),path=require('path');
const mode=process.argv[2]||'all';
const srv=http.createServer((q,s)=>{const f='.'+q.url.split('?')[0];if(!fs.existsSync(f)){s.statusCode=404;return s.end()}s.setHeader('content-type',f.endsWith('.js')?'text/javascript':f.endsWith('.json')?'application/json':'text/html');s.end(fs.readFileSync(f))}).listen(0,async()=>{
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log(m.text())});
await p.goto('http://localhost:'+srv.address().port+'/scene.html?off='+(process.env.QOFF||''));await p.waitForFunction('window.done',null,{timeout:200000});
const tl=JSON.parse(fs.readFileSync('tl.json'));
fs.writeFileSync('events.json',JSON.stringify(await p.evaluate(()=>window.events)));
const get=async(t,o)=>Buffer.from((await p.evaluate(([t,o])=>window.frame(t,o),[t,o||{}])).split(',')[1],'base64');
if(mode==='test'){fs.mkdirSync('t',{recursive:true});for(const t of process.argv.slice(3).map(Number)){const s=Date.now();fs.writeFileSync('t/'+t.toFixed(2)+'.jpg',await get(t));console.log(t,Date.now()-s,'ms')}}
else if(mode==='ab'){ // same moments with all switches off and with the current switches: proof the subject did not change
fs.mkdirSync('ab',{recursive:true});const ts=process.argv.slice(3).map(Number);for(const [n,q] of [['on',process.env.QOFF||''],['off','all']]){await p.goto('http://localhost:'+srv.address().port+'/scene.html?off='+q);await p.waitForFunction('window.done',null,{timeout:200000});for(const t of ts)fs.writeFileSync('ab/'+t.toFixed(2)+'_'+n+'.jpg',await get(t))}console.log('ab/ done')}
else if(mode==='cover'){fs.writeFileSync('cover.jpg',await get(+process.argv[3],{cover:process.argv[4]}))}
else{fs.mkdirSync('fr',{recursive:true});const N=Math.round(tl.total*30),T0=Date.now();let made=0;const step=mode==='all'?1:+mode;const off=+(process.argv[3]||0);for(let n=off;n<N;n+=step){const f='fr/'+String(n).padStart(4,'0')+'.jpg';if(!fs.existsSync(f)){fs.writeFileSync(f,await get(n/30));made++}if(n%100<step)console.log(n,'/',N)}if(made)fs.writeFileSync('perf.json',JSON.stringify({frames:made,ms_per_frame:Math.round((Date.now()-T0)/made)}));console.log('DONE')}
await b.close();process.exit()});
