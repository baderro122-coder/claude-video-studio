import { AbsoluteFill } from "remotion";
import { SceneProps } from "../EarthShort";
import { World, orbitCam, distForPx } from "../three/World";
import { Planet } from "../three/Planet";
import { Stars } from "../three/Stars";
import { ArabicCaption } from "../components/ArabicCaption";
import { mv } from "../components/ease";
import { dur } from "../timing";

const D = dur(2);
export const MATCH_R = 300; // نصف قطر الدائرة المشتركة مع قطرة المشهد 4 (بعد تقريب 1.04)
export const S3_END_SUN = (a: number): [number, number, number] => [Math.sin(a), 0.18, Math.cos(a)];
export const sunAngle3 = (f: number) => mv(f, [-10, D], [1.45, 1.72]);

// لقطة قريبة: خط الليل والنهار يزحف وأضواء المدن تشتعل، ثم سحب للخلف حتى تصبح دائرة
export const Scene3Terminator: React.FC<SceneProps> = ({ f, g }) => {
  const dEnd = distForPx(MATCH_R / 1.04);
  const pull = mv(f, [186, D], [0, 1]);
  const d = 2.25 + (dEnd - 2.25) * pull * pull;
  const up = -980 + (140 + 980) * mv(f, [186, D], [0, 1]);
  const cam = orbitCam(d, 0.0, mv(f, [0, D], [0.16, 0.0]), up);
  const sun = S3_END_SUN(sunAngle3(f));
  return (
    <AbsoluteFill>
      <World cam={cam}>
        <Stars time={g / 30} />
        <Planet g={g} sunDir={sun} cityLights={mv(f, [10, 150], [0.15, 1])} />
      </World>
      <ArabicCaption text="تدور حول نفسها بسرعة نحو [1670] كم/ساعة عند خط الاستواء" f={f} start={20} outStart={176} y={1330} />
    </AbsoluteFill>
  );
};
