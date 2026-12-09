import { AbsoluteFill, interpolate } from "remotion";
import { SceneProps } from "../EarthShort";
import { World, orbitCam, distForPx } from "../three/World";
import { Planet } from "../three/Planet";
import { Stars } from "../three/Stars";
import { ArabicCaption } from "../components/ArabicCaption";
import { EASE, mv } from "../components/ease";
import { dur, SFX, SCENES } from "../timing";
import { MATCH_R, S3_END_SUN, sunAngle3 } from "./Scene3Terminator";

const D = dur(3);
const IMPACT = SFX.drop - SCENES[3].from; // 75
const CX = 540, CY = 820;
const EARTH_R = 330;

// شكل قطرة: k=0 دائرة، k=1 قطرة مدببة من الأعلى
const dropPath = (cx: number, cy: number, R: number, k: number) => {
  const tipY = cy - R - k * R * 1.35;
  return `M ${cx} ${tipY} C ${cx + R * 0.55} ${cy - R - k * R * 0.35}, ${cx + R} ${cy - R * 0.55}, ${cx + R} ${cy} A ${R} ${R} 0 0 1 ${cx - R} ${cy} C ${cx - R} ${cy - R * 0.55}, ${cx - R * 0.55} ${cy - R - k * R * 0.35}, ${cx} ${tipY} Z`;
};

// القطرة تسقط فتتحول إلى أمواج تملأ الكرة، والعدّاد يصعد إلى 71%
export const Scene4Water: React.FC<SceneProps> = ({ f, g }) => {
  const sun = S3_END_SUN(mv(f, [10, 60], [sunAngle3(dur(2)), 0.55]));
  const cam = orbitCam(distForPx(EARTH_R), mv(f, [0, D], [0.0, 0.35]), 0.05);
  // ١) الدائرة تنكمش وتصعد، ٢) تسقط متسارعة (النصف الأول من المنحنى = تسارع)
  const shrink = mv(f, [10, 48], [0, 1]);
  const fallT = interpolate(f, [48, IMPACT], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const fall = EASE(fallT * 0.5) * 2;
  const R = interpolate(shrink, [0, 1], [MATCH_R, 40]) - fall * 12;
  const cy = interpolate(shrink, [0, 1], [CY, 360]) + fall * (CY - 360);
  const k = mv(f, [14, 44], [0, 1]) * (1 + fall * 0.6);
  const dropVisible = f < IMPACT;
  const earthFade = mv(f, [16, 50], [0, 1]);
  // الامتلاء من نقطة الاصطدام
  const fillR = mv(f, [IMPACT + 1, IMPACT + 44], [0, 3.4]);
  const ring = interpolate(f, [IMPACT, IMPACT + 34], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const camDir = (() => { const p = cam.pos; const l = Math.hypot(...p); return [p[0] / l, p[1] / l, p[2] / l] as [number, number, number]; })();
  return (
    <AbsoluteFill>
      <World cam={cam}>
        <Stars time={g / 30} />
        <Planet g={g} sunDir={sun} fade={earthFade} fillR={f < IMPACT ? 0 : fillR} fillDir={camDir} clouds={mv(f, [IMPACT + 20, IMPACT + 70], [0, 1])} cityLights={0.6} />
      </World>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id="dropG" cx={0.62 + 0.3 * (1 - shrink)} cy="0.42" r={0.75 + 0.25 * shrink}>
            <stop offset="0" stopColor="#CFEFFF" />
            <stop offset="0.3" stopColor="#4FA3F0" />
            <stop offset={0.55 + 0.25 * shrink} stopColor="#1E6FD9" />
            <stop offset="1" stopColor={shrink < 0.5 ? "#06142E" : "#0B2F6B"} />
          </radialGradient>
          <linearGradient id="dropShade" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#020611" stopOpacity={0.97} />
            <stop offset="0.5" stopColor="#020611" stopOpacity={0.85} />
            <stop offset="0.72" stopColor="#020611" stopOpacity={0} />
          </linearGradient>
          <clipPath id="disk"><circle cx={CX} cy={CY} r={EARTH_R} /></clipPath>
        </defs>
        {dropVisible && (
          <g>
            <path d={dropPath(CX, cy, R, k)} fill="url(#dropG)" />
            <path d={dropPath(CX, cy, R, k)} fill="url(#dropShade)" opacity={1 - mv(f, [6, 40], [0, 1])} />
            <ellipse cx={CX + R * 0.38} cy={cy - R * 0.3} rx={R * 0.16} ry={R * 0.24} fill="#fff" opacity={0.75} transform={`rotate(-30 ${CX + R * 0.38} ${cy - R * 0.3})`} />
            <path d={dropPath(CX, cy, R, k)} fill="none" stroke="#9FE0FF" strokeWidth={Math.max(1.5, R * 0.02)} opacity={0.6} />
          </g>
        )}
        {f >= IMPACT && ring < 1 && (
          <g clipPath="url(#disk)">
            {[0, 0.18, 0.36].map((o, i) => {
              const r = Math.max(0, (ring - o) / (1 - o));
              if (r <= 0) return null;
              return <circle key={i} cx={CX} cy={CY} r={10 + r * EARTH_R * 1.1} fill="none" stroke="#DFF6FF" strokeWidth={6 * (1 - r) + 1} opacity={(1 - r) * 0.85} />;
            })}
          </g>
        )}
        {f >= IMPACT && f < IMPACT + 14 && (
          <g>
            {Array.from({ length: 9 }).map((_, i) => {
              const a = -Math.PI / 2 + (i - 4) * 0.33;
              const t = (f - IMPACT) / 14;
              const dist = 70 * EASE(Math.min(1, t * 1.4));
              return <circle key={i} cx={CX + Math.cos(a) * dist} cy={CY + Math.sin(a) * dist + 60 * t * t} r={7 * (1 - t)} fill="#BFE8FF" />;
            })}
          </g>
        )}
      </svg>
      <ArabicCaption text="[71%] من سطحها ماء" f={f} start={IMPACT + 5} outStart={D - 14} size={86} />
    </AbsoluteFill>
  );
};
