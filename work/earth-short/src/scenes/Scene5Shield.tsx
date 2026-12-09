import { AbsoluteFill } from "remotion";
import { SceneProps } from "../EarthShort";
import { World, orbitCam, distForPx } from "../three/World";
import { Planet } from "../three/Planet";
import { Stars } from "../three/Stars";
import { FieldLines, SolarWind, BowShock } from "../three/Magnetosphere";
import { ArabicCaption } from "../components/ArabicCaption";
import { mv } from "../components/ease";
import { dur } from "../timing";

const D = dur(4);
const SUN: [number, number, number] = [-1, 0.12, 0.25];

// رياح شمسية تصطدم بالدرع المغناطيسي فتنحرف حول الأرض
export const Scene5Shield: React.FC<SceneProps> = ({ f, g }) => {
  const d = mv(f, [-15, D - 12], [distForPx(120), distForPx(140)]) - mv(f, [D - 12, D + 15], [0, 14]);
  const cam = orbitCam(d, mv(f, [-15, D], [-0.28, 0.12]), mv(f, [-15, D], [0.32, 0.14]));
  const lines = mv(f, [0, 40], [0.25, 1]);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(circle at -12% 42%, rgba(255,190,90,0.55) 0%, rgba(255,120,40,0.18) 22%, rgba(5,7,15,0) 48%)" }} />
      <World cam={cam}>
        <Stars time={g / 30} />
        <SolarWind frame={g} alpha={mv(f, [-10, 20], [0.3, 1])} />
        <BowShock time={g / 30} alpha={mv(f, [10, 60], [0, 1])} />
        <FieldLines time={g / 30} alpha={lines} />
        <Planet g={g} sunDir={SUN} />
      </World>
      <ArabicCaption text="درع مغناطيسي يحميها من الرياح الشمسية" f={f} start={20} outStart={D - 22} />
    </AbsoluteFill>
  );
};
