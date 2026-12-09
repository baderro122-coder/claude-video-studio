import React from "react";
import { AbsoluteFill, Composition, interpolate, random, useCurrentFrame } from "remotion";
import { clamp, FONT, H, inOutE, outE, W } from "./lib";
import { S1Hook, S2Cloud, S3Rain, S4River, S5Sea, S6Evap, S8Outro } from "./scenes";

export const MyComposition = () => (
  <Composition id="WaterJourney" component={Main} durationInFrames={1800} fps={30} width={W} height={H} />
);

const on = (fr: number, a: number, b: number) => fr >= a && fr < b;

/* ───────── 7) المونتاج السريع على الإيقاع ───────── */
const POOL: ((d: number) => React.ReactNode)[] = [
  (d) => <S2Cloud f={150 + d} noText />,
  (d) => <S3Rain f={96 + d} noText />,
  (d) => <S4River f={200 + d} noText />,
  (d) => <S5Sea f={140 + d} noText />,
  (d) => <S6Evap f={150 + d} noText />,
  (d) => <S1Hook f={42 + d} noText />,
];
const WORDS = ["غيمة", "مطر", "نهر", "بحر", "شمس", "قطرة"];
const LAYOUTS: number[][][] = [
  [[0, 0, 1080, 1920]],
  [[0, 0, 1080, 956], [0, 964, 1080, 956]],
  [[0, 0, 356, 1920], [362, 0, 356, 1920], [724, 0, 356, 1920]],
  [[0, 0, 536, 956], [544, 0, 536, 956], [0, 964, 536, 956], [544, 964, 536, 956]],
];
const Panel: React.FC<{ r: number[]; j: number; d: number; content: React.ReactNode }> = ({ r, j, d, content }) => {
  const [x, y, w, h] = r;
  const s = Math.max(w / W, h / H);
  const intro = interpolate(d, [j * 1.5, j * 1.5 + 6], [1, 0], { ...clamp, easing: outE });
  const dir = j % 2 ? 1 : -1;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, overflow: "hidden", transform: `translate(${intro * dir * 120}px, 0)`, opacity: 1 - intro }}>
      <div style={{ position: "absolute", width: W, height: H, left: (w - W) / 2, top: (h - H) / 2, transform: `scale(${s * (1.12 - 0.1 * Math.min(1, d / 10))})` }}>{content}</div>
    </div>
  );
};
const Montage: React.FC<{ l: number }> = ({ l }) => {
  const fast = l >= 180;
  const cut = fast ? 12 + Math.floor((l - 180) / 7.5) : Math.floor(l / 15);
  const start = fast ? 180 + (cut - 12) * 7.5 : cut * 15;
  const d = l - start;
  const layout = fast ? LAYOUTS[cut % 2 ? 0 : 3] : LAYOUTS[cut % 4];
  const punch = interpolate(d, [0, 5], [1.45, 1], { ...clamp, easing: outE });
  const word = WORDS[cut % WORDS.length];
  return (
    <AbsoluteFill style={{ background: "#f4fbff" }}>
      {layout.map((r, j) => <Panel key={`${cut}-${j}`} r={r} j={j} d={d} content={POOL[(cut + j * 2) % POOL.length](d)} />)}
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <div dir="rtl" lang="ar" style={{
          fontFamily: FONT, fontWeight: 800, fontSize: fast ? 170 : 220, color: "#fff", transform: `scale(${punch})`,
          textShadow: "0 8px 40px rgba(0,0,0,.5)", background: "rgba(6,32,58,.55)", padding: "0 60px", borderRadius: 40, lineHeight: 1.5,
        }}>{word}</div>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "#fff", opacity: interpolate(d, [0, 3], [0.35, 0], clamp) }} />
    </AbsoluteFill>
  );
};

/* حبيبات فيلم + تظليل حواف: لمسة واحدة توحّد كل المشاهد */
const Finish: React.FC<{ fr: number }> = ({ fr }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <svg width={W} height={H} style={{ position: "absolute", opacity: 0.07, mixBlendMode: "overlay" }}>
      <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={fr % 50} /></filter>
      <rect width={W} height={H} filter="url(#grain)" />
    </svg>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,.42) 100%)" }} />
  </AbsoluteFill>
);

