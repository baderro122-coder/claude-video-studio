import React from "react";
import {
  AbsoluteFill,
  Audio,
  Composition,
  Easing,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { loadFont } from "@remotion/fonts";

const fontFamily = "Cairo";
loadFont({ family: fontFamily, url: staticFile("fonts/cairo-arabic-400-normal.woff2"), weight: "400" });
loadFont({ family: fontFamily, url: staticFile("fonts/cairo-arabic-800-normal.woff2"), weight: "800" });

/* ───────── ثوابت المشهد (تُقرّر قبل الرسم) ─────────
   الأفق: y = 1040   |   الشمس: يسار (250, 470)
   بعيد: سلسلة فاتحة زرقاء — وسط: جبلان بثلج والنهر ينبع من الوادي بينهما — قريب: عشب وأشجار كبيرة */
const W = 1080;
const H = 1920;
const HORIZON = 1040;
const SUN = { x: 250, y: 470, r: 60 };
const FPS = 30;
const DURATION = 750; // 25 ث

const EASE = Easing.bezier(0.22, 1, 0.36, 1);
const INOUT = Easing.inOut(Easing.cubic);
const seg = (f: number, a: number, b: number, e = EASE) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ───────── النهر: يضيق ويتعرّج بقصر بعيدًا، ويتسع قريبًا ───────── */
const RIVER_TOP = 1078;
const riverW = (y: number) => 4 + 0.4 * (y - 1070);
const riverC = (y: number) => {
  const t = Math.min(1, Math.max(0, (y - 1070) / 850));
  const ph = 2.9 * Math.PI * Math.sqrt(t);
  const amp = 8 + 230 * t;
  return 562 + 40 * t + amp * (Math.sin(ph) + 0.25 * Math.sin(1.7 * ph + 1));
};
const riverPath = (() => {
  const L: string[] = [];
  const R: string[] = [];
  for (let y = RIVER_TOP; y <= H + 20; y += 6) {
    const c = riverC(y);
    const w = riverW(y) / 2;
    L.push(`${(c - w).toFixed(1)},${y}`);
    R.unshift(`${(c + w).toFixed(1)},${y}`);
  }
  return { fill: `M${L.join(" L")} L${R.join(" L")} Z`, left: `M${L.join(" L")}`, right: `M${R.slice().reverse().join(" L")}` };
})();

/* ───────── الأشجار: الحجم من البعد عن الأفق، لا شيء فوق الماء ───────── */
const TREE_SPOTS: [number, number][] = [
  [412, 1178], [392, 1214], [350, 1250], [722, 1196], [688, 1292], [252, 1318], [305, 1340], [470, 1160],
  [200, 1470], [318, 1420], [856, 1462], [826, 1524], [1040, 1556], [120, 1395], [940, 1360],
  [238, 1720], [372, 1648], [52, 1805], [948, 1890], [1020, 1832], [150, 1600],
];
const TREES = TREE_SPOTS.map(([x, by], i) => ({ x, by, h: 0.33 * (by - HORIZON), i }))
  .filter((t) => Math.abs(t.x - riverC(t.by)) > riverW(t.by) / 2 + t.h * 0.3 + 18)
  .sort((a, b) => a.by - b.by);

const treeTiers = (x: number, by: number, h: number) => {
  const trunk = h * 0.12;
  const top = by - h;
  const tiers = [0, 1, 2].map((k) => {
    const ty = top + k * h * 0.26;
    const bot = top + h * (0.42 + k * 0.22);
    const hw = h * (0.16 + k * 0.06);
    return { ty, bot, hw };
  });
  return { trunk, tiers, top, x, by };
};

/* ───────── الغيوم: كل غيمة مختلفة، قاعدة مسطحة، معتمة ───────── */
type Cloud = { id: string; x: number; base: number; w: number; lumps: { cx: number; cy: number; r: number }[]; speed: number; flat: number };
const makeCloud = (id: string, seed: number, x: number, base: number, w: number, speed: number, flat: number): Cloud => {
  const r = rng(seed);
  const n = 7 + Math.floor(r() * 5);
  const lumps = [];
  for (let i = 0; i < n; i++) {
    const u = (i + 0.3 + r() * 0.4) / n;
    const mid = 1 - Math.abs(u - 0.45) * 1.6;
    const rad = w * (0.07 + 0.16 * Math.max(0.15, mid) * (0.7 + r() * 0.6));
    lumps.push({ cx: x + u * w, cy: base - rad * (0.55 + r() * 0.35) * flat - mid * w * 0.06 * flat, r: rad });
  }
  return { id, x, base, w, lumps, speed, flat };
};
const CLOUDS: Cloud[] = [
  makeCloud("c1", 11, 480, 400, 500, 0.35, 1),
  makeCloud("c2", 23, 100, 640, 330, 0.25, 0.85),
  makeCloud("c3", 37, 40, 905, 170, 0.12, 0.55),
  makeCloud("c4", 51, 820, 880, 190, 0.1, 0.5),
  makeCloud("c5", 67, 560, 940, 120, 0.08, 0.45),
];

/* ───────── عناصر الرسم الخطي (pathLength=1) ───────── */
const LM = { peak: [330, 690], l: [40, 1052], r: [562, 1078] };
const RMt = { peak: [800, 620], l: [562, 1078], r: [1120, 1020] };
const groundTop = "M0,1050 L300,1036 L562,1078 L820,1030 L1080,1046";
const farRange = "M0,1000 L90,885 L210,872 L300,930 L475,872 L565,945 L640,885 L760,930 L900,870 L1080,890 L1080,1046 L0,1050 Z";

const Draw: React.FC<{ d: string; p: number; w?: number }> = ({ d, p, w = 4 }) =>
  p <= 0 ? null : (
    <path d={d} pathLength={1} fill="none" stroke="#262a35" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round"
      strokeDasharray="1 1" strokeDashoffset={1 - p} />
  );

const treeOutline = (t: { x: number; by: number; h: number }) => {
  const { tiers, trunk, x, by } = treeTiers(t.x, t.by, t.h);
  let d = "";
  tiers.forEach(({ ty, bot, hw }) => {
    d += `M${x - hw},${bot} L${x},${ty} L${x + hw},${bot} Z `;
  });
  d += `M${x},${by - trunk} L${x},${by}`;
  return d;
};

/* ───────── المشهد الطبيعي ───────── */
const Landscape: React.FC<{ f: number }> = ({ f }) => {
  const color = seg(f, 120, 215, INOUT); // انسياب اللون من الأعلى
  const ink = interpolate(f, [170, 240], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const sunUp = seg(f, 150, 260);
  const life = seg(f, 240, 300, INOUT); // دخول الحياة: تمايل، لمعان
  const cloudIn = seg(f, 175, 250);
  const ringMorph = seg(f, 395, 440);
  const revealY = lerp(-300, H + 300, color);

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3f78bf" />
          <stop offset="0.55" stopColor="#7eaedb" />
          <stop offset="1" stopColor="#c7dcef" />
        </linearGradient>
        <radialGradient id="sunGlow" cx={SUN.x} cy={SUN.y} r={520} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff4d6" stopOpacity="0.95" />
          <stop offset="0.25" stopColor="#ffe7b0" stopOpacity="0.45" />
          <stop offset="1" stopColor="#ffe7b0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="grass" x1="0" y1={HORIZON} x2="0" y2={H} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#94b388" />
          <stop offset="0.35" stopColor="#5f9a5d" />
          <stop offset="1" stopColor="#2c6239" />
        </linearGradient>
        <linearGradient id="water" x1="0" y1={RIVER_TOP} x2="0" y2={H} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#d8e8f5" />
          <stop offset="0.4" stopColor="#9cc4e6" />
          <stop offset="1" stopColor="#4f8fc8" />
        </linearGradient>
        <linearGradient id="far" x1="0" y1="870" x2="0" y2="1050" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#b9c8d9" />
          <stop offset="1" stopColor="#c9d7e5" />
        </linearGradient>
        {CLOUDS.map((c) => (
          <React.Fragment key={c.id}>
            <linearGradient id={`g${c.id}`} gradientUnits="userSpaceOnUse" x1={c.x} y1={c.base - c.w * 0.45} x2={c.x + c.w * 0.45} y2={c.base}>
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="0.55" stopColor="#eef2f8" />
              <stop offset="1" stopColor="#bcc7d8" />
            </linearGradient>
            <clipPath id={`k${c.id}`}>
              <rect x={c.x - 200} y={0} width={c.w + 400} height={c.base} />
            </clipPath>
          </React.Fragment>
        ))}
        <linearGradient id="fadeEdge" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" />
          <stop offset="1" stopColor="#000" />
        </linearGradient>
        <mask id="reveal" maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
          <rect x={0} y={-10} width={W} height={Math.max(0, revealY + 10)} fill="#fff" />
          <rect x={0} y={revealY} width={W} height={300} fill="url(#fadeEdge)" />
        </mask>
      </defs>

      {/* الورقة */}
      <rect width={W} height={H} fill="#f5f1e8" />

      {/* طبقة اللون */}
      <g mask="url(#reveal)">
        <rect width={W} height={HORIZON + 20} fill="url(#sky)" />
        <circle cx={SUN.x} cy={SUN.y} r={520} fill="url(#sunGlow)" opacity={0.35 + 0.65 * sunUp} />
        <circle cx={SUN.x} cy={SUN.y} r={SUN.r} fill="#fff8e1" opacity={1 - ringMorph * 0.85} />

        {/* غيوم: البعيدة أبطأ وأصغر وأكثر تسطحًا */}
        {CLOUDS.map((c) => {
          const dx = (f - 175) * c.speed + (1 - cloudIn) * -40 * c.speed * 4;
          return (
            <g key={c.id} transform={`translate(${dx},0)`} opacity={cloudIn}>
              <g clipPath={`url(#k${c.id})`} fill={`url(#g${c.id})`}>
                {c.lumps.map((l, i) => (
                  <circle key={i} cx={l.cx} cy={l.cy} r={l.r} />
                ))}
                <rect x={c.lumps[0].cx} y={c.base - c.w * 0.06} width={c.lumps[c.lumps.length - 1].cx - c.lumps[0].cx} height={c.w * 0.06} />
              </g>
            </g>
          );
        })}

        <path d={farRange} fill="url(#far)" />

        {/* الجبل الأيسر: الوجه المضاء نحو الشمس (يسار) */}
        <polygon points={`${LM.peak} ${LM.l} 300,1060`} fill="#8a9fba" />
        <polygon points={`${LM.peak} 300,1060 ${LM.r}`} fill="#56698a" />
        <polygon points="330,690 255,800 290,838 318,818 340,852 372,830 398,800" fill="#fbfcfe" />
        <polygon points="330,690 318,818 340,852 372,830 398,800" fill="#c9d4e2" />

        {/* الجبل الأيمن */}
        <polygon points={`${RMt.peak} ${RMt.l} 800,1060`} fill="#93a7be" />
        <polygon points={`${RMt.peak} 800,1060 ${RMt.r}`} fill="#5c6f8c" />
        <polygon points="800,620 734,745 766,786 792,766 812,800 846,770 884,728" fill="#fbfcfe" />
        <polygon points="800,620 800,775 812,800 846,770 884,728" fill="#c9d4e2" />

        <path d={`${groundTop} L1080,${H} L0,${H} Z`} fill="url(#grass)" />

        {/* النهر: ينبع من الوادي، يعكس السماء، بلا حدود */}
        <path d={riverPath.fill} fill="url(#water)" />
        {Array.from({ length: 16 }).map((_, i) => {
          const r = rng(300 + i);
          const base = RIVER_TOP + 40 + r() * 800;
          const y = base + ((f * (0.4 + 0.012 * (base - 1040))) % 80);
          const w = riverW(y) * (0.08 + r() * 0.1);
          const c = riverC(y) + (r() - 0.5) * riverW(y) * 0.5;
          return <rect key={i} x={c - w / 2} y={y} width={w} height={Math.max(1.5, w * 0.08)} rx={2} fill="#f2f8ff" opacity={0.75 * life * (0.5 + 0.5 * Math.sin(f * 0.15 + i))} />;
        })}

        {/* الأشجار: قاعدة على الأرض، ظل في الجهة البعيدة عن الشمس */}
        {TREES.map((t) => {
          const { tiers, trunk, x, by } = treeTiers(t.x, t.by, t.h);
          const sway = life * (0.6 + 1.4 * (t.h / 280)) * Math.sin(f * 0.06 + t.i * 1.3);
          return (
            <g key={t.i}>
              <ellipse cx={x + t.h * 0.22} cy={by} rx={t.h * 0.3} ry={t.h * 0.045} fill="#1f4a2b" opacity={0.45} />
              <g transform={`rotate(${sway} ${x} ${by})`}>
                <rect x={x - t.h * 0.025} y={by - trunk - 2} width={t.h * 0.05} height={trunk + 2} fill="#5a3a2a" />
                {tiers.map(({ ty, bot, hw }, k) => (
                  <g key={k}>
                    <polygon points={`${x - hw},${bot} ${x},${ty} ${x},${bot}`} fill="#3f7f4c" />
                    <polygon points={`${x},${ty} ${x + hw},${bot} ${x},${bot}`} fill="#275634" />
                  </g>
                ))}
              </g>
            </g>
          );
        })}

        {/* سرب طيور: قوس، رفرفة بضربة سفلية أسرع */}
        {[0, 1, 2, 3].map((k) => {
          const u = (f - 262 - k * 7) / 230;
          if (u < 0 || u > 1) return null;
          const x = lerp(-80, 1180, u) - k * 46;
          const y = 300 - 150 * Math.sin(Math.PI * u) + k * 26 + 12 * Math.sin(u * 9 + k);
          const ph = f * 0.42 + k * 1.7;
          const s = Math.sin(ph);
          const flap = s > 0 ? Math.pow(s, 0.6) : -Math.pow(-s, 1.6) * 0.7; // صعود بطيء، ضربة أسرع
          const span = 26 - k * 3;
          const tip = -flap * span * 0.8;
          return (
            <path key={k} d={`M${x - span},${y + tip} Q${x - span * 0.45},${y - 6 + tip * 0.35} ${x},${y} Q${x + span * 0.45},${y - 6 + tip * 0.35} ${x + span},${y + tip}`}
              fill="none" stroke="#2a3140" strokeWidth={4.5} strokeLinecap="round" />
          );
        })}
      </g>

      {/* طبقة الحبر: تُرسم خطًا خطًا */}
      <g opacity={ink}>
        <Draw d={groundTop} p={seg(f, 18, 60)} />
        <Draw d={`M${LM.l} L${LM.peak} L${LM.r}`} p={seg(f, 38, 82)} w={5} />
        <Draw d={`M${RMt.l} L${RMt.peak} L${RMt.r}`} p={seg(f, 50, 94)} w={5} />
        <Draw d="M255,800 L290,838 L318,818 L340,852 L372,830 L398,800" p={seg(f, 78, 100)} w={3} />
        <Draw d="M734,745 L766,786 L792,766 L812,800 L846,770 L884,728" p={seg(f, 84, 106)} w={3} />
        <Draw d={riverPath.left} p={seg(f, 86, 124)} w={3.5} />
        <Draw d={riverPath.right} p={seg(f, 90, 128)} w={3.5} />
        <Draw d={`M${SUN.x - SUN.r},${SUN.y} A${SUN.r},${SUN.r} 0 1 1 ${SUN.x + SUN.r},${SUN.y} A${SUN.r},${SUN.r} 0 1 1 ${SUN.x - SUN.r},${SUN.y}`} p={seg(f, 60, 96)} w={3.5} />
        {TREES.map((t, j) => (
          <Draw key={t.i} d={treeOutline(t)} p={seg(f, 96 + j * 2.2, 120 + j * 2.2)} w={Math.max(2, t.h / 70)} />
        ))}
      </g>
    </svg>
  );
};

/* ───────── عنوان المرحلة (يدخل من الضبابية) ───────── */
const STAGES = [
  { n: "١", t: "الرسم خطًا خطًا", a: 24, b: 124 },
  { n: "٢", t: "اللون والضوء", a: 132, b: 250 },
  { n: "٣", t: "التحريك", a: 258, b: 380 },
  { n: "٤", t: "موشن جرافيك", a: 408, b: 512 },
  { n: "٥", t: "المونتاج", a: 548, b: 628 },
];
const StageLabel: React.FC<{ f: number }> = ({ f }) => (
  <>
    {STAGES.map((s) => {
      const i = seg(f, s.a, s.a + 20);
      const o = 1 - seg(f, s.b - 14, s.b, Easing.in(Easing.cubic));
      const v = Math.min(i, o);
      if (v <= 0) return null;
      return (
        <div key={s.n} dir="rtl" lang="ar"
          style={{ position: "absolute", top: 120, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: v,
            filter: `blur(${(1 - v) * 18}px)`, transform: `translateY(${(1 - i) * 24}px)` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 22, background: "rgba(12,16,30,0.55)", padding: "14px 40px 14px 22px", borderRadius: 60 }}>
            <span style={{ width: 70, height: 70, borderRadius: 35, background: "#ffcf6b", color: "#1a1d2a", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 44, fontWeight: 800 }}>{s.n}</span>
            <span style={{ color: "#fff", fontSize: 60, fontWeight: 800 }}>{s.t}</span>
          </div>
        </div>
      );
    })}
  </>
);

/* ───────── الموشن جرافيك: الشمس تصير حلقة ───────── */
const MotionGraphics: React.FC<{ f: number }> = ({ f }) => {
  const appear = seg(f, 392, 425);
  const out = 1 - seg(f, 505, 530, INOUT);
  const v = appear * out;
  if (v <= 0) return null;
  const C = { x: 540, y: 860 };
  const R = 236;
  const prog = seg(f, 415, 490, INOUT);
  const num = Math.round(prog * 100).toLocaleString("ar-EG");
  const bars = [0.45, 0.7, 0.55, 0.9, 0.75];
  return (
    <AbsoluteFill style={{ opacity: v }}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <circle cx={C.x} cy={C.y} r={R} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth={20} />
        <circle cx={C.x} cy={C.y} r={R} fill="none" stroke="#ffcf6b" strokeWidth={20} strokeLinecap="round" pathLength={1}
          strokeDasharray="1 1" strokeDashoffset={1 - prog} transform={`rotate(-90 ${C.x} ${C.y})`} />
        {[0, 1, 2].map((k) => {
          const a = f * 0.045 + (k * Math.PI * 2) / 3;
          const rr = R + 52 + 10 * Math.sin(f * 0.08 + k);
          return <circle key={k} cx={C.x + rr * Math.cos(a)} cy={C.y + rr * Math.sin(a)} r={10 - k * 2} fill="#ffe3a3" opacity={0.85} />;
        })}
        {bars.map((h, k) => {
          const g = seg(f, 430 + k * 6, 470 + k * 6);
          const bh = 260 * h * g;
          const x = 250 + k * 125;
          return <rect key={k} x={x} y={1560 - bh} width={80} height={bh} rx={14} fill={k === 3 ? "#ffcf6b" : "rgba(255,255,255,0.85)"} />;
        })}
        <rect x={220} y={1566} width={640} height={5} rx={2} fill="rgba(255,255,255,0.4)" />
      </svg>
      <div dir="rtl" lang="ar" style={{ position: "absolute", left: 0, right: 0, top: C.y - 120, textAlign: "center", color: "#fff", fontWeight: 800, fontSize: 150, lineHeight: "200px", fontFamily }}>
        {num}
        <span style={{ fontSize: 70, color: "#ffcf6b" }}>٪</span>
      </div>
    </AbsoluteFill>
  );
};

/* ───────── المونتاج: خط زمني ───────── */
const CLIPS = [
  { row: 0, x: 90, w: 230, c: "#e9a95b", t: "رسم", at: 552 },
  { row: 0, x: 324, w: 200, c: "#6fa8dc", t: "لون", at: 570 },
  { row: 0, x: 528, w: 240, c: "#7fbf7f", t: "تحريك", at: 588 },
  { row: 0, x: 772, w: 218, c: "#c98bdb", t: "موشن", at: 606 },
  { row: 1, x: 200, w: 420, c: "#f0d58c", t: "عنوان", at: 579 },
];
const Timeline: React.FC<{ f: number }> = ({ f }) => {
  const panel = seg(f, 541, 564);
  if (panel <= 0) return null;
  const top = 1250;
  const play = interpolate(f, [556, 630], [990, 90], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: top + (1 - panel) * 120, height: 470, opacity: panel, background: "#1c2030", borderRadius: 28, boxShadow: "0 30px 80px rgba(0,0,0,0.5)" }}>
      <svg width={980} height={470} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 31 }).map((_, i) => (
          <rect key={i} x={40 + i * 30} y={24} width={2} height={i % 5 === 0 ? 22 : 11} fill="rgba(255,255,255,0.35)" />
        ))}
        {[0, 1, 2].map((r) => (
          <rect key={r} x={30} y={70 + r * 125} width={920} height={105} rx={14} fill="rgba(255,255,255,0.05)" />
        ))}
        {Array.from({ length: 88 }).map((_, i) => {
          const h = 12 + 34 * Math.abs(Math.sin(i * 0.7) * Math.cos(i * 0.23 + 1));
          const on = seg(f, 560 + i * 0.5, 575 + i * 0.5);
          return <rect key={i} x={44 + i * 10.3} y={372 - (h * on) / 2} width={6} height={Math.max(2, h * on)} rx={3} fill="#5fd0c0" opacity={0.9} />;
        })}
      </svg>
      {CLIPS.map((c, i) => {
        const p = seg(f, c.at, c.at + 16, Easing.bezier(0.3, 1.4, 0.5, 1));
        return (
          <div key={i} dir="rtl" lang="ar"
            style={{ position: "absolute", top: 70 + c.row * 125 + 8, left: lerp(1050, c.x - 50, p), width: c.w, height: 89, background: c.c, borderRadius: 12, opacity: Math.min(1, p * 3),
              display: "flex", alignItems: "center", justifyContent: "center", color: "#1a1d2a", fontWeight: 800, fontSize: 40, fontFamily }}>
            {c.t}
          </div>
        );
      })}
      <div style={{ position: "absolute", top: 14, bottom: 14, left: play - 50, width: 5, background: "#ff5d5d", borderRadius: 3, opacity: seg(f, 556, 566) }} />
    </div>
  );
};

