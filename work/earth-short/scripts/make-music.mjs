// موسيقى Ambient مولّدة بالكود: 120 BPM (نبضة = 0.5 ث = 15 إطاراً)، ذروة في المشهد 6، خفوت في المشهد 8
// + مؤثرات: Impact (الخطّاف والـ Flash cut)، Whoosh (Whip pan)، وقطرة (المشهد 4). الناتج public/music.wav
import fs from "node:fs";
const SR = 48000, DUR = 60, N = SR * DUR, FPS = 30;
const L = new Float32Array(N), R = new Float32Array(N);
const sec = (fr) => fr / FPS;
let seed = 12345; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

// منحنى الشدّة عبر الفيديو (بالثواني): يبدأ هادئاً، ذروة 33–41، يخفت 49–56
const intensity = (t) => {
  const pts = [[0, 0.35], [3, 0.45], [9, 0.55], [17, 0.65], [25, 0.75], [33, 0.92], [37, 1.0], [41, 0.9], [49, 0.6], [56, 0.18], [60, 0.12]];
  for (let i = 0; i < pts.length - 1; i++) if (t <= pts[i + 1][0]) { const [a, va] = pts[i], [b, vb] = pts[i + 1]; return va + (vb - va) * smooth(a, b, t); }
  return 0.12;
};

