const { chromium } = require('playwright');const { spawn } = require('child_process');const fs = require('fs');
(async()=>{
const mode=process.argv[2]||'stills';const DUR=33;
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
p.on('pageerror',e=>console.log('PAGEERR',e.message));
await p.goto('file://'+process.cwd()+'/scenes/film.html');await p.evaluate(()=>window.ready);
const shot=async T=>{await p.evaluate(T=>render(T),T);return p.screenshot({type:'jpeg',quality:93});};
if(mode==='stills'){const dir=process.argv[4]||'stills';fs.mkdirSync(dir,{recursive:true});
  for(const t of process.argv[3].split(',').map(Number)){const t0=Date.now();fs.writeFileSync(`${dir}/t${String(t).padStart(5,'0')}.jpg`,await shot(t));console.log(t,Date.now()-t0,'ms')}}
else{const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','30','-i','-','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','video.mp4'],{stdio:['pipe','ignore','inherit']});
  const N=DUR*30,t0=Date.now();for(let i=0;i<N;i++){const buf=await shot(i/30);if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));if(i%150==0)console.log(i,((Date.now()-t0)/1000|0)+'s')}
  ff.stdin.end();await new Promise(r=>ff.on('close',r));}
await b.close();})();
