const {chromium}=require('playwright');const {spawn}=require('child_process');const path=require('path');
(async()=>{
 const mode=process.argv[2];const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1080,height:1920}});
 pg.on('console',m=>console.log('PAGE',m.text()));pg.on('pageerror',e=>console.log('ERR',e.message));
 await pg.goto('file://'+path.resolve('scenes/anim.html'));await pg.evaluate(()=>window.ready);
 if(mode==='stills'){const ts=process.argv[3].split(',').map(Number);for(const t of ts){await pg.evaluate(t=>render(t),t);await pg.screenshot({path:`frames/s_${t}.png`})}}
 else{const fps=30,N=30*fps;const ff=spawn('ffmpeg',['-y','-f','image2pipe','-framerate',''+fps,'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','scenes/video.mp4'],{stdio:['pipe','ignore','inherit']});
  for(let i=0;i<N;i++){await pg.evaluate(t=>render(t),i/fps);const buf=await pg.screenshot({type:'jpeg',quality:94});if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));if(i%150==0)console.log('frame',i)}
  ff.stdin.end();await new Promise(r=>ff.on('close',r))}
 await b.close()})();
