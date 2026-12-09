import { spring } from "remotion";
import { FPS, WORD_STAGGER, MIN_HOLD, C, SAFE_TOP, SAFE_BOTTOM, HEIGHT } from "../timing";
import { CountUp } from "./CountUp";
import { mv, SPRING } from "./ease";

export const FONT = "Cairo";

type Props = {
  text: string; // الأرقام بين [ ] تُعدّ تصاعدياً، مثال: "[71]% من سطحها ماء"
  f: number; // الإطار المحلي
  start: number; // ظهور أول كلمة
  outStart: number; // بداية الاختفاء
  outDur?: number;
  y?: number; // مركز الكتلة عمودياً
  size?: number;
};

const OUT = 10;

// كلمة بكلمة بـ spring، كل كلمة بعد 3 إطارات، ومدة بقاء ≥45 إطاراً بعد آخر كلمة
export const ArabicCaption: React.FC<Props> = ({ text, f, start, outStart, outDur = OUT, y = 1370, size = 74 }) => {
  const words = text.split(" ");
  const lastIn = start + (words.length - 1) * WORD_STAGGER;
  if (outStart - lastIn < MIN_HOLD) {
    throw new Error(`Caption hold too short (${outStart - lastIn} < ${MIN_HOLD}): ${text}`);
  }
  const out = mv(f, [outStart, outStart + outDur], [0, 1]);
  if (f < start - 1 || out >= 1) return null;
  return (
    <div
      style={{
        position: "absolute", left: 70, right: 70, top: y, transform: "translateY(-50%)",
        display: "flex", justifyContent: "center",
      }}
    >
      <div
        dir="rtl"
        lang="ar"
        style={{
          display: "flex", flexWrap: "wrap", justifyContent: "center", direction: "rtl", rowGap: 0,
          fontFamily: FONT, fontWeight: 700, fontSize: size, lineHeight: 1.45, color: C.text,
          textShadow: "0 2px 6px rgba(0,0,0,0.55), 0 0 22px rgba(5,7,15,0.6)",
          opacity: 1 - out, filter: `blur(${out * 14}px)`, transform: `translateY(${-out * 18}px)`,
          maxHeight: HEIGHT - SAFE_TOP - SAFE_BOTTOM,
        }}
      >
        {words.map((w, i) => {
          const ws = start + i * WORD_STAGGER;
          const s = spring({ frame: f - ws, fps: FPS, config: SPRING });
          const parts = w.split(/(\[[0-9.]+%?\])/).filter(Boolean);
          return (
            <span
              key={i}
              style={{
                display: "inline-block", margin: "0 0.16em", opacity: Math.min(1, s * 1.2),
                transform: `translateY(${(1 - s) * 42}px) scale(${0.9 + 0.1 * s})`,
                filter: `blur(${Math.max(0, (1 - s) * 12)}px)`,
              }}
            >
              {parts.map((p, j) => {
                const m = p.match(/^\[([0-9.]+)(%?)\]$/);
                if (!m) return <span key={j}>{p}</span>;
                const dec = m[1].includes(".") ? m[1].split(".")[1].length : 0;
                return <CountUp key={j} value={parseFloat(m[1])} decimals={dec} f={f} start={ws} color={C.atmo} suffix={m[2]} />;
              })}
            </span>
          );
        })}
      </div>
    </div>
  );
};
