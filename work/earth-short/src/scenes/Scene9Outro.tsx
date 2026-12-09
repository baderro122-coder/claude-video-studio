import { AbsoluteFill, interpolate, spring } from "remotion";
import { SceneProps } from "../EarthShort";
import { DeepSpace, earthScreen } from "../three/DeepSpace";
import { ArabicCaption } from "../components/ArabicCaption";
import { FPS } from "../timing";

// النقطة تنبض مرة واحدة، والنص يظهر كلمة كلمة — آخر إطار يصلح صورة مصغّرة
export const Scene9Outro: React.FC<SceneProps> = ({ f, g }) => {
  const e = earthScreen(g);
  const pulse = spring({ frame: f - 2, fps: FPS, config: { damping: 14, stiffness: 120, mass: 0.6 } });
  const swell = Math.sin(Math.min(1, pulse) * Math.PI);
  const ring = interpolate(f, [2, 40], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <DeepSpace g={g}>
      <AbsoluteFill>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <radialGradient id="pulseG">
              <stop offset="0" stopColor="#E6F7FF" stopOpacity={0.95} />
              <stop offset="0.3" stopColor="#7FD4FF" stopOpacity={0.5} />
              <stop offset="1" stopColor="#7FD4FF" stopOpacity={0} />
            </radialGradient>
          </defs>
          <circle cx={e.x} cy={e.y} r={40 + 50 * swell} fill="url(#pulseG)" opacity={0.35 + 0.65 * swell} />
          <circle cx={e.x} cy={e.y} r={6 + 4 * swell} fill="#BFE7FF" />
          {ring < 1 && <circle cx={e.x} cy={e.y} r={12 + ring * 230} fill="none" stroke="#7FD4FF" strokeWidth={4 * (1 - ring) + 0.5} opacity={1 - ring} />}
          <circle cx={e.x} cy={e.y} r={60} fill="none" stroke="#7FD4FF" strokeWidth={2} opacity={0.35 * Math.min(1, pulse)} />
        </svg>
        <ArabicCaption text="تابع لمعلومة أغرب في الفيديو القادم" f={f} start={0} outStart={100000} y={1330} size={80} />
      </AbsoluteFill>
    </DeepSpace>
  );
};
