import { AbsoluteFill, interpolate } from "remotion";
import { EASE } from "../components/ease";
import { TransitionProps } from "./types";

// قطع بوميض أبيض على النبضة: وميض 2-4 إطارات، ثم يستقر المشهد الجديد من 1.06 إلى 1
export const flashAmount = (p: number, win: number) => {
  // win = نصف عرض النافذة بالإطارات؛ الذروة عند الحد بالضبط
  const fr = (p - 0.5) * 2 * win;
  return interpolate(fr, [-2, 0, 3], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
};

export const FlashCut: React.FC<TransitionProps & { win: number }> = ({ p, side, children, win }) => {
  const flash = flashAmount(p, win);
  if (side === "out") {
    if (p >= 0.5) return null;
    return (
      <AbsoluteFill>
        <AbsoluteFill style={{ filter: `brightness(${1 + flash * 0.6})` }}>{children}</AbsoluteFill>
        <AbsoluteFill style={{ background: "#FFFFFF", opacity: flash }} />
      </AbsoluteFill>
    );
  }
  if (p < 0.5) return null;
  const e = EASE((p - 0.5) * 2);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${1.06 - 0.06 * e})`, filter: `brightness(${1 + (1 - e) * 0.5})`, transformOrigin: "50% 42.7%" }}>{children}</AbsoluteFill>
      <AbsoluteFill style={{ background: "#FFFFFF", opacity: flash }} />
    </AbsoluteFill>
  );
};
