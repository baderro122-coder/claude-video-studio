import { AbsoluteFill, spring } from "remotion";
import { SceneProps } from "../EarthShort";
import { World, orbitCam, distForPx, project } from "../three/World";
import { Earth } from "../three/Earth";
import { Atmosphere } from "../three/Atmosphere";
import { Stars } from "../three/Stars";
import { CutFaces, LAYERS } from "../three/CrossSection";
import { spinAt } from "../three/Planet";
import { ArabicCaption, FONT } from "../components/ArabicCaption";
import { mv, SPRING } from "../components/ease";
import { dur, FPS, BEAT, C } from "../timing";

const D = dur(5);
const SUN: [number, number, number] = [0.9, 0.5, 0.6];
const REVEAL = [18, 40, 62, 84]; // قشرة ← وشاح ← لب خارجي ← لب داخلي

type Lbl = { text: string; p: [number, number, number]; at: [number, number] };
const pt = (face: "x" | "z", r: number, a: number): [number, number, number] =>
  face === "z" ? [r * Math.cos(a), r * Math.sin(a), 0] : [0, r * Math.sin(a), r * Math.cos(a)];

// مقطع عرضي للطبقات: قشرة ← وشاح ← لب خارجي ← لب داخلي متوهج
export const Scene6Core: React.FC<SceneProps> = ({ f, g }) => {
  const cam = orbitCam(mv(f, [-12, D], [distForPx(345), distForPx(330)]), Math.PI / 4 + mv(f, [-12, D], [-0.1, 0.1]), mv(f, [-12, D], [0.42, 0.34]), 60);
  const reveal = REVEAL.reduce((acc, r) => acc + mv(f, [r, r + 16], [0, 1]), 0);
  const beatPh = (((g % BEAT) + BEAT) % BEAT) / BEAT;
  const pulse = Math.exp(-beatPh * 5) * mv(f, [REVEAL[3], REVEAL[3] + 20], [0, 1]);
  const labels: Lbl[] = [
    { text: "القشرة", p: pt("z", 0.985, 0.95), at: [800, 330] },
    { text: "الوشاح", p: pt("x", 0.78, 0.75), at: [270, 330] },
    { text: "اللب الخارجي", p: pt("z", 0.37, 0.55), at: [800, 455] },
    { text: "اللب الداخلي", p: pt("x", LAYERS.inner * 0.45, 0.4), at: [270, 455] },
  ];
  return (
    <AbsoluteFill>
      <World cam={cam}>
        <Stars time={g / 30} />
        <Earth spin={spinAt(g)} sunDir={SUN} cut={1} cityLights={0.3} />
        <CutFaces time={g / 30} reveal={reveal} pulse={pulse} />
        <Atmosphere sunDir={SUN} intensity={0.8} />
      </World>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {labels.map((l, i) => {
          const s = spring({ frame: f - REVEAL[i], fps: FPS, config: SPRING });
          if (s <= 0.001) return null;
          const q = project(cam, l.p);
          const sx = l.at[0], sy = l.at[1] + 34;
          const ex = sx + (q.x - sx) * s, ey = sy + (q.y - sy) * s;
          return (
            <g key={i} opacity={Math.min(1, s)}>
              <line x1={sx} y1={sy} x2={ex} y2={ey} stroke="#FFFFFF" strokeWidth={3} opacity={0.85} />
              <circle cx={ex} cy={ey} r={8 * s} fill={i >= 2 ? C.core : "#fff"} stroke="#fff" strokeWidth={2} />
              <circle cx={sx} cy={sy} r={5} fill="#fff" />
            </g>
          );
        })}
      </svg>
      {labels.map((l, i) => {
        const s = spring({ frame: f - REVEAL[i], fps: FPS, config: SPRING });
        return (
          <div key={i} dir="rtl" lang="ar" style={{ position: "absolute", left: l.at[0] - 200, width: 400, top: l.at[1] - 34, textAlign: "center", fontFamily: FONT, fontWeight: 700, fontSize: 48, color: i >= 2 ? "#FFB27A" : "#fff", opacity: Math.min(1, s), transform: `translateY(${(1 - s) * 24}px)`, filter: `blur(${(1 - Math.min(1, s)) * 8}px)`, textShadow: "0 2px 8px rgba(0,0,0,0.7)" }}>
            {l.text}
          </div>
        );
      })}
      <ArabicCaption text="حرارة اللب نحو [5000]–[6000]°م… قريبة من حرارة سطح الشمس" f={f} start={104} outStart={D - 16} y={1395} size={70} />
    </AbsoluteFill>
  );
};
