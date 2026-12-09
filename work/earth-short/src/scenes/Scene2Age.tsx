import { AbsoluteFill } from "remotion";
import { SceneProps } from "../EarthShort";
import { World, orbitCam } from "../three/World";
import { Planet } from "../three/Planet";
import { Stars } from "../three/Stars";
import { ArabicCaption } from "../components/ArabicCaption";
import { mv } from "../components/ease";
import { dur } from "../timing";

const SUN: [number, number, number] = [0.85, 0.2, 0.5];
const D = dur(1);

// Dolly ناعم حول الأرض: الكاميرا تدور فتنكشف حافة النهار والليل
export const Scene2Age: React.FC<SceneProps> = ({ f, g }) => {
  const cam = orbitCam(mv(f, [-12, D], [7.6, 6.5]), mv(f, [-12, D + 8], [0.2, 1.35]), mv(f, [-12, D], [0.2, 0.04]));
  return (
    <AbsoluteFill>
      <World cam={cam}>
        <Stars time={g / 30} />
        <Planet g={g} sunDir={SUN} />
      </World>
      <ArabicCaption text="عمرها نحو [4.54] مليار سنة" f={f} start={15} outStart={D - 14} />
    </AbsoluteFill>
  );
};
