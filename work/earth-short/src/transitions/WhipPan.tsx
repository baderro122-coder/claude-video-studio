import { AbsoluteFill } from "remotion";
import { EASE } from "../components/ease";
import { WIDTH } from "../timing";
import { TransitionProps } from "./types";

// سحبة أفقية سريعة مع ضبابية حركة أفقية فقط (SVG feGaussianBlur على المحور X)
export const WhipPan: React.FC<TransitionProps> = ({ p, side, children }) => {
  const e = EASE(p);
  const blur = Math.sin(Math.PI * p) * 70;
  const ov = 130 * Math.sin(Math.PI * p); // تداخل الحافتين حتى لا تظهر فجوة
  const x = side === "out" ? -WIDTH * e + ov : WIDTH * (1 - e) - ov;
  const id = `whip-${side}`;
  return (
    <AbsoluteFill style={{ transform: `translateX(${x}px)` }}>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id={id} x="-20%" y="0" width="140%" height="100%">
          <feGaussianBlur stdDeviation={`${blur} 0`} />
        </filter>
      </svg>
      <AbsoluteFill style={{ filter: blur > 0.5 ? `url(#${id})` : undefined }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};
