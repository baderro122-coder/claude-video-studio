import React from "react";
import { AbsoluteFill } from "remotion";
import { ar, Chapter, Cloud, clamp, Drop, FONT, H, inE, inOutE, lerp, outE, rnd, sampleCurve, sp, W, Words } from "./lib";
import { interpolate } from "remotion";

type P = { f: number; noText?: boolean };
const Svg: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, ...style }}>{children}</svg>
);

/* ───────── 1) الخطّاف: قطرة في الظلام ───────── */
export const S1Hook: React.FC<P> = ({ f, noText }) => {
  const fall = lerp(f, 8, 40, 0, 1, inE);
  const dy = -150 + fall * 1300;
  const hit = 40;
  const splash = f >= hit;
  // القطرة الثانية تولد من مركز الحلقات وتصعد بقوس ثم نزووم داخلها
  const rise = sp(f - 82, 12, 0.8);
  const zoom = interpolate(f, [96, 112], [1, 70], { ...clamp, easing: inE });
  const d2y = interpolate(rise, [0, 1], [1170, 960]);
  const d2x = 540 + Math.sin(rise * Math.PI) * 30;
  const c2 = interpolate(zoom, [1, 20], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 60%, #0f2744 0%, #050a14 70%)" }}>
      <Svg>
        <ellipse cx={540} cy={1185} rx={460} ry={70} fill="#0e3658" opacity={0.55} />
        {/* القطرة الساقطة: تتمدد بالسرعة (squash & stretch) */}
        {!splash && <Drop id="h1" x={540} y={dy} s={1.1} sx={1 - 0.16 * fall} sy={1 + 0.4 * fall} glow={1} />}
        {/* لحظة الاصطدام: انضغاط */}
        {f >= hit && f < hit + 4 && <Drop id="h1b" x={540} y={1150} s={1.1} sx={1.6} sy={0.45} />}
        {splash && [0, 6, 12].map((d, i) => {
          const t = (f - hit - d) / 45;
          if (t < 0 || t > 1) return null;
          return <ellipse key={i} cx={540} cy={1180} rx={40 + t * 430} ry={(40 + t * 430) * 0.16} fill="none" stroke="#8fe3ff" strokeWidth={6 * (1 - t) + 1} opacity={(1 - t) * 0.9} />;
        })}
        {/* نثار على أقواس (قطع مكافئ) */}
        {splash && Array.from({ length: 16 }).map((_, i) => {
          const t = f - hit;
          const vx = (rnd(`vx${i}`) - 0.5) * 22, vy = -14 - rnd(`vy${i}`) * 16;
          const x = 540 + vx * t, y = 1160 + vy * t + 0.9 * t * t;
          if (y > 1200) return null;
          return <circle key={i} cx={x} cy={y} r={4 + rnd(`r${i}`) * 7} fill="#bff3ff" opacity={0.9} />;
        })}
        {f >= 82 && <Drop id="h2" x={d2x} y={d2y - 20 * (0.2 + 0.9 * rise) * (zoom - 1)} s={(0.2 + 0.9 * rise) * zoom} glow={1 - c2} c1={c2 > 0.5 ? "#7fbfe6" : "#bff3ff"} c2={c2 > 0.5 ? "#3f7cb8" : "#1c8fd6"} />}
      </Svg>
      {!noText && <>
        <Words text="قطرة واحدة" f={f} start={50} y={470} size={112} out={92} />
        <Words text="تسافر حول العالم" f={f} start={66} y={630} size={76} color="#8fe3ff" out={94} />
      </>}
    </AbsoluteFill>
  );
};

