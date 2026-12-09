import { AbsoluteFill, interpolate, spring } from "remotion";
import { SceneProps } from "../EarthShort";
import { World, orbitCam } from "../three/World";
import { Planet } from "../three/Planet";
import { Stars } from "../three/Stars";
import { ArabicCaption } from "../components/ArabicCaption";
import { mv } from "../components/ease";
import { FPS, HOOK_FLASH } from "../timing";

const SUN: [number, number, number] = [0.85, 0.2, 0.5];

// خطّاف: سواد ← وميض أبيض على النبضة ← اقتحام سريع نحو الأرض
export const Scene1Hook: React.FC<SceneProps> = ({ f, g }) => {
  const punch = spring({ frame: f - HOOK_FLASH, fps: FPS, config: { damping: 18, stiffness: 140, mass: 0.7 } });
  const d = interpolate(punch, [0, 1], [18, 7.0]) - mv(f, [35, 76], [0, 0.6]) - mv(f, [76, 104], [0, 4.6]);
  const cam = orbitCam(d, 0.15 + mv(f, [0, 90], [0, 0.18]), 0.12);
  const black = f < 8 ? 1 : 0;
  const flash = interpolate(f, [8, HOOK_FLASH, 24], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <World cam={cam}>
        <Stars time={g / 30} />
        <Planet g={g} sunDir={SUN} />
      </World>
      <ArabicCaption text="أنت تتحرك الآن بسرعة [107000] كم/ساعة" f={f} start={17} outStart={78} />
      <AbsoluteFill style={{ background: "#000", opacity: black }} />
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
    </AbsoluteFill>
  );
};
