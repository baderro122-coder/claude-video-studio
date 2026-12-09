import { AbsoluteFill, interpolate } from "remotion";
import { TransitionProps } from "./types";

// قطع مطابق: الشكل نفسه (دائرة) في المكان نفسه — الأرض ← قطرة ماء — مع لمعة خفيفة
export const MatchCut: React.FC<TransitionProps> = ({ p, side, children }) => {
  if (side === "out") return p < 0.5 ? <AbsoluteFill>{children}</AbsoluteFill> : null;
  if (p < 0.5) return null;
  const glint = interpolate(p, [0.5, 1], [0.35, 0], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      {children}
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 42.7%, rgba(190,230,255,${glint}) 0%, rgba(190,230,255,0) 45%)` }} />
    </AbsoluteFill>
  );
};