/* ───────── 2) الغيمة ───────── */
export const S2Cloud: React.FC<P> = ({ f, noText }) => {
  const cam = interpolate(f, [0, 24], [1.3, 1], { ...clamp, easing: outE }) * interpolate(f, [24, 260], [1, 1.07], clamp);
  const form = sp(f - 110, 9, 0.9, 140);
  const antic = lerp(f, 212, 232, 0, 1, inOutE);
  const drop = lerp(f, 232, 250, 0, 1, inE);
  const dy = 900 + antic * -40 + drop * 1300;
  const sy = 1 - 0.18 * antic + 0.55 * drop + Math.sin(f / 6) * 0.03 * (1 - drop);
  const sx = 1 + 0.15 * antic - 0.2 * drop - Math.sin(f / 6) * 0.03 * (1 - drop);
  const layers = [
    { n: 5, y: 380, s: 0.8, sp: 0.35, o: 0.45, b: 6 },
    { n: 4, y: 640, s: 1.3, sp: 0.8, o: 0.7, b: 2 },
    { n: 3, y: 1500, s: 2.2, sp: 1.6, o: 0.95, b: 0 },
  ];
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#16335e 0%, #3f7cb8 45%, #9fd3ee 100%)", transform: `scale(${cam})` }}>
      <Svg>
        <circle cx={880} cy={260} r={260} fill="#fff5d6" opacity={0.25} style={{ filter: "blur(60px)" }} />
        {layers.slice(0, 2).map((L, li) => Array.from({ length: L.n }).map((_, i) => {
          const x = ((i * 1600) / L.n + f * L.sp + rnd(`c${li}${i}`) * 200) % 1600 - 260;
          return <Cloud key={`${li}${i}`} x={x} y={L.y + rnd(`cy${li}${i}`) * 140} s={L.s} opacity={L.o} blur={L.b} />;
        }))}
        {/* البخار يتجمع */}
        {Array.from({ length: 44 }).map((_, i) => {
          const st = 15 + rnd(`ps${i}`) * 60;
          const t = lerp(f, st, st + 55, 0, 1, inOutE);
          if (t >= 1 || f < st - 5) return null;
          const a = rnd(`pa${i}`) * Math.PI * 2, r0 = 320 + rnd(`pr${i}`) * 380;
          const x = 540 + Math.cos(a + t * 1.2) * r0 * (1 - t), y = 920 + Math.sin(a + t * 1.2) * r0 * (1 - t);
          return <circle key={i} cx={x} cy={y} r={(5 + rnd(`pz${i}`) * 9) * (1 - t * 0.6)} fill="#fff" opacity={0.85 * Math.min(1, (f - st + 5) / 10)} />;
        })}
        {f >= 104 && <Drop id="cl" x={540} y={dy} s={1.25 * form} sx={sx} sy={sy} glow={1} />}
        {/* مسطرة الارتفاع */}
        <g opacity={lerp(f, 36, 50, 0, 1)} transform={`translate(${lerp(f, 36, 56, 140, 0, outE)} 0)`}>
          <line x1={990} y1={560} x2={990} y2={1360} stroke="#fff" strokeWidth={3} opacity={0.6} />
          {Array.from({ length: 17 }).map((_, i) => <line key={i} x1={i % 4 ? 972 : 956} y1={560 + i * 50} x2={990} y2={560 + i * 50} stroke="#fff" strokeWidth={2} opacity={0.6} />)}
          <polygon points={`950,${905} 925,${890} 925,${920}`} fill="#ffe08a" />
        </g>
        {/* غيوم أمامية فوق القطرة لعمق */}
        {Array.from({ length: layers[2].n }).map((_, i) => {
          const L = layers[2];
          const x = ((i * 1700) / L.n + f * L.sp + rnd(`cf${i}`) * 300) % 1700 - 300;
          return <Cloud key={`f${i}`} x={x} y={L.y + rnd(`cfy${i}`) * 200} s={L.s} opacity={L.o} />;
        })}
      </Svg>
      {!noText && <>
        <Chapter n={1} title="الغيمة" f={f} start={22} out={205} />
        <div dir="rtl" style={{ position: "absolute", top: 880, right: 150, fontFamily: FONT, fontWeight: 800, fontSize: 36, color: "#ffe08a", opacity: lerp(f, 46, 58, 0, 1) * lerp(f, 205, 215, 1, 0) }}>{ar(2000)} م</div>
        <Words text="بخارٌ يتكاثف" f={f} start={48} y={1240} size={92} out={128} color="#163a63" shadow={false} />
        <Words text="حتى يثقل…" f={f} start={140} y={1240} size={110} out={205} color="#163a63" shadow={false} />
      </>}
    </AbsoluteFill>
  );
};

