import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate } from "remotion";
import { SCENES, PRE, POST, T_ZOOM, T_WHIP, T_MATCH, T_WAVE, T_FLASH, C, AUDIO_FADE_IN, TOTAL } from "./timing";
import { mv } from "./components/ease";
import { ZoomThrough } from "./transitions/ZoomThrough";
import { WhipPan } from "./transitions/WhipPan";
import { MatchCut } from "./transitions/MatchCut";
import { WaveWipe } from "./transitions/WaveWipe";
import { FlashCut } from "./transitions/FlashCut";
import { Scene1Hook } from "./scenes/Scene1Hook";
import { Scene2Age } from "./scenes/Scene2Age";
import { Scene3Terminator } from "./scenes/Scene3Terminator";
import { Scene4Water } from "./scenes/Scene4Water";
import { Scene5Shield } from "./scenes/Scene5Shield";
import { Scene6Core } from "./scenes/Scene6Core";
import { Scene7Moon } from "./scenes/Scene7Moon";
import { Scene8Dot } from "./scenes/Scene8Dot";
import { Scene9Outro } from "./scenes/Scene9Outro";

export type SceneProps = { f: number; g: number }; // f محلي، g عام

const COMPONENTS: React.FC<SceneProps>[] = [Scene1Hook, Scene2Age, Scene3Terminator, Scene4Water, Scene5Shield, Scene6Core, Scene7Moon, Scene8Dot, Scene9Outro];

type Tr = { T: number; render: (p: number, side: "in" | "out", c: React.ReactNode) => React.ReactNode } | null;
// الانتقال من المشهد i إلى i+1 (يقع على حدود هي مضاعفات 15)
const TRANSITIONS: Tr[] = [
  { T: T_ZOOM, render: (p, side, c) => <ZoomThrough p={p} side={side} tint={C.atmo}>{c}</ZoomThrough> },
  { T: T_WHIP, render: (p, side, c) => <WhipPan p={p} side={side}>{c}</WhipPan> },
  { T: T_MATCH, render: (p, side, c) => <MatchCut p={p} side={side}>{c}</MatchCut> },
  { T: T_WAVE, render: (p, side, c) => <WaveWipe p={p} side={side}>{c}</WaveWipe> },
  { T: T_ZOOM, render: (p, side, c) => <ZoomThrough p={p} side={side} tint={C.core}>{c}</ZoomThrough> },
  { T: T_FLASH, render: (p, side, c) => <FlashCut p={p} side={side} win={T_FLASH}>{c}</FlashCut> },
  null, // 7 ← 8: سحب للخلف مستمر بلا قطع
  null, // 8 ← 9: استمرار، الصوت يخفت
];

// تقريب بطيء 1.00 ← 1.04 أثناء كل مشهد (لا لقطة ثابتة). المشاهد 7-9 لقطة واحدة متصلة.
const driftSpan = (i: number): [number, number] => (i >= 6 ? [SCENES[6].from, SCENES[8].to] : [SCENES[i].from, SCENES[i].to]);

const SceneShell: React.FC<{ i: number; offset: number }> = ({ i, offset }) => {
  const g = useCurrentFrame() + offset;
  const s = SCENES[i];
  const tin = i > 0 ? TRANSITIONS[i - 1] : null;
  const tout = i < SCENES.length - 1 ? TRANSITIONS[i] : null;
  const startVis = tin ? s.from - tin.T : s.from;
  const endVis = tout ? s.to + tout.T : s.to;
  if (g < startVis || g >= endVis) return null;
  const Comp = COMPONENTS[i];
  const [a, b] = driftSpan(i);
  const zoom = mv(g, [a, b], [1, 1.04]);
  let node: React.ReactNode = (
    <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: "50% 42.7%", background: C.space, overflow: "hidden" }}>
      <Comp f={g - s.from} g={g} />
    </AbsoluteFill>
  );
  if (tin && g < s.from + tin.T) node = tin.render((g - (s.from - tin.T)) / (2 * tin.T), "in", node);
  else if (tout && g >= s.to - tout.T) node = tout.render((g - (s.to - tout.T)) / (2 * tout.T), "out", node);
  return <AbsoluteFill>{node}</AbsoluteFill>;
};

export const EarthShort: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: C.space }}>
      {SCENES.map((s, i) => (
        <Sequence key={s.id} name={s.id} from={s.from - PRE} durationInFrames={s.to - s.from + PRE + POST} premountFor={0}>
          <SceneShell i={i} offset={s.from - PRE} />
        </Sequence>
      ))}
      <Audio
        src={staticFile("music.wav")}
        volume={(f) => interpolate(f, [0, AUDIO_FADE_IN, TOTAL - 20, TOTAL], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
      />
    </AbsoluteFill>
  );
};
