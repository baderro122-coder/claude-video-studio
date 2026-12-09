import React from "react";
import {
  AbsoluteFill,
  Composition,
  Easing,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont } from "@remotion/fonts";

// Style: cinematic glow. Black, crimson -> orange light, cream serif type with bloom.
const SERIF = "Amiri";
loadFont({ family: SERIF, url: staticFile("fonts/amiri-arabic-400-normal.woff2"), weight: "400" });
loadFont({ family: SERIF, url: staticFile("fonts/amiri-arabic-700-normal.woff2"), weight: "700" });

const CREAM = "#f6d9b0";
const GOLD = "#ffc27a";
const W = 1080;
const H = 1920;
const ease = Easing.bezier(0.22, 1, 0.36, 1);

type Props = { lead: string; words: string[] };

export const MyComposition = () => (
  <Composition
    id="GlowTitle"
    component={GlowTitle}
    durationInFrames={330}
    fps={30}
    width={W}
    height={H}
    defaultProps={{ lead: "رحلة", words: ["قطرة", "الغيمة", "المطر", "النهر"] }}
  />
);

// ---------- light streaks (comets) ----------
type Comet = { a0: number; r0: number; spin: number; delay: number; tilt: number };
const COMETS: Comet[] = [
  { a0: 0.2, r0: 620, spin: 2.6, delay: 0, tilt: 0.55 },
  { a0: 2.3, r0: 700, spin: 2.2, delay: 6, tilt: 0.7 },
  { a0: 4.1, r0: 560, spin: 2.9, delay: 12, tilt: 0.5 },
  { a0: 1.2, r0: 760, spin: 2.0, delay: 18, tilt: 0.8 },
  { a0: 3.4, r0: 650, spin: 2.4, delay: 9, tilt: 0.6 },
];
const CX = W / 2;
const CY = 820;

const cometPos = (c: Comet, f: number) => {
  // spiral in toward the title, then sweep out upward and fade
  const p = Math.max(0, f - c.delay) / 90;
  const inward = interpolate(p, [0, 0.75], [1, 0.08], { extrapolateRight: "clamp", easing: ease });
  const out = interpolate(p, [0.75, 1.1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) });
  const a = c.a0 + c.spin * p * Math.PI;
  const r = c.r0 * inward + 900 * out;
  return { x: CX + Math.cos(a) * r, y: CY + Math.sin(a) * r * c.tilt - out * 700, p };
};

const Comets: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <svg width={W} height={H} style={{ position: "absolute", mixBlendMode: "screen" }}>
      <defs>
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="18" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {COMETS.map((c, i) => {
        const head = cometPos(c, f);
        if (head.p <= 0 || head.p > 1.1) return null;
        const fade = interpolate(head.p, [0, 0.1, 0.9, 1.1], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const segs = [];
        const N = 34;
        for (let k = 0; k < N; k++) {
          const a = cometPos(c, f - k * 0.7);
          const b = cometPos(c, f - (k + 1) * 0.7);
          const t = k / N;
          const color = t < 0.12 ? "#fff3c4" : t < 0.4 ? "#ffab3d" : "#ff2a10";
          segs.push(
            <line key={k} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={color}
              strokeWidth={26 * (1 - t) + 2} strokeLinecap="round" opacity={(1 - t) * fade} />
          );
        }
        return <g key={i} filter="url(#glow)">{segs}</g>;
      })}
    </svg>
  );
};

// ---------- glowing ring behind the title ----------
const Ring: React.FC = () => {
  const f = useCurrentFrame();
  const r = interpolate(f, [0, 80], [120, 560], { extrapolateRight: "clamp", easing: ease });
  const o = interpolate(f, [0, 20, 80, 130], [0, 0.9, 0.55, 0], { extrapolateRight: "clamp" });
  return (
    <div style={{
      position: "absolute", left: CX - r, top: CY - r, width: r * 2, height: r * 2, borderRadius: "50%",
      boxShadow: `0 0 80px 30px rgba(255,30,10,${0.6 * o}), inset 0 0 90px 20px rgba(255,40,10,${0.7 * o})`,
      border: `6px solid rgba(255,60,30,${o})`, filter: "blur(6px)",
    }} />
  );
};