/* ───────── 3) المطر ───────── */
export const S3Rain: React.FC<P> = ({ f, noText }) => {
  const flash = lerp(f, 0, 7, 1, 0, outE);
  const bolt = f >= 95 && f <= 108;
  const lf = [0, 1, 0.2, 0.9, 0.5, 0.1][Math.max(0, Math.min(5, Math.floor((f - 95) / 2)))] * (bolt ? 1 : 0);
  const alt = Math.round(lerp(f, 8, 225, 2000, 0, inOutE) / 10) * 10;
  const sway = Math.sin(f / 9) * 18;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#0b1626 0%, #1b2a40 55%, #3c5570 100%)" }}>
      <Svg>
        {Array.from({ length: 6 }).map((_, i) => {
          const y = ((rnd(`sy${i}`) * 2600 - f * (6 + i * 2.5)) % 2600 + 2600) % 2600 - 400;
          return <Cloud key={i} x={rnd(`sx${i}`) * 1080} y={y} s={1.6 + i * 0.3} fill="#2a3b52" opacity={0.75} blur={i < 3 ? 6 : 0} />;
        })}
        {bolt && <path d={`M${620} 0 L590 260 L660 300 L560 620 L640 660 L520 1000`} stroke="#fff" strokeWidth={9} fill="none" opacity={lf} style={{ filter: "drop-shadow(0 0 30px #bde0ff)" }} />}
        {Array.from({ length: 150 }).map((_, i) => {
          const spd = 38 + rnd(`rs${i}`) * 30, len = 40 + rnd(`rl${i}`) * 90;
          const y = ((rnd(`ry${i}`) * 2400 + f * spd) % 2400) - 240;
          const x = rnd(`rx${i}`) * 1300 - 110 - y * 0.12;
          return <line key={i} x1={x} y1={y} x2={x + len * 0.12} y2={y - len} stroke="#b9d9f5" strokeWidth={1.5 + rnd(`rw${i}`) * 2} opacity={0.25 + rnd(`ro${i}`) * 0.45} strokeLinecap="round" />;
        })}
        {/* خطوط السرعة فوق القطرة */}
        {Array.from({ length: 7 }).map((_, i) => {
          const off = (f * 40 + i * 70) % 300;
          return <line key={i} x1={480 + i * 20 + sway} y1={640 - off} x2={480 + i * 20 + sway} y2={640 - off - 120} stroke="#e8f6ff" strokeWidth={3} opacity={0.5 * (1 - off / 300)} strokeLinecap="round" />;
        })}
        <Drop id="rn" x={540 + sway} y={790 + Math.sin(f / 3) * 4} s={1.3} sx={0.86} sy={1.32} rot={sway * -0.25} glow={1} />
      </Svg>
      <AbsoluteFill style={{ background: "#dfeeff", opacity: lf * 0.55 }} />
      {!noText && <>
        <Chapter n={2} title="المطر" f={f} start={10} out={225} />
        <div dir="rtl" lang="ar" style={{ position: "absolute", top: 1060, width: W, textAlign: "center", fontFamily: FONT, color: "#fff", opacity: lerp(f, 12, 22, 0, 1) * lerp(f, 225, 235, 1, 0) }}>
          <div style={{ fontSize: 40, fontWeight: 400, opacity: 0.8 }}>الارتفاع</div>
          <div style={{ fontSize: 190, fontWeight: 800, lineHeight: 1.1, fontVariantNumeric: "tabular-nums" }}>{ar(alt)}<span style={{ fontSize: 80 }}> م</span></div>
        </div>
        <Words text="تسقط بسرعة تصل إلى" f={f} start={120} y={1440} size={58} out={225} />
        <Words text="٩ م/ث" f={f} start={140} y={1530} size={120} color="#8fe3ff" out={225} />
      </>}
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
    </AbsoluteFill>
  );
};

