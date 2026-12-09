import { AbsoluteFill, interpolate } from "remotion";
import { World, orbitCam, project, pxRadius, Cam } from "./World";
import { Planet } from "./Planet";
import { Stars } from "./Stars";
import { Moon } from "./Moon";
import { EASE, mv } from "../components/ease";
import { SCENES } from "../timing";

// لقطة واحدة متصلة للمشاهد 7 → 9: سحب للخلف مستمر بلا قطع (حركتان متداخلتان بالمنحنى نفسه)
const G0 = SCENES[6].from; // 1230
const G1 = SCENES[7].to; // 1680
const D0 = 6.0;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const deepDist = (g: number) => {
  const a = Math.log(26 / D0) * EASE(clamp01((g - G0) / 180));
  const b = Math.log(900 / 26) * EASE(clamp01((g - (G0 + 70)) / (G1 - G0 - 70)));
  return D0 * Math.exp(a + b) * (1 + 0.12 * mv(g, [G1, SCENES[8].to], [0, 1]));
};
export const deepCam = (g: number): Cam => orbitCam(deepDist(g), mv(g, [G0, SCENES[8].to], [0.6, 0.92]), mv(g, [G0, SCENES[8].to], [0.16, 0.08]), 140);

const RIGHT = [Math.cos(0.75), 0, -Math.sin(0.75)];
const TOCAM = [Math.sin(0.75), 0, Math.cos(0.75)];
export const MOON_POS: [number, number, number] = [-3.0 * RIGHT[0] - 1.5 * TOCAM[0], 1.45, -3.0 * RIGHT[2] - 1.5 * TOCAM[2]];
const n = (v: number[]) => { const l = Math.hypot(...v); return v.map((x) => x / l) as [number, number, number]; };
export const DEEP_SUN = n([-0.8 * RIGHT[0] + 0.55 * TOCAM[0], 0.14, -0.8 * RIGHT[2] + 0.55 * TOCAM[2]]);

export const earthScreen = (g: number) => {
  const cam = deepCam(g);
  const c = project(cam, [0, 0, 0]);
  return { ...c, r: pxRadius(deepDist(g)) };
};

export const DeepSpace: React.FC<{ g: number; children?: React.ReactNode; sunGlow?: number }> = ({ g, children, sunGlow = 0 }) => {
  const cam = deepCam(g);
  const e = earthScreen(g);
  const dot = interpolate(e.r, [3, 9], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(circle at -18% 36%, rgba(255,214,150,${0.6 * sunGlow}) 0%, rgba(255,150,60,${0.2 * sunGlow}) 20%, rgba(5,7,15,0) 45%)` }} />
      <World cam={cam}>
        <group position={cam.pos}>
          <Stars time={g / 30} />
        </group>
        <Planet g={g} sunDir={DEEP_SUN} />
        <Moon position={MOON_POS} radius={0.273} sunDir={DEEP_SUN} />
      </World>
      {dot > 0 && (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <radialGradient id="dotGlow">
              <stop offset="0" stopColor="#CFEFFF" stopOpacity={0.9} />
              <stop offset="0.25" stopColor="#7FD4FF" stopOpacity={0.45} />
              <stop offset="1" stopColor="#7FD4FF" stopOpacity={0} />
            </radialGradient>
          </defs>
          <circle cx={e.x} cy={e.y} r={34} fill="url(#dotGlow)" opacity={dot} />
          <circle cx={e.x} cy={e.y} r={Math.max(e.r, 4.5)} fill="#A9DDFF" opacity={dot} />
        </svg>
      )}
      {children}
    </AbsoluteFill>
  );
};
