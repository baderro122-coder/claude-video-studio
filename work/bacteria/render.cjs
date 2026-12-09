const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const mode=process.argv[2]||'stills';
(async()=>{
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file://'+process.cwd()+'/scenes/film.html');await p.evaluate(()=>window.ready);
const shot=async T=>{await p.evaluate(T=>render(T),T);return p.screenshot({type:'jpeg',quality:93});};
if(mode==='stills'){
  const ts=(process.argv[3]||'3,9,14.5,19,20.5,21.4,26,29').split(',').map(Number);
  fs.mkdirSync('stills2',{recursive:true});
  for(const t of ts)fs.writeFileSync(`stills2/t${t}.jpg`,await shot(t));
}else{
  const ff=spawn('ffmpeg',['-y','-f','image2pipe','-framerate','30','-i','-','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','video.mp4'],{stdio:['pipe','ignore','inherit']});
  const N=Math.round(30.5*30);const t0=Date.now();
  for(let i=0;i<N;i++){const buf=await shot(i/30);if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));if(i%150==0)console.log(i,((Date.now()-t0)/1000).toFixed(0)+'s');}
  ff.stdin.end();await new Promise(r=>ff.on('close',r));
}
await b.close();
})();