/* ───────── 4) النهر ───────── */
const RIVER = sampleCurve([[560, 760], [620, 860], [480, 990], [650, 1140], [420, 1320], [620, 1500], [360, 1700], [560, 1980], [520, 2250]], 240);
export const S4River: React.FC<P> = ({ f, noText }) => {
  const drawn = Math.floor(lerp(f, 12, 105, 0, RIVER.length - 1, outE));
  const travel = lerp(f, 105, 250, 0, 1, inOutE);
  const idx = Math.min(RIVER.length - 2, Math.floor(travel * (RIVER.length - 40)));
  const [dx, dy] = RIVER[idx];
  const camY = lerp(f, 110, 255, 0, -330, inOutE);
  const wAt = (y: number) => interpolate(y, [760, 2250], [10, 150], clamp);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#9fd6f0 0%, #e7f6ff 40%, #e7f6ff 100%)", overflow: "hidden" }}>
      <Svg style={{ height: 2400, transform: `translateY(${camY}px)` }}>
        <circle cx={300} cy={330} r={90} fill="#fff6d8" opacity={0.9} />
        <polygon points="0,820 140,520 280,700 420,430 560,760 700,470 860,650 1080,420 1080,1000 0,1000" fill="#7d9fc0" />
        <polygon points="420,430 380,520 450,500 470,540 500,505" fill="#fff" />
        <polygon points="700,470 665,545 720,530 745,560" fill="#fff" />
        <polygon points="1080,420 1030,500 1080,490" fill="#fff" />
        <polygon points="0,950 200,700 360,860 540,720 720,900 900,690 1080,860 1080,1200 0,1200" fill="#4f7896" />
        <path d="M0,1050 C200,960 380,1010 540,980 C720,950 900,1000 1080,960 L1080,2400 L0,2400Z" fill="#3e7f5c" />
        <path d="M0,1400 C240,1330 420,1380 600,1350 C800,1320 950,1370 1080,1340 L1080,2400 L0,2400Z" fill="#2f6b4c" />
        {/* النهر يُرسم مقطعًا مقطعًا بعرض يكبر مع القرب (منظور) */}
        {RIVER.slice(0, drawn).map((p, i) => {
          const q = RIVER[i + 1]; const w = wAt(p[1]);
          return <line key={i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke="#3aa7dc" strokeWidth={w} strokeLinecap="round" />;
        })}
        {RIVER.slice(0, drawn).map((p, i) => {
          const q = RIVER[i + 1]; const w = wAt(p[1]);
          const on = (i + Math.floor(f * 0.8)) % 9 < 3;
          return <line key={`h${i}`} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={on ? "#d9f6ff" : "#7fd0f0"} strokeWidth={w * 0.3} strokeLinecap="round" opacity={0.8} />;
        })}
        {/* أشجار تنبت حين يصلها النهر */}
        {Array.from({ length: 26 }).map((_, i) => {
          const k = 14 + Math.floor((i / 26) * (RIVER.length - 30));
          const [px, py] = RIVER[k]; const side = i % 2 ? 1 : -1;
          const sc = interpolate(py, [760, 2250], [0.35, 1.6], clamp);
          const x = px + side * (wAt(py) / 2 + 40 * sc + rnd(`tx${i}`) * 50 * sc);
          const g = sp(f - 12 - (k / RIVER.length) * 95, 10, 0.6, 160);
          return <g key={i} transform={`translate(${x} ${py}) scale(${sc * g})`}>
            <rect x={-5} y={-10} width={10} height={30} fill="#5a3e2b" />
            <polygon points="0,-110 -40,-10 40,-10" fill={i % 3 ? "#1f5a3c" : "#2a7048"} />
            <polygon points="0,-140 -30,-60 30,-60" fill={i % 3 ? "#24684a" : "#338456"} />
          </g>;
        })}
        {f >= 100 && <Drop id="rv" x={dx} y={dy - 30 * interpolate(dy, [760, 2250], [0.4, 1.3], clamp)} s={interpolate(dy, [760, 2250], [0.35, 1.3], clamp) * sp(f - 100, 12)} glow={1} />}
      </Svg>
      {!noText && <>
        <Chapter n={3} title="النهر" f={f} start={22} color="#163a63" out={225} />
        <Words text="تشقّ طريقها بين الجبال" f={f} start={42} y={300} size={70} color="#163a63" shadow={false} out={225} />
      </>}
    </AbsoluteFill>
  );
};

/* ───────── 5) البحر ───────── */
const waveY = (layer: number, x: number, f: number) =>
  900 + layer * 175 + Math.sin(x * (0.006 + layer * 0.0012) + f * (0.05 + layer * 0.015) + layer * 1.7) * (14 + layer * 9)
  + Math.sin(x * 0.017 - f * 0.08 + layer) * (5 + layer * 2);