// ---------- red fluid rising from the bottom: layered silk waves ----------
const wave = (f: number, base: number, amp: number, len: number, speed: number, ph: number) => {
  let d = `M -200 ${H + 200} L -200 ${base}`;
  for (let x = -200; x <= W + 200; x += 40) {
    const y = base + Math.sin(x / len + f / speed + ph) * amp + Math.sin(x / (len * 0.47) - f / (speed * 1.7) + ph * 2) * amp * 0.35;
    d += ` L ${x} ${y.toFixed(1)}`;
  }
  return d + ` L ${W + 200} ${H + 200} Z`;
};
const Fluid: React.FC = () => {
  const f = useCurrentFrame();
  const rise = interpolate(f, [90, 210], [900, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
  return (
    <svg width={W} height={H} style={{ position: "absolute", filter: "blur(34px)", transform: `translateY(${rise}px)` }}>
      <defs>
        <linearGradient id="silk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff2a14" /><stop offset="0.35" stopColor="#d60008" /><stop offset="1" stopColor="#5a0003" />
        </linearGradient>
        <linearGradient id="silk2" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8a0004" /><stop offset="0.5" stopColor="#ff3a1c" /><stop offset="1" stopColor="#b00006" />
        </linearGradient>
      </defs>
      <path d={wave(f, 1330, 90, 260, 40, 0)} fill="url(#silk)" />
      <path d={wave(f, 1500, 120, 210, 33, 1.7)} fill="url(#silk2)" opacity={0.85} />
      {/* dark fold crossing the silk */}
      <path d={wave(f, 1450, 140, 300, 28, 3.1)} fill="#000" opacity={0.55} transform="scale(1,0.35) translate(0,2700)" />
      <path d={wave(f, 1680, 70, 180, 45, 4.4)} fill="#e0000a" opacity={0.7} />
    </svg>
  );
};

// ---------- title: lead word + swapping word, blur in/out, bloom ----------
const bloom = (c: string, k: number) =>
  `0 0 ${8 * k}px ${c}, 0 0 ${24 * k}px rgba(255,140,60,${0.55 * k}), 0 0 ${60 * k}px rgba(255,60,20,${0.45 * k})`;

const Title: React.FC<Props> = ({ lead, words }) => {
  const f = useCurrentFrame();
  const start = 55;
  const inP = interpolate(f, [start, start + 35], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
  const push = interpolate(f, [start, 330], [1.08, 0.98], { extrapolateLeft: "clamp" });
  const slot = 50;
  const swapStart = 130;
  const idx = Math.max(0, Math.min(words.length - 1, Math.floor((f - swapStart) / slot) + 1));
  const local = f < swapStart ? f - start : (f - swapStart) % slot;
  const wIn = interpolate(local, [0, 9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
  const isLast = idx === words.length - 1;
  const wOut = isLast ? 0 : interpolate(local, [slot, slot + 1], [0, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const glowPulse = 1 + 0.25 * Math.sin(f / 9);
  const endFade = interpolate(f, [300, 330], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div dir="rtl" lang="ar" style={{
      position: "absolute", top: CY - 160, width: "100%", textAlign: "center", fontFamily: SERIF,
      fontSize: 210, lineHeight: 1.2, transform: `scale(${push})`, opacity: inP * endFade,
      filter: `blur(${(1 - inP) * 24}px)`,
    }}>
      <span style={{ color: CREAM, fontWeight: 400, textShadow: bloom(CREAM, 0.7) }}>{lead} </span>
      <span style={{ display: "inline-grid", verticalAlign: "bottom" }}>
      <span style={{
        gridArea: "1 / 1", display: "inline-block", color: GOLD, fontWeight: 700,
        opacity: f < swapStart ? 1 : wIn * (1 - wOut),
        filter: `blur(${f < swapStart ? 0 : (1 - wIn) * 18 + wOut * 18}px)`,
        transform: `translateY(${f < swapStart ? 0 : (1 - wIn) * 24 - wOut * 24}px)`,
        textShadow: bloom(GOLD, 0.9 * glowPulse),
      }}>{words[f < swapStart ? 0 : idx]}</span>
      {f >= swapStart && local < 9 && idx > 0 ? (
        <span style={{ gridArea: "1 / 1", display: "inline-block", color: GOLD, fontWeight: 700,
          opacity: 1 - wIn, filter: `blur(${wIn * 18}px)`, transform: `translate(${0}px, ${-wIn * 24}px)`, textShadow: bloom(GOLD, 0.9) }}>{words[idx - 1]}</span>
      ) : null}
      </span>
    </div>
  );
};

export const GlowTitle: React.FC<Props> = (props) => {
  const { durationInFrames } = useVideoConfig();
  const f = useCurrentFrame();
  const fadeIn = interpolate(f, [0, 8], [0, 1], { extrapolateRight: "clamp" });
  const fadeOut = interpolate(f, [durationInFrames - 15, durationInFrames], [1, 0], { extrapolateLeft: "clamp" });
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", opacity: fadeIn * fadeOut }}>
      <Fluid />
      <Ring />
      <Title {...props} />
      <Comets />
      {/* vignette */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.75) 100%)" }} />
    </AbsoluteFill>
  );
};
