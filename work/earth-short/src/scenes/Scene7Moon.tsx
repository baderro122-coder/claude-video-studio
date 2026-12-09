import { AbsoluteFill, interpolate } from "remotion";
import { SceneProps } from "../EarthShort";
import { DeepSpace, earthScreen } from "../three/DeepSpace";
import { ArabicCaption } from "../components/ArabicCaption";
import { EASE, mv } from "../components/ease";
import { dur } from "../timing";

const D = dur(6);
const BEAM = [128, 196]; // شعاع الضوء من الشمس حتى الأرض

// الكاميرا ترجع للخلف فيظهر القمر، ثم شعاع ضوء ينطلق من الشمس
export const Scene7Moon: React.FC<SceneProps> = ({ f, g }) => {
  const e = earthScreen(g);
  const t = interpolate(f, BEAM, [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const head = EASE(t);
  const sx = -80, sy = 690;
  const hx = sx + (e.x - sx) * head, hy = sy + (e.y - sy) * head;
  const tail = EASE(Math.max(0, t - 0.25) / 0.75);
  const tx = sx + (e.x - sx) * tail, ty = sy + (e.y - sy) * tail;
  const hit = interpolate(f, [BEAM[1], BEAM[1] + 24], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * (f >= BEAM[1] ? 1 : 0);
  return (
    <DeepSpace g={g} sunGlow={mv(f, [0, 60], [0.4, 1])}>
      <AbsoluteFill>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <linearGradient id="beam" gradientUnits="userSpaceOnUse" x1={tx} y1={ty} x2={hx} y2={hy}>
              <stop offset="0" stopColor="#FFE6B0" stopOpacity={0} />
              <stop offset="1" stopColor="#FFF6DD" stopOpacity={1} />
            </linearGradient>
          </defs>
          {t > 0 && t < 1 && (
            <g>
              <line x1={tx} y1={ty} x2={hx} y2={hy} stroke="#FFD27A" strokeWidth={16} opacity={0.35} style={{ filter: "blur(8px)" }} />
              <line x1={tx} y1={ty} x2={hx} y2={hy} stroke="url(#beam)" strokeWidth={5} />
              <circle cx={hx} cy={hy} r={10} fill="#FFF8E8" style={{ filter: "blur(2px)" }} />
            </g>
          )}
          {hit > 0 && <circle cx={e.x} cy={e.y} r={e.r + 18 + (1 - hit) * 70} fill="none" stroke="#FFE9B8" strokeWidth={4 * hit} opacity={hit} />}
        </svg>
        <ArabicCaption text="القمر يبعد نحو [384400] كم" f={f} start={48} outStart={110} />
        <ArabicCaption text="وضوء الشمس يصلنا بعد [8] دقائق و[20] ثانية تقريباً" f={f} start={126} outStart={D - 14} />
      </AbsoluteFill>
    </DeepSpace>
  );
};