export const S5Sea: React.FC<P> = ({ f, noText }) => {
  const pct = Math.round(lerp(f, 28, 120, 0, 97, outE));
  const lift = lerp(f, 198, 255, 0, 1, inOutE);
  const bobY = waveY(2, 540, f) - 55;
  const x = 540, y = interpolate(lift, [0, 1], [bobY, 640]);
  const slope = (waveY(2, 560, f) - waveY(2, 520, f)) * 1.2;
  const colors = ["#6fb4d2", "#4f98bf", "#357ead", "#22648f", "#164e74", "#0c3a5a"];
  const ring = 2 * Math.PI * 170;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#244d6f 0%, #4f8fb2 30%, #f2d3a3 47%)" }}>
      <Svg>
        <Cloud x={220 + f * 0.3} y={600} s={0.9} opacity={0.5} blur={4} />
        <Cloud x={860 - f * 0.2} y={700} s={0.7} opacity={0.4} blur={4} />
        {colors.map((c, li) => {
          let d = `M0 ${H}`;
          for (let xx = 0; xx <= W; xx += 20) d += ` L${xx} ${waveY(li, xx, f)}`;
          d += ` L${W} ${H}Z`;
          const els = [<path key={`w${li}`} d={d} fill={c} />];
          if (li === 2) els.push(<Drop key="dr" id="sea" x={x} y={y} s={1.1 + lift * 1.1} rot={slope * (1 - lift)} round={lift} glow={lift}
            c1={lift > 0.5 ? "#fff1b8" : "#bff3ff"} c2={lift > 0.5 ? "#ff9a3c" : "#1c8fd6"} />);
          let crest = "";
          for (let xx = 0; xx <= W; xx += 20) crest += `${xx === 0 ? "M" : "L"}${xx} ${waveY(li, xx, f) + 3}`;
          els.push(<path key={`c${li}`} d={crest} stroke="#fff" strokeWidth={3} fill="none" opacity={0.25} />);
          return li === 2 ? <g key={li}>{els[0]}{els[2]}{els[1]}</g> : <g key={li}>{els}</g>;
        })}
        {!noText && <g opacity={lerp(f, 20, 32, 0, 1) * lerp(f, 188, 200, 1, 0)}>
          <circle cx={540} cy={470} r={170} stroke="#fff" strokeOpacity={0.2} strokeWidth={16} fill="none" />
          <circle cx={540} cy={470} r={170} stroke="#8fe3ff" strokeWidth={16} fill="none" strokeLinecap="round"
            strokeDasharray={ring} strokeDashoffset={ring * (1 - pct / 100)} transform="rotate(-90 540 470)" />
        </g>}
      </Svg>
      {!noText && <>
        <Chapter n={4} title="البحر" f={f} start={12} out={188} />
        <div dir="rtl" lang="ar" style={{ position: "absolute", top: 380, width: W, textAlign: "center", fontFamily: FONT, color: "#fff", fontWeight: 800, fontSize: 120, lineHeight: 1.4, opacity: lerp(f, 22, 32, 0, 1) * lerp(f, 188, 200, 1, 0), fontVariantNumeric: "tabular-nums" }}>{ar(pct)}٪</div>
        <Words text="من ماء الأرض في المحيطات" f={f} start={70} y={680} size={60} out={188} />
      </>}
    </AbsoluteFill>
  );
};