export const Main: React.FC = () => {
  const fr = useCurrentFrame();

  // سحب سريع للأسفل بين المطر والنهر (585→600)
  const whip = interpolate(fr, [585, 600], [0, 1], { ...clamp, easing: inOutE });
  const whipBlur = Math.sin(whip * Math.PI) * 26;
  // مسح بموجة من اليمين (825→840)
  const wipe = interpolate(fr, [825, 840], [W + 120, -140], { ...clamp, easing: inOutE });
  let wave = `M${W + 200} -10 L${wipe} -10`;
  for (let y = 0; y <= H + 20; y += 40) wave += ` L${wipe + Math.sin(y / 90 + fr / 3) * 60} ${y}`;
  wave += ` L${W + 200} ${H + 20} Z`;
  // تشويش رقمي (Glitch) حول 1320
  const glitch = on(fr, 1312, 1328);
  const gx = glitch ? (random(`gx${fr}`) - 0.5) * 70 : 0;
  // فتحة دائرية (Iris) إلى الخاتمة
  const iris = interpolate(fr, [1545, 1565], [0, 1250], { ...clamp, easing: inOutE });

  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {on(fr, 110, 372) && <S2Cloud f={fr - 110} />}
      {on(fr, 0, 120) && <AbsoluteFill style={{ opacity: interpolate(fr, [113, 120], [1, 0], clamp) }}><S1Hook f={fr} /></AbsoluteFill>}
      {on(fr, 360, 600) && <AbsoluteFill style={{ transform: `translateY(${-whip * H}px)`, filter: whipBlur > 0.5 ? `blur(${whipBlur}px)` : undefined }}><S3Rain f={fr - 360} /></AbsoluteFill>}
      {on(fr, 585, 840) && <AbsoluteFill style={{ transform: `translateY(${(1 - whip) * H}px)`, filter: whipBlur > 0.5 ? `blur(${whipBlur}px)` : undefined }}><S4River f={fr - 585} /></AbsoluteFill>}
      {on(fr, 825, 1080) && <AbsoluteFill style={{ clipPath: fr < 840 ? `path('${wave}')` : undefined }}><S5Sea f={fr - 825} /></AbsoluteFill>}
      {on(fr, 825, 840) && <svg width={W} height={H} style={{ position: "absolute" }}><path d={wave} fill="none" stroke="#e9fbff" strokeWidth={22} opacity={0.9} /></svg>}
      {on(fr, 1080, 1320) && <AbsoluteFill style={{ transform: `translateX(${gx}px)`, filter: glitch ? `hue-rotate(${gx * 4}deg) saturate(1.6)` : undefined }}><S6Evap f={fr - 1080} /></AbsoluteFill>}
      {on(fr, 1320, 1560) && <AbsoluteFill style={{ transform: `translateX(${gx}px)`, filter: glitch ? `hue-rotate(${gx * 4}deg) saturate(1.6)` : undefined }}><Montage l={fr - 1320} /></AbsoluteFill>}
      {on(fr, 1545, 1800) && <AbsoluteFill style={{ clipPath: fr < 1565 ? `circle(${iris}px at 540px 900px)` : undefined }}><S8Outro f={fr - 1545} /></AbsoluteFill>}
      {glitch && Array.from({ length: 7 }).map((_, i) => (
        <div key={i} style={{ position: "absolute", left: 0, width: W, top: random(`gy${fr}${i}`) * H, height: 10 + random(`gh${fr}${i}`) * 60, background: i % 2 ? "#00e5ff" : "#ff2d75", mixBlendMode: "screen", opacity: 0.7, transform: `translateX(${(random(`gs${fr}${i}`) - 0.5) * 200}px)` }} />
      ))}
      <Finish fr={fr} />
      <AbsoluteFill style={{ background: "#000", opacity: interpolate(fr, [0, 6, 1790, 1800], [1, 0, 0, 1], clamp) }} />
    </AbsoluteFill>
  );
};
