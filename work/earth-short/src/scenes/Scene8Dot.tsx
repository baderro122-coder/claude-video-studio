import { AbsoluteFill } from "remotion";
import { SceneProps } from "../EarthShort";
import { DeepSpace, earthScreen } from "../three/DeepSpace";
import { ArabicCaption } from "../components/ArabicCaption";
import { mv } from "../components/ease";
import { dur } from "../timing";

const D = dur(7);

// ابتعاد هائل حتى تصبح الأرض نقطة زرقاء صغيرة بين النجوم
export const Scene8Dot: React.FC<SceneProps> = ({ f, g }) => {
  const e = earthScreen(g);
  const ring = mv(f, [70, 100], [0, 1]) * (1 - mv(f, [D - 24, D - 6], [0, 1]));
  return (
    <DeepSpace g={g} sunGlow={1 - mv(f, [0, 90], [0, 1])}>
      <AbsoluteFill>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <circle cx={e.x} cy={e.y} r={70 - 22 * ring} fill="none" stroke="#7FD4FF" strokeWidth={2.5} opacity={ring * 0.8} strokeDasharray="6 10" />
        </svg>
        <ArabicCaption text="كل ما تعرفه… على هذه النقطة" f={f} start={62} outStart={D - 22} />
      </AbsoluteFill>
    </DeepSpace>
  );
};
