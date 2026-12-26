// صورة معاينة الرابط (١٢٠٠×٦٣٠) وأيقونة الشاشة الرئيسية (١٨٠×١٨٠) من الغلاف نفسه. الاستخدام: node share.mjs <الصفحة المبنية> <مجلد الخرج>
import fs from 'fs';import path from 'path';import{createRequire}from'module';import{execFileSync as run}from'child_process';
const{chromium}=createRequire('/opt/node22/lib/node_modules/')('playwright'),[,,html,out]=process.argv,b=await chromium.launch(),png=path.join(out,'share.tmp.png');
let p=await b.newPage({viewport:{width:1200,height:700},deviceScaleFactor:2,colorScheme:'light'});
await p.goto('file://'+path.resolve(html));await p.waitForTimeout(900);
// ارتفاع الغلاف ٥٦٨ وسط الصورة، فيبقى كاملًا لو قُصّت مربعة
const nav=await p.evaluate(()=>document.getElementById('nav').offsetHeight);await p.setViewportSize({width:1200,height:568+30+nav});await p.waitForTimeout(700);
await p.addStyleTag({content:'#nav,#wait{visibility:hidden!important}#nav *{visibility:hidden!important}#book{margin-top:16px}'});
await p.evaluate(()=>{const c=document.getElementById('desk'),s=c.width/innerWidth,x=c.getContext('2d'),v=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim(),W=1200,H=630;x.setTransform(s,0,0,s,0,0);x.clearRect(0,0,W,innerHeight);
 const g=x.createRadialGradient(W/2,H*.46,60,W/2,H*.46,680);g.addColorStop(0,v('--desk1'));g.addColorStop(1,v('--desk2'));x.fillStyle=g;x.fillRect(0,0,W,innerHeight);
 const o=new Path2D(document.getElementById('os').getAttribute('d')),k=150/141;x.fillStyle=v('--motif');for(let X=W/2-2.5*359*k;X<W+359*k;X+=359*k){x.save();x.transform(0,k/4,k/4,0,X-391*k,H/2-75);x.fill(o);x.restore()}});
await p.waitForTimeout(200);await p.screenshot({path:png,clip:{x:0,y:0,width:1200,height:630}});
run('ffmpeg',['-y','-loglevel','error','-i',png,'-vf','scale=1200:630:flags=lanczos','-q:v','3','-pix_fmt','yuvj444p',path.join(out,'share.jpg')]);fs.unlinkSync(png);
p=await b.newPage({viewport:{width:180,height:180},deviceScaleFactor:1});
await p.setContent(`<body style="margin:0;background:url(data:image/webp;base64,${fs.readFileSync('cloth.webp').toString('base64')}) 0 0/76px,radial-gradient(circle at 40% 25%,#3d7d62,#2f6b52 60%,#285e47)"><svg width="180" height="180" style="display:block"><path id="n" d="${fs.readFileSync('surah-name.txt','utf8').trim()}" fill="#f3faf1"/></svg>`);
await p.evaluate(()=>{const n=document.getElementById('n'),q=n.getBBox(),k=146/q.width;n.setAttribute('transform',`translate(${90-(q.x+q.width/2)*k} ${90-(q.y+q.height/2)*k}) scale(${k})`)});
await p.screenshot({path:path.join(out,'icon.png')});await b.close();for(const f of['share.jpg','icon.png'])console.log(f,(fs.statSync(path.join(out,f)).size/1024).toFixed(0)+'KB');
