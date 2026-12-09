import { AbsoluteFill } from "remotion";
import { EASE } from "../components/ease";
import { WIDTH, HEIGHT } from "../timing";
import { TransitionProps } from "./types";

// مسح موجي: حافة متموّجة تصعد من الأسفل وتكشف المشهد التالي، مع خط زبد
const edgeY = (x: number, p: number) => {
  const e = EASE(p);
  const base = HEIGHT * (1.08 - 1.25 * e);
  const amp = 55 * Math.sin(Math.PI * p);
  return base + amp * Math.sin((x / WIDTH) * Math.PI * 3 + p * 9) + amp * 0.4 * Math.sin((x / WIDTH) * Math.PI * 7 - p * 13);
};

export const WaveWipe: React.FC<TransitionProps> = ({ p, side, children }) => {
  if (side === "out") return <AbsoluteFill>{children}</AbsoluteFill>;
  const N = 48;
  const pts: string[] = [];
  for (let i = 0; i <= N; i++) { const x = (i / N) * WIDTH; pts.push(`${x}px ${edgeY(x, p)}px`); }
  const clip = `polygon(${pts.join(",")}, ${WIDTH}px ${HEIGHT + 200}px, 0px ${HEIGHT + 200}px)`;
  const d = pts.map((s, i) => `${i ? "L" : "M"}${s.replace(/px/g, "")}`).join(" ");
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: clip }}>{children}</AbsoluteFill>
      <svg width={WIDTH} height={HEIGHT} style={{ position: "absolute", inset: 0 }}>
        <path d={d} fill="none" stroke="#7FD4FF" strokeWidth={10} opacity={0.35} style={{ filter: "blur(6px)" }} />
        <path d={d} fill="none" stroke="#EAF8FF" strokeWidth={3} opacity={0.9} />
      </svg>
    </AbsoluteFill>
  );
};