/* ───────── 6) التبخر ───────── */
export const S6Evap: React.FC<P> = ({ f, noText }) => {
  const g = sp(f, 11, 0.9, 110);
  const cx = 540, cy = interpolate(g, [0, 1], [684, 540]), r = interpolate(g, [0, 1], [99, 170]);
  const bg = lerp(f, 0, 12, 0, 1, outE);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#ffd27a 0%, #ff8f5a 45%, #c8466d 80%)" }}>
      <AbsoluteFill style={{ background: "linear-gradient(#244d6f 0%, #4f8fb2 30%, #f2d3a3 47%)", opacity: 1 - bg }} />
      <Svg>
        <circle cx={cx} cy={cy} r={r * 2.2} fill="#fff3c4" opacity={0.35} style={{ filter: "blur(40px)" }} />
        <g transform={`rotate(${f * 0.6} ${cx} ${cy})`} opacity={g}>
          {Array.from({ length: 18 }).map((_, i) => {
            const L = r * (1.35 + 0.18 * Math.sin(f / 7 + i));
            return <line key={i} x1={cx} y1={cy - r * 1.15} x2={cx} y2={cy - L} stroke="#fff4c9" strokeWidth={10} strokeLinecap="round" transform={`rotate(${i * 20} ${cx} ${cy})`} opacity={0.85} />;
          })}
        </g>
        <defs><radialGradient id="sun"><stop offset="0" stopColor="#fff1b8" /><stop offset="1" stopColor="#ff9a3c" /></radialGradient></defs>
        <circle cx={cx} cy={cy} r={r} fill="url(#sun)" />
        {/* البحر أسفل الإطار مع انعكاس الشمس */}
        <rect x={0} y={1640} width={W} height={300} fill="#3b4d8a" />
        {Array.from({ length: 8 }).map((_, i) => <rect key={i} x={540 - (90 - i * 9) + Math.sin(f / 5 + i) * 15} y={1660 + i * 30} width={(90 - i * 9) * 2} height={6} rx={3} fill="#ffd27a" opacity={0.7 - i * 0.07} />)}
        {/* بخار يصعد متمايلًا */}
        {Array.from({ length: 64 }).map((_, i) => {
          const life = 90, st = (rnd(`vs${i}`) * life) | 0;
          const t = ((f + st) % life) / life;
          const x = rnd(`vx${i}`) * 1000 + 40 + Math.sin(t * 6 + i) * 30;
          const y = 1650 - t * 1150;
          return <circle key={i} cx={x} cy={y} r={4 + t * 16} fill="#fff" opacity={Math.sin(t * Math.PI) * 0.55 * bg} style={{ filter: "blur(2px)" }} />;
        })}
      </Svg>
      {!noText && <>
        <Chapter n={5} title="التبخّر" f={f} start={14} out={222} />
        <Words text="الشمس تعيدها إلى السماء" f={f} start={34} y={930} size={72} out={222} />
        <Words text="تبقى في الجوّ نحو ٩ أيام" f={f} start={100} y={1150} size={64} color="#fff3c4" out={222} />
        <div style={{ position: "absolute", top: 1300, width: W, display: "flex", justifyContent: "center", gap: 24, flexDirection: "row-reverse", opacity: lerp(f, 120, 130, 0, 1) * lerp(f, 222, 232, 1, 0) }}>
          {Array.from({ length: 9 }).map((_, i) => {
            const on = sp(f - 130 - i * 7.5, 10, 0.5, 200);
            return <div key={i} style={{ width: 54, height: 54, borderRadius: 27, border: "4px solid #fff", background: `rgba(255,255,255,${on})`, transform: `scale(${0.7 + 0.3 * on})`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 800, fontSize: 26, color: "#c8466d" }}>{on > 0.5 ? ar(i + 1) : ""}</div>;
          })}
        </div>
      </>}
    </AbsoluteFill>
  );
};

