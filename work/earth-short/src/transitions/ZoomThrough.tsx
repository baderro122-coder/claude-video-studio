import { AbsoluteFill, interpolate } from "remotion";
import { EASE } from "../components/ease";
import { TransitionProps } from "./types";

// الكاميرا تخترق الهالة: المشهد الخارج يتضخّم ويغيب في وهج، والداخل يستقر من التضخّم
export const ZoomThrough: React.FC<TransitionProps> = ({ p, side, children, tint = "#7FD4FF" }) => {
  if (side === "out") {
    if (p >= 0.5) return null;
    const e = EASE(p * 2);
    return (
      <AbsoluteFill style={{ transform: `scale(${1 + 1.6 * e * e})`, filter: `blur(${e * 16}px) brightness(${1 + e * 0.8})`, transformOrigin: "50% 42.7%" }}>
        {children}
        <ZoomGlow amount={e} tint={tint} />
      </AbsoluteFill>
    );
  }
  if (p < 0.5) return null;
  const e = EASE((p - 0.5) * 2);
  const glow = interpolate(p, [0.5, 1], [1, 0]);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${1.45 - 0.45 * e})`, filter: `blur(${(1 - e) * 12}px)`, transformOrigin: "50% 42.7%" }}>
        {children}
      </AbsoluteFill>
      <ZoomGlow amount={glow} tint={tint} />
    </AbsoluteFill>
  );
};

// وهج الاختراق (يُرسم فوق المشهد الخارج أيضاً قبل الحد)
export const ZoomGlow: React.FC<{ amount: number; tint: string }> = ({ amount, tint }) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(circle at 50% 42.7%, rgba(255,255,255,${0.95 * amount}) 0%, ${tint} 38%, rgba(5,7,15,0) 100%)`,
      opacity: Math.min(1, amount * 1.1),
      mixBlendMode: "screen",
    }}
  />
);