/* ───────── العنوان الأخير ───────── */
const Title: React.FC<{ f: number }> = ({ f }) => {
  const t = f - 630;
  const flash = interpolate(t, [0, 2, 10], [0.6, 0.6, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const words = "استوديو الرسم والمونتاج".split(" ");
  const sub = seg(t, 44, 66);
  const settle = interpolate(t, [0, 10], [1.05, 1], { extrapolateRight: "clamp", easing: EASE });
  const glow = interpolate(t, [0, 120], [0.42, 0.28], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 45%, rgba(255,190,90,${glow}), #0c1020 62%)`, fontFamily, justifyContent: "center", alignItems: "center" }}>
      <div style={{ transform: `scale(${settle * (1 + t * 0.0004)})`, textAlign: "center" }}>
        <div dir="rtl" lang="ar" style={{ color: "#fff", fontWeight: 800, fontSize: 124, lineHeight: 1.3, padding: "0 70px" }}>
          {words.map((w, i) => {
            const s = seg(t, 6 + i * 9, 30 + i * 9);
            return (
              <span key={i} style={{ display: "inline-block", margin: "0 16px", opacity: s, filter: `blur(${(1 - s) * 20}px)`, transform: `translateY(${(1 - s) * 50}px)` }}>{w}</span>
            );
          })}
        </div>
        <div dir="rtl" lang="ar" style={{ marginTop: 50, color: "#ffcf6b", fontSize: 58, fontWeight: 400, opacity: sub, filter: `blur(${(1 - sub) * 16}px)`, transform: `translateY(${(1 - sub) * 24}px)` }}>
          كل إطار مرسوم بالكود
        </div>
      </div>
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
    </AbsoluteFill>
  );
};

/* ───────── الكاميرا المستمرة ───────── */
const camera = (f: number) => {
  // ثبات حي: دفع بطيء 1 → 1.04
  let F = { x: 540, y: 960 };
  let P = { x: 540, y: 960 };
  let s = lerp(1, 1.04, seg(f, 0, 380, INOUT));
  const push = seg(f, 376, 410);
  if (push > 0) {
    F = { x: lerp(540, SUN.x, push), y: lerp(960, SUN.y, push) };
    P = { x: 540, y: lerp(960, 860, push) };
    s = Math.exp(lerp(Math.log(s), Math.log(3.2 + 0.12 * seg(f, 410, 510, INOUT)), push));
  }
  const pull = seg(f, 505, 545, INOUT);
  if (pull > 0) {
    F = { x: lerp(F.x, 540, pull), y: lerp(F.y, 960, pull) };
    P = { x: 540, y: lerp(P.y, 720, pull) };
    s = Math.exp(lerp(Math.log(s), Math.log(0.42 - 0.01 * seg(f, 545, 630)), pull));
  }
  return { F, P, s, pull };
};

export const Showreel: React.FC = () => {
  const f = useCurrentFrame();
  const cam = camera(f);
  const dim = seg(f, 392, 420) * (1 - seg(f, 505, 530));
  const open = interpolate(f, [0, 95], [1, 0], { extrapolateRight: "clamp", easing: Easing.inOut(Easing.quad) });
  const endFade = interpolate(f, [728, 749], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ backgroundColor: "#141722", fontFamily, overflow: "hidden" }}>
      <Audio src={staticFile("music.wav")} />
      {f < 630 && (
        <>
          <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transformOrigin: "0 0",
            transform: `translate(${cam.P.x}px, ${cam.P.y}px) scale(${cam.s}) translate(${-cam.F.x}px, ${-cam.F.y}px)` }}>
            <div style={{ position: "absolute", inset: 0, overflow: "hidden", borderRadius: 40 * cam.pull / Math.max(cam.s, 0.3),
              boxShadow: cam.pull > 0 ? `0 0 0 ${8 / cam.s}px rgba(255,255,255,${0.9 * cam.pull}), 0 40px 120px rgba(0,0,0,${0.6 * cam.pull})` : undefined }}>
              <Landscape f={f} />
            </div>
          </div>
          <AbsoluteFill style={{ background: "#0d1226", opacity: dim * 0.6 }} />
          <MotionGraphics f={f} />
          <Timeline f={f} />
          <StageLabel f={f} />
        </>
      )}
      {f >= 630 && <Title f={f} />}
      <AbsoluteFill style={{ background: "#000", opacity: Math.max(open, endFade) }} />
    </AbsoluteFill>
  );
};

export const MyComposition = () => (
  <Composition id="Showreel" component={Showreel} durationInFrames={DURATION} fps={FPS} width={W} height={H} />
);