/* ───────── 8) الخاتمة: الدورة ───────── */
export const S8Outro: React.FC<P> = ({ f }) => {
  const ringR = 380, C = 2 * Math.PI * ringR, cx = 540, cy = 900;
  const draw = lerp(f, 15, 90, 0, 1, outE);
  const orbit = lerp(f, 50, 195, 0, 1, inOutE);
  const a = -Math.PI / 2 + orbit * Math.PI * 2;
  const fade = lerp(f, 190, 212, 1, 0, inOutE);
  const zoomOut = lerp(f, 190, 212, 1, 0.88, inOutE);
  const fall = lerp(f, 214, 240, 0, 1, inE);
  const icons = [
    { a: -90, t: "غيمة" }, { a: 0, t: "مطر" }, { a: 90, t: "نهر" }, { a: 180, t: "شمس" },
  ];
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #0e1d3f 0%, #04060f 75%)" }}>
      <Svg>
        {Array.from({ length: 130 }).map((_, i) => <circle key={i} cx={rnd(`stx${i}`) * W} cy={rnd(`sty${i}`) * H} r={0.8 + rnd(`str${i}`) * 2.2} fill="#fff" opacity={(0.3 + 0.7 * Math.abs(Math.sin(f / 14 + i))) * fade} />)}
        <g opacity={fade} transform={`translate(${cx} ${cy}) scale(${zoomOut}) translate(${-cx} ${-cy})`}>
          <circle cx={cx} cy={cy} r={300} fill="#5fc4ff" opacity={0.18} style={{ filter: "blur(30px)" }} />
          <defs>
            <radialGradient id="earth" cx="0.38" cy="0.35"><stop offset="0" stopColor="#4fb0f0" /><stop offset="1" stopColor="#0a2f66" /></radialGradient>
            <clipPath id="ec"><circle cx={cx} cy={cy} r={250} /></clipPath>
          </defs>
          <circle cx={cx} cy={cy} r={250} fill="url(#earth)" />
          <g clipPath="url(#ec)">
            {Array.from({ length: 7 }).map((_, i) => {
              const x = ((rnd(`ex${i}`) * 900 + f * 1.4) % 900) + cx - 450;
              return <ellipse key={i} cx={x} cy={cy - 180 + rnd(`ey${i}`) * 360} rx={50 + rnd(`er${i}`) * 80} ry={30 + rnd(`eh${i}`) * 50} fill="#3f9a6c" opacity={0.9} />;
            })}
            {Array.from({ length: 6 }).map((_, i) => {
              const x = ((rnd(`ux${i}`) * 900 + f * 2.2) % 900) + cx - 450;
              return <ellipse key={i} cx={x} cy={cy - 200 + rnd(`uy${i}`) * 400} rx={70} ry={14} fill="#fff" opacity={0.55} />;
            })}
            <circle cx={cx + 80} cy={cy + 70} r={250} fill="#000" opacity={0.28} />
          </g>
          <circle cx={cx} cy={cy} r={ringR} fill="none" stroke="#8fe3ff" strokeWidth={5} strokeDasharray={`${C * draw} ${C}`} transform={`rotate(-90 ${cx} ${cy})`} opacity={0.8} />
          {icons.map((ic, i) => {
            const s = sp(f - 25 - i * 12, 11, 0.6, 160);
            const ix = cx + Math.cos((ic.a * Math.PI) / 180) * ringR, iy = cy + Math.sin((ic.a * Math.PI) / 180) * ringR;
            return <g key={i} transform={`translate(${ix} ${iy}) scale(${s})`}>
              <circle r={62} fill="#0e1d3f" stroke="#8fe3ff" strokeWidth={4} />
              {i === 0 && <Cloud x={0} y={-8} s={0.3} />}
              {i === 1 && [-18, 0, 18].map((d) => <line key={d} x1={d + 4} y1={-22} x2={d - 4} y2={18} stroke="#8fe3ff" strokeWidth={6} strokeLinecap="round" />)}
              {i === 2 && <path d="M-36,-6 q12,-14 24,0 t24,0 t24,0 M-36,14 q12,-14 24,0 t24,0 t24,0" stroke="#8fe3ff" strokeWidth={6} fill="none" strokeLinecap="round" />}
              {i === 3 && <circle r={24} fill="#ffb347" />}
            </g>;
          })}
          {f >= 50 && <Drop id="orb" x={cx + Math.cos(a) * ringR} y={cy + Math.sin(a) * ringR - 20} s={0.7} glow={1} rot={(orbit * 360) % 360 > 0 ? 0 : 0} />}
        </g>
        {f >= 214 && <Drop id="fin" x={540} y={-150 + fall * 1300} s={1.1} sx={1 - 0.16 * fall} sy={1 + 0.4 * fall} glow={1} />}
        {f >= 240 && [0, 5].map((d, i) => {
          const t = (f - 240 - d) / 30; if (t < 0 || t > 1) return null;
          return <ellipse key={i} cx={540} cy={1180} rx={40 + t * 380} ry={(40 + t * 380) * 0.16} fill="none" stroke="#8fe3ff" strokeWidth={5 * (1 - t) + 1} opacity={1 - t} />;
        })}
      </Svg>
      <Words text="دورة الماء" f={f} start={18} y={180} size={104} out={190} />
      <Words text="والقصّة لا تنتهي" f={f} start={110} y={1500} size={84} color="#8fe3ff" out={190} />
    </AbsoluteFill>
  );
};
