import { Composition, staticFile } from "remotion";
import { loadFont } from "@remotion/fonts";
import { EarthShort } from "./EarthShort";
import { FPS, WIDTH, HEIGHT, TOTAL } from "./timing";

loadFont({ family: "Cairo", url: staticFile("fonts/Cairo-Bold.ttf"), weight: "700" });

export const RemotionRoot: React.FC = () => (
  <Composition id="EarthShort" component={EarthShort} durationInFrames={TOTAL} fps={FPS} width={WIDTH} height={HEIGHT} />
);
