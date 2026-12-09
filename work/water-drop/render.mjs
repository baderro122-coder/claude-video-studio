// usage: node render.mjs stills 0.8,6,11,13.5,16,20,24,27.5   |   node render.mjs video out.mp4 [fps]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { spawn } from 'node:child_process';
import fs from 'node:fs';
const dir = new URL('.', import.meta.url).pathname;
const [mode, arg, fpsArg] = process.argv.slice(2);
const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
page.on('pageerror', e => { console.error('PAGEERR', e.message); process.exit(1); });
await page.goto('file://' + dir + 'scenes/scene.html');
await page.evaluate(() => window.ready);
const grab = async t => Buffer.from((await page.evaluate(t => { render(t); return document.getElementById('c').toDataURL('image/jpeg', .93); }, t)).split(',')[1], 'base64');
if (mode === 'stills') {
  fs.mkdirSync(dir + 'stills', { recursive: true });
  for (const t of arg.split(',').map(Number)) fs.writeFileSync(`${dir}stills/t${t}.jpg`, await grab(t));
} else {
  const fps = +(fpsArg || 30), N = Math.round(28 * fps);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', arg], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = 0; i < N; i++) { const b = await grab(i / fps); if (!ff.stdin.write(b)) await new Promise(r => ff.stdin.once('drain', r)); if (i % 120 === 0) console.log('frame', i, '/', N); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
}
await browser.close();
