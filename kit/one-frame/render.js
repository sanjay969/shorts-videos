const {chromium}=require('/opt/npm-tools/node_modules/playwright');const http=require('http'),fs=require('fs'),cp=require('child_process');
http.createServer((q,s)=>{const f='.'+q.url;if(!fs.existsSync(f)){s.statusCode=404;return s.end()}s.setHeader('content-type',f.endsWith('.js')?'text/javascript':'text/html');s.end(fs.readFileSync(f))}).listen(8127,async()=>{
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log(e.message));
await p.goto('http://localhost:8127/scene.html');await p.waitForFunction('window.done',null,{timeout:200000});
const get=async t=>Buffer.from((await p.evaluate(t=>window.frame(t),t)).split(',')[1],'base64');
if(process.argv[2]==='test'){for(const t of[0.4,3.6,7,11,15]){const s=Date.now();fs.writeFileSync('a'+t+'.jpg',await get(t));console.log(t,Date.now()-s,'ms')}}
else{fs.mkdirSync('fr2',{recursive:true});for(let n=0;n<418;n++){const f='fr2/'+String(n).padStart(4,'0')+'.jpg';if(!fs.existsSync(f))fs.writeFileSync(f,await get(n/30));if(n%50==0)console.log(n)}}
await b.close();process.exit()});
