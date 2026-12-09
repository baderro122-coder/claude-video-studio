import React from "react";
import { Easing, interpolate, random, spring, staticFile } from "remotion";
import { loadFont } from "@remotion/fonts";

export const FONT = "Cairo";
loadFont({ family: FONT, url: staticFile("fonts/cairo-arabic-400-normal.woff2"), weight: "400" });
loadFont({ family: FONT, url: staticFile("fonts/cairo-arabic-800-normal.woff2"), weight: "800" });

export const W = 1080;
export const H = 1920;
export const FPS = 30;

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const outE = Easing.bezier(0.16, 1, 0.3, 1);
export const inOutE = Easing.bezier(0.65, 0, 0.35, 1);
export const inE = Easing.bezier(0.55, 0, 1, 0.45);

export const lerp = (f: number, a: number, b: number, from: number, to: number, ease = inOutE) =>
  interpolate(f, [a, b], [from, to], { ...clamp, easing: ease });

export const ar = (n: number | string) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[Number(d)]);
export const rnd = (seed: string | number) => random(seed);
export const sp = (f: number, damping = 14, mass = 0.7, stiffness = 120) =>
  spring({ frame: f, fps: FPS, config: { damping, mass, stiffness } });

/* القطرة: دائرة + غطاء مدبب. round=1 تصبح دائرة كاملة (للقطع المطابق مع الشمس) */
export const Drop: React.FC<{
  id: string; x: number; y: number; s?: number; sx?: number; sy?: number; rot?: number;
  round?: number; c1?: string; c2?: string; glow?: number; opacity?: number;
}> = ({ id, x, y, s = 1, sx = 1, sy = 1, rot = 0, round = 0, c1 = "#bff3ff", c2 = "#1c8fd6", glow = 0, opacity = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s * sx} ${s * sy})`} opacity={opacity}>
    <defs>
      <radialGradient id={`dg-${id}`} cx="-12" cy="0" r="80" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor={c1} />
        <stop offset="1" stopColor={c2} />
      </radialGradient>
    </defs>
    {glow > 0 && <circle cx={0} cy={20} r={70} fill={c1} opacity={0.25 * glow} style={{ filter: "blur(18px)" }} />}
    <g transform={`translate(0 20) scale(1 ${1 - round}) translate(0 -20)`}>
      <path d="M0,-62 C14,-36 38,-6 44.5,14 L-44.5,14 C-38,-6 -14,-36 0,-62Z" fill={`url(#dg-${id})`} />
    </g>
    <circle cx={0} cy={20} r={45} fill={`url(#dg-${id})`} />
    <ellipse cx={-16} cy={6 - 20 * (1 - round)} rx={7} ry={14 + 2 * round} fill="#fff" opacity={0.75 * (1 - round * 0.8)} transform="rotate(25)" />
    <ellipse cx={20} cy={44} rx={12} ry={5} fill="#fff" opacity={0.18 * (1 - round)} />
  </g>
);

/* نص عربي حركي: كلمة كلمة، لا حرفًا حرفًا */
export const Words: React.FC<{
  text: string; f: number; start: number; y: number; size: number; color?: string;
  weight?: number; stagger?: number; out?: number; shadow?: boolean; maxW?: number;
}> = ({ text, f, start, y, size, color = "#fff", weight = 800, stagger = 5, out, shadow = true, maxW = 940 }) => {
  const words = text.split(" ");
  const o = out === undefined ? 1 : lerp(f, out, out + 10, 1, 0);
  const oy = out === undefined ? 0 : lerp(f, out, out + 10, 0, -40);
  return (
    <div dir="rtl" lang="ar" style={{
      position: "absolute", top: y, left: (W - maxW) / 2, width: maxW, textAlign: "center",
      fontFamily: FONT, fontWeight: weight, fontSize: size, lineHeight: 1.35, color,
      opacity: o, transform: `translateY(${oy}px)`,
      textShadow: shadow ? "0 6px 30px rgba(0,0,0,.35)" : undefined,
    }}>
      {words.map((w, i) => {
        const s = sp(f - start - i * stagger, 13, 0.7, 140);
        return (
          <span key={i} style={{
            display: "inline-block", margin: `0 ${size * 0.12}px`, opacity: Math.min(1, s * 1.4),
            transform: `translateY(${(1 - s) * size * 0.7}px) scale(${0.8 + 0.2 * s})`,
            filter: `blur(${Math.max(0, (1 - s) * 10)}px)`,
          }}>{w}</span>
        );
      })}
    </div>
  );
};

/* عنوان الفصل: رقم في دائرة + اسم + خط يُرسم */
export const Chapter: React.FC<{ n: number; title: string; f: number; start: number; color?: string; out?: number }> = ({ n, title, f, start, color = "#fff", out }) => {
  const s = sp(f - start, 15, 0.8);
  const line = lerp(f, start + 6, start + 26, 0, 1, outE);
  const o = out === undefined ? 1 : lerp(f, out, out + 10, 1, 0);
  return (
    <div dir="rtl" lang="ar" style={{ position: "absolute", top: 150, right: 90, fontFamily: FONT, color, opacity: o * Math.min(1, s * 1.5) }}>
      <div style={{ display: "flex", alignItems: "center", gap: 22, transform: `translateX(${(1 - s) * -60}px)` }}>
        <div style={{ width: 78, height: 78, borderRadius: 39, border: `3px solid ${color}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40, fontWeight: 800 }}>{ar(n)}</div>
        <div style={{ fontSize: 58, fontWeight: 800 }}>{title}</div>
      </div>
      <div style={{ height: 4, marginTop: 14, width: 300 * line, background: color, borderRadius: 2, opacity: 0.8 }} />
    </div>
  );
};

/* غيمة من دوائر */
export const Cloud: React.FC<{ x: number; y: number; s: number; fill?: string; opacity?: number; blur?: number }> = ({ x, y, s, fill = "#fff", opacity = 1, blur = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity} style={blur ? { filter: `blur(${blur}px)` } : undefined}>
    <ellipse cx={0} cy={30} rx={150} ry={42} fill={fill} />
    <circle cx={-80} cy={10} r={52} fill={fill} />
    <circle cx={-15} cy={-20} r={72} fill={fill} />
    <circle cx={65} cy={0} r={56} fill={fill} />
    <circle cx={115} cy={22} r={36} fill={fill} />
  </g>
);

/* مسار ناعم (كاتمول-روم) مع عيّنات للحركة على المسار */
export const sampleCurve = (pts: number[][], n: number) => {
  const out: number[][] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    const steps = Math.ceil(n / (pts.length - 1));
    for (let k = 0; k < steps; k++) {
      const t = k / steps, t2 = t * t, t3 = t2 * t;
      const c = (a: number, b: number, cc: number, d: number) =>
        0.5 * (2 * b + (-a + cc) * t + (2 * a - 5 * b + 4 * cc - d) * t2 + (-a + 3 * b - 3 * cc + d) * t3);
      out.push([c(p0[0], p1[0], p2[0], p3[0]), c(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
};