// تتابع: Dm – Bb – F – C (كل وتر 4 ث = 8 نبضات)
const CHORDS = [[50, 57, 62, 65, 69], [46, 53, 58, 62, 65], [41, 53, 57, 60, 65], [48, 55, 60, 64, 67]];
// باد: أمواج منشارية مضاعفة الإزاحة عبر مرشح تمرير منخفض بسيط
for (let ch = 0; ch < 2; ch++) {
  const out = ch ? R : L; let lp = 0;
  const phases = new Float64Array(20);
  for (let i = 0; i < N; i++) {
    const t = i / SR;
    const ci = Math.floor(t / 4) % 4, nextCi = (ci + 1) % 4, x = (t % 4) / 4;
    const xf = smooth(0.85, 1.0, x);
    let s = 0;
    for (let v = 0; v < 5; v++) {
      const m = CHORDS[ci][v] * (1 - xf) + CHORDS[nextCi][v] * xf;
      for (let d = 0; d < 2; d++) {
        const k = v * 4 + d * 2 + ch;
        const fr = mtof(m) * (1 + (d ? 0.004 : -0.004) * (ch ? 1 : -1));
        phases[k] = (phases[k] + fr / SR) % 1;
        s += (2 * phases[k] - 1) * 0.06;
      }
    }
    const I = intensity(t);
    const cutoff = 0.02 + 0.06 * I + 0.015 * Math.sin(t * 0.7);
    lp += cutoff * (s - lp);
    out[i] += lp * (0.55 + 0.5 * I);
  }
}
// بيس ناعم على الجذر
for (let i = 0; i < N; i++) {
  const t = i / SR; const ci = Math.floor(t / 4) % 4;
  const f0 = mtof(CHORDS[ci][0] - 12);
  const b = Math.sin(2 * Math.PI * f0 * t) * 0.16 * smooth(2.5, 6, t) * intensity(t);
  L[i] += b; R[i] += b;
}
// طبلة نبض (Kick) على كل نبضة 0.5 ث من الثانية 3 حتى 49، ثم تخفت
const addKick = (t0, g) => {
  const n = Math.floor(0.45 * SR), i0 = Math.floor(t0 * SR); let ph = 0;
  for (let j = 0; j < n && i0 + j < N; j++) {
    const tt = j / SR; const fr = 45 + 110 * Math.exp(-tt * 28); ph += fr / SR;
    const v = Math.sin(2 * Math.PI * ph) * Math.exp(-tt * 7) * g;
    L[i0 + j] += v; R[i0 + j] += v;
  }
};
for (let b = 6; b < 120; b++) {
  const t = b * 0.5; const I = intensity(t);
  const g = 0.42 * I * (1 - smooth(48, 54, t)) * smooth(2.5, 4, t);
  if (g > 0.01) addKick(t, g);
}
// هاي-هات على الأنصاف (من المشهد 4 حتى 7)
for (let b = 34; b < 98; b++) {
  const t = b * 0.5 + 0.25; const g = 0.05 * intensity(t) * smooth(17, 19, t) * (1 - smooth(46, 49, t));
  const i0 = Math.floor(t * SR); let hp = 0, prev = 0;
  for (let j = 0; j < SR * 0.08; j++) { const w = rnd() * 2 - 1; hp = 0.9 * (hp + w - prev); prev = w; const v = hp * Math.exp(-j / SR * 60) * g; L[i0 + j] += v * 0.8; R[i0 + j] += v; }
}
// أربيجيو بلّوري (المشاهد 5–7) بأثمان النبضة
for (let s = 0; s < 240; s++) {
  const t = s * 0.25; if (t < 25 || t > 49) continue;
  const ci = Math.floor(t / 4) % 4; const notes = CHORDS[ci]; const m = notes[[1, 2, 3, 4, 3, 2][s % 6]] + 12;
  const g = 0.07 * intensity(t) * smooth(25, 27, t) * (1 - smooth(46, 49, t));
  const fr = mtof(m), i0 = Math.floor(t * SR), pan = (s % 2) ? 0.7 : 1;
  for (let j = 0; j < SR * 0.6 && i0 + j < N; j++) {
    const tt = j / SR; const v = (Math.sin(2 * Math.PI * fr * tt) + 0.3 * Math.sin(4 * Math.PI * fr * tt)) * Math.exp(-tt * 5) * g;
    L[i0 + j] += v * pan; R[i0 + j] += v * (1.7 - pan);
  }
}
// مؤثرات
const impact = (fr, g) => { // ضربة منخفضة + ضجيج مُرشّح
  const i0 = Math.floor(sec(fr) * SR); let ph = 0, lp = 0;
  for (let j = 0; j < SR * 1.6 && i0 + j < N; j++) {
    const tt = j / SR; const f0 = 32 + 70 * Math.exp(-tt * 9); ph += f0 / SR;
    lp += 0.05 * ((rnd() * 2 - 1) - lp);
    const v = (Math.sin(2 * Math.PI * ph) * Math.exp(-tt * 2.6) + lp * 1.6 * Math.exp(-tt * 6)) * g;
    L[i0 + j] += v; R[i0 + j] += v;
  }
};
const whoosh = (fr, g, len = 0.55) => { // ضجيج يمر عبر مرشح متحرك، متمركز على الحد
  const c = sec(fr) * SR, n = len * SR, i0 = Math.floor(c - n / 2); let lp = 0, lp2 = 0;
  for (let j = 0; j < n; j++) {
    const x = j / n; const env = Math.pow(Math.sin(Math.PI * x), 2);
    const cut = 0.02 + 0.25 * Math.sin(Math.PI * x);
    lp += cut * ((rnd() * 2 - 1) - lp); lp2 += cut * (lp - lp2);
    const v = (lp - lp2 * 0.5) * env * g; const pan = x;
    if (i0 + j >= 0 && i0 + j < N) { L[i0 + j] += v * (1.2 - pan); R[i0 + j] += v * (0.2 + pan); }
  }
};
const drop = (fr, g) => { // «بلوب» قطرة: نغمة تصعد بسرعة
  const i0 = Math.floor(sec(fr) * SR); let ph = 0;
  for (let j = 0; j < SR * 0.35; j++) { const tt = j / SR; const f0 = 500 + 1400 * (1 - Math.exp(-tt * 30)); ph += f0 / SR; const v = Math.sin(2 * Math.PI * ph) * Math.exp(-tt * 14) * g; L[i0 + j] += v; R[i0 + j] += v; }
};
impact(15, 0.75); impact(1230, 0.85);
whoosh(270, 0.9); whoosh(90, 0.35, 0.8); whoosh(990, 0.4, 0.8);
drop(585, 0.35);
// تلاشٍ: دخول خلال أول 10 إطارات وخروج خلال آخر ثانيتين
for (let i = 0; i < N; i++) { const t = i / SR; const fi = Math.min(1, t / sec(10)); const fo = 1 - smooth(57.5, 60, t); L[i] *= fi * fo; R[i] *= fi * fo; }
// تطبيع الذروة إلى -1.5 dBFS
let peak = 0; for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
const target = Math.pow(10, -1.5 / 20), k = target / peak;
const buf = Buffer.alloc(44 + N * 4);
buf.write("RIFF", 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write("WAVE", 8); buf.write("fmt ", 12);
buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24);
buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write("data", 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) { buf.writeInt16LE(Math.round(L[i] * k * 32767), 44 + i * 4); buf.writeInt16LE(Math.round(R[i] * k * 32767), 46 + i * 4); }
fs.writeFileSync(new URL("../public/music.wav", import.meta.url), buf);
console.log("peak before norm", peak.toFixed(3), "gain", k.toFixed(3));
