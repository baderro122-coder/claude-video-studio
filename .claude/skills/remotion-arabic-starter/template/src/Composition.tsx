import { AbsoluteFill, Composition, staticFile, spring, useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { loadFont } from "@remotion/fonts";

const fontFamily = "Cairo";
loadFont({ family: fontFamily, url: staticFile("fonts/cairo-arabic-400-normal.woff2"), weight: "400" });
loadFont({ family: fontFamily, url: staticFile("fonts/cairo-arabic-800-normal.woff2"), weight: "800" });

type Props = { title: string; sub: string };

export const MyComposition = () => (
  <Composition
    id="ArabicIntro"
    component={MyComponent}
    durationInFrames={150}
    fps={30}
    width={1080}
    height={1920}
    defaultProps={{ title: "استوديو الرسم والمونتاج", sub: "كل إطار مرسوم بالكود" }}
  />
);

export const MyComponent: React.FC<Props> = ({ title, sub }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = title.split(" ");
  const subIn = spring({ frame: frame - 45, fps, config: { damping: 200 } });
  const glow = interpolate(frame, [0, 150], [0.15, 0.35]);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 40%, rgba(255,170,60,${glow}), #0b1020 60%)`, fontFamily, justifyContent: "center", alignItems: "center", padding: "100px 80px" }}>
      <div dir="rtl" lang="ar" style={{ textAlign: "center", color: "#fff", fontWeight: 800, fontSize: 120, lineHeight: 1.25 }}>
        {words.map((w, i) => {
          const s = spring({ frame: frame - i * 8, fps, config: { damping: 14, mass: 0.8 } });
          return (
            <span key={i} style={{ display: "inline-block", margin: "0 14px", opacity: s, transform: `translateY(${(1 - s) * 80}px) scale(${0.85 + 0.15 * s})` }}>{w}</span>
          );
        })}
      </div>
      <div dir="rtl" lang="ar" style={{ marginTop: 60, color: "#ffb347", fontWeight: 400, fontSize: 56, opacity: subIn, transform: `translateY(${(1 - subIn) * 30}px)` }}>{sub}</div>
    </AbsoluteFill>
  );
};
