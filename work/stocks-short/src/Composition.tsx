import React from "react";
import {
  AbsoluteFill,
  Audio,
  Composition,
  Easing,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont } from "@remotion/fonts";

const fontFamily = "Cairo, CairoLatin";
loadFont({ family: "Cairo", url: staticFile("fonts/cairo-arabic-400-normal.woff2"), weight: "400" });
loadFont({ family: "Cairo", url: staticFile("fonts/cairo-arabic-800-normal.woff2"), weight: "800" });
loadFont({ family: "CairoLatin", url: staticFile("fonts/cairo-latin-400-normal.woff2"), weight: "400" });
loadFont({ family: "CairoLatin", url: staticFile("fonts/cairo-latin-800-normal.woff2"), weight: "800" });

const C = {
  bg: "#0a1224",
  bg2: "#13203d",
  green: "#22c55e",
  red: "#ef4444",
  gold: "#fbbf24",
  white: "#f8fafc",
  mute: "#94a3b8",
  line: "rgba(148,163,184,0.10)",
};
const W = 1080;
const H = 1920;
const DUR = 1800;

const easeOut = Easing.bezier(0.22, 1, 0.36, 1);
const easeInOut = Easing.bezier(0.33, 0, 0.67, 1);
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const ramp = (f: number, a: number, d = 18, e = easeOut) => interpolate(f, [a, a + d], [0, 1], { ...cl, easing: e });
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------- reusable pieces ----------

const Words: React.FC<{
  text: string;
  at: number;
  size?: number;
  color?: string;
  weight?: number;
  out?: number;
  style?: React.CSSProperties;
}> = ({ text, at, size = 84, color = C.white, weight = 800, out, style }) => {
  const f = useCurrentFrame();
  const words = text.split(" ");
  const o = out === undefined ? 0 : ramp(f, out, 12, easeInOut);
  return (
    <div
      dir="rtl"
      lang="ar"
      style={{ textAlign: "center", color, fontWeight: weight, fontSize: size, lineHeight: 1.35, fontFamily, ...style }}
    >
      {words.map((w, i) => {
        const p = ramp(f, at + i * 3, 18);
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              margin: `0 ${size * 0.12}px`,
              opacity: p * (1 - o),
              filter: `blur(${(1 - p) * 20 + o * 14}px)`,
              transform: `translateY(${(1 - p) * 34 - o * 20}px)`,
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

const usePop = (at: number, damping = 11) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - at, fps, config: { damping, mass: 0.7, stiffness: 140 } });
};

// scene wrapper: camera pushes through each scene (no hard cuts)
const Scene: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  if (f < from - 2 || f > to + 16) return null;
  const inP = ramp(f, from, 20);
  const outP = interpolate(f, [to - 6, to + 14], [0, 1], { ...cl, easing: Easing.bezier(0.55, 0, 0.75, 0.4) });
  const drift = interpolate(f, [from, to], [0, 1], cl);
  const scale = lerp(0.9, 1, inP) + drift * 0.025 + outP * 0.35;
  return (
    <AbsoluteFill
      style={{
        opacity: inP * (1 - outP),
        transform: `scale(${scale})`,
        filter: `blur(${(1 - inP) * 16 + outP * 18}px)`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

const Center: React.FC<{ top: number; children: React.ReactNode; width?: number }> = ({ top, children, width = 940 }) => (
  <div style={{ position: "absolute", top, left: (W - width) / 2, width }}>{children}</div>
);

// pseudo-random, deterministic
const noise = (x: number) => {
  const s = Math.sin(x * 12.9898) * 43758.5453;
  return s - Math.floor(s);
};
const smoothNoise = (x: number) => {
  const i = Math.floor(x);
  const t = x - i;
  const u = t * t * (3 - 2 * t);
  return lerp(noise(i), noise(i + 1), u);
};

// ---------- background (shared element through whole video) ----------

const Background: React.FC = () => {
  const f = useCurrentFrame();
  const shift = (f * 0.6) % 90;
  const pts: string[] = [];
  for (let x = -20; x <= W + 20; x += 12) {
    const v = smoothNoise((x + f * 2.2) / 90) * 120 + smoothNoise((x + f * 2.2) / 31) * 40;
    pts.push(`${x},${1560 - v}`);
  }
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 35%, ${C.bg2} 0%, ${C.bg} 65%)` }}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <g transform={`translate(0 ${shift})`}>
          {Array.from({ length: 24 }).map((_, i) => (
            <line key={`h${i}`} x1={0} x2={W} y1={i * 90 - 90} y2={i * 90 - 90} stroke={C.line} />
          ))}
        </g>
        {Array.from({ length: 13 }).map((_, i) => (
          <line key={`v${i}`} x1={i * 90} x2={i * 90} y1={0} y2={H} stroke={C.line} />
        ))}
        <polyline points={pts.join(" ")} fill="none" stroke={C.green} strokeOpacity={0.16} strokeWidth={5} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------- icons ----------

const Coin: React.FC<{ x: number; y: number; r: number; label?: string; o?: number }> = ({ x, y, r, label, o = 1 }) => (
  <g transform={`translate(${x} ${y})`} opacity={o}>
    <circle r={r} fill={C.gold} />
    <circle r={r * 0.8} fill="none" stroke="#b45309" strokeWidth={r * 0.07} />
    {label ? (
      <text textAnchor="middle" dy={r * 0.18} fontFamily={fontFamily} fontWeight={800} fontSize={r * 0.29} fill="#78350f" direction="rtl">
        {label}
      </text>
    ) : null}
  </g>
);

const Person: React.FC<{ x: number; y: number; s?: number; color: string; o?: number }> = ({ x, y, s = 1, color, o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <circle cx={0} cy={-46} r={16} fill={color} />
    <path d="M -26 0 Q -26 -26 0 -26 Q 26 -26 26 0 Z" fill={color} />
  </g>
);

const Building: React.FC<{ x: number; base: number; w: number; h: number; lit?: number }> = ({ x, base, w, h, lit = 0 }) => {
  const cols = 5;
  const rows = Math.max(1, Math.floor((h - 60) / 70));
  return (
    <g>
      <rect x={x - w / 2} y={base - h} width={w} height={h} rx={10} fill="#1e3a5f" stroke="#38bdf8" strokeOpacity={0.5} strokeWidth={3} />
      <rect x={x - w / 2 - 14} y={base - h - 18} width={w + 28} height={22} rx={6} fill="#38bdf8" opacity={0.75} />
      {Array.from({ length: rows }).map((_, r) =>
        Array.from({ length: cols }).map((__, c) => {
          const on = noise(r * 7 + c * 3) < 0.35 + lit * 0.5;
          return (
            <rect
              key={`${r}-${c}`}
              x={x - w / 2 + 22 + c * ((w - 44) / cols)}
              y={base - h + 34 + r * 70}
              width={(w - 44) / cols - 16}
              height={38}
              rx={4}
              fill={on ? "#fde68a" : "#0f2440"}
              opacity={on ? 0.85 : 1}
            />
          );
        }),
      )}
      <rect x={x - 34} y={base - 70} width={68} height={70} rx={6} fill="#0f2440" />
    </g>
  );
};

const Chip: React.FC<{ text: string; at: number; color: string; icon: React.ReactNode }> = ({ text, at, color, icon }) => {
  const p = usePop(at);
  const f = useCurrentFrame();
  const o = ramp(f, at, 8);
  return (
    <div
      dir="rtl"
      style={{
        display: "flex",
        alignItems: "center",
        gap: 26,
        background: "rgba(15,23,42,0.85)",
        border: `3px solid ${color}`,
        borderRadius: 28,
        padding: "22px 34px",
        margin: "18px 0",
        opacity: o,
        transform: `scale(${0.6 + 0.4 * p}) translateY(${(1 - p) * 40}px)`,
        fontFamily,
        color: C.white,
        fontWeight: 800,
        fontSize: 46,
      }}
    >
      <div style={{ width: 70, height: 70, flexShrink: 0 }}>{icon}</div>
      <span>{text}</span>
    </div>
  );
};

const IconSvg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={70} height={70} viewBox="0 0 70 70">
    {children}
  </svg>
);

// ---------- scenes ----------

const S1Hook: React.FC = () => {
  const f = useCurrentFrame();
  const p = usePop(8, 9);
  const spin = interpolate(f, [8, 40], [180, 0], { ...cl, easing: easeOut });
  const bob = Math.sin(f / 14) * 10;
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <g transform={`translate(${W / 2} ${620 + bob}) scale(${p}) rotate(${spin * 0.1})`}>
          <g transform={`scale(${Math.cos((spin * Math.PI) / 180) * 0.3 + 0.7} 1)`}>
            <Coin x={0} y={0} r={190} label="سهم واحد" />
          </g>
        </g>
      </svg>
      <Center top={930}>
        <Words text="اشتريت سهمًا واحدًا؟" at={38} size={88} />
      </Center>
      <Center top={1100}>
        <Words text="إذن أنت تملك جزءًا من شركة!" at={82} size={78} color={C.gold} />
      </Center>
    </AbsoluteFill>
  );
};

const S2What: React.FC = () => {
  const f = useCurrentFrame();
  const L = f - 150;
  const rise = ramp(L, 6, 26);
  const grid = ramp(L, 48, 20);
  const lift = ramp(L, 96, 24);
  const bx = W / 2;
  const base = 1120;
  const bw = 420;
  const bh = 640 * rise;
  const cell = bw / 10;
  const cellH = 640 / 10;
  const tr = 3;
  const tc = 6;
  const cx0 = bx - bw / 2 + tc * cell;
  const cy0 = base - 640 + tr * cellH;
  return (
    <AbsoluteFill>
      <Center top={210}>
        <Words text="ما هو السهم؟" at={150 + 4} size={96} color={C.gold} />
      </Center>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <g opacity={rise}>
          <Building x={bx} base={base} w={bw} h={Math.max(bh, 1)} />
        </g>
        <g opacity={grid}>
          {Array.from({ length: 11 }).map((_, i) => (
            <line
              key={`gv${i}`}
              x1={bx - bw / 2 + i * cell}
              x2={bx - bw / 2 + i * cell}
              y1={base - 640}
              y2={lerp(base - 640, base, ramp(L, 48 + i * 1.5, 16))}
              stroke={C.gold}
              strokeOpacity={0.7}
              strokeWidth={2}
            />
          ))}
          {Array.from({ length: 11 }).map((_, i) => (
            <line
              key={`gh${i}`}
              y1={base - 640 + i * cellH}
              y2={base - 640 + i * cellH}
              x1={bx - bw / 2}
              x2={lerp(bx - bw / 2, bx + bw / 2, ramp(L, 52 + i * 1.5, 16))}
              stroke={C.gold}
              strokeOpacity={0.7}
              strokeWidth={2}
            />
          ))}
        </g>
        {/* the single share lifts out */}
        <g
          opacity={ramp(L, 84, 10)}
          transform={`translate(${lerp(cx0, bx + 250, lift)} ${lerp(cy0, base - 760, lift)}) scale(${lerp(1, 2.6, lift)})`}
        >
          <rect x={0} y={0} width={cell} height={cellH} rx={4} fill={C.gold} stroke="#fff" strokeWidth={2 / lerp(1, 2.6, lift)} />
          <text
            x={cell / 2}
            y={cellH / 2 + 8}
            textAnchor="middle"
            fontFamily={fontFamily}
            fontWeight={800}
            fontSize={22}
            fill="#78350f"
            opacity={lift}
          >
            1٪
          </text>
        </g>
      </svg>
      <Center top={1220}>
        <Words text="السهم = حصة صغيرة من ملكية الشركة" at={150 + 118} size={66} />
      </Center>
      <Center top={1400}>
        <Words text="لو قُسّمت الشركة إلى 100 سهم، فكل سهم يساوي 1٪ منها" at={150 + 166} size={46} color={C.mute} weight={400} />
      </Center>
    </AbsoluteFill>
  );
};

const S3Why: React.FC = () => {
  const f = useCurrentFrame();
  const L = f - 390;
  const grow = ramp(L, 50, 70, easeInOut);
  const bx = W / 2;
  const base = 1080;
  const bh = lerp(420, 620, grow);
  const coins = Array.from({ length: 9 });
  return (
    <AbsoluteFill>
      <Center top={200}>
        <Words text="لماذا تبيع الشركة أسهمها؟" at={390 + 4} size={84} color={C.gold} />
      </Center>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <Building x={bx} base={base} w={300} h={bh} lit={grow} />
        {[150, 930].map((px, k) => (
          <g key={k}>
            <Person x={px} y={base} s={1.6} color="#60a5fa" o={ramp(L, 20 + k * 4, 14)} />
          </g>
        ))}
        {coins.map((_, i) => {
          const side = i % 2 === 0 ? 0 : 1;
          const start = 34 + i * 9;
          const t = ramp(L, start, 26, easeInOut);
          const sx = side === 0 ? 150 : 930;
          const ex = bx + (side === 0 ? -60 : 60);
          const x = lerp(sx, ex, t);
          const y = lerp(base - 120, base - bh * 0.55, t) - Math.sin(t * Math.PI) * 220;
          const o = t > 0 && t < 1 ? 1 : 0;
          return <Coin key={i} x={x} y={y} r={30} o={o} />;
        })}
      </svg>
      <Center top={1170}>
        <Words text="لتجمع المال وتتوسّع" at={390 + 70} size={74} />
      </Center>
      <div style={{ position: "absolute", top: 1300, left: 0, width: W, display: "flex", justifyContent: "center", gap: 22 }} dir="rtl">
        {["مصانع", "فروع", "منتجات"].map((t, i) => {
          const p = usePop(390 + 104 + i * 5);
          return (
            <div
              key={t}
              style={{
                fontFamily,
                fontWeight: 800,
                fontSize: 46,
                color: C.bg,
                background: C.green,
                borderRadius: 999,
                padding: "10px 38px",
                transform: `scale(${p})`,
              }}
            >
              {t}
            </div>
          );
        })}
      </div>
      <Center top={1450}>
        <Words
          text="يحدث هذا عند الطرح الأولي، وبعده يتبادل المستثمرون الأسهم في السوق"
          at={390 + 150}
          size={42}
          color={C.mute}
          weight={400}
        />
      </Center>
    </AbsoluteFill>
  );
};

// price path for scene 4
const price4 = (L: number) => {
  const up = interpolate(L, [60, 150], [0, 1], { ...cl, easing: easeInOut });
  const down = interpolate(L, [170, 265], [0, 1], { ...cl, easing: easeInOut });
  return 50 + 8 * up - 11 * down + (smoothNoise(L / 6) - 0.5) * 1.2 * Math.min(1, L / 30);
};

const S4Price: React.FC = () => {
  const f = useCurrentFrame();
  const L = f - 630;
  const buyers = 2 + Math.round(3 * ramp(L, 52, 20));
  const sellersExtra = Math.round(4 * ramp(L, 162, 20));
  const buyersAfter = L > 170 ? 2 : buyers;
  const sellers = 2 + sellersExtra;
  const tilt = 11 * ramp(L, 58, 40, easeInOut) - 22 * ramp(L, 168, 40, easeInOut);
  const p = price4(L);
  const rising = L < 165;
  const col = rising ? C.green : C.red;
  // chart
  const x0 = 120;
  const x1 = 960;
  const yOf = (v: number) => 1450 - (v - 44) * 30;
  const pts: string[] = [];
  const last = Math.max(1, Math.min(L, 290));
  for (let t = 0; t <= last; t += 3) pts.push(`${lerp(x0, x1, t / 290)},${yOf(price4(t))}`);
  const hx = lerp(x0, x1, last / 290);
  const pivotX = W / 2;
  const pivotY = 640;
  const arm = 330;
  const rad = (tilt * Math.PI) / 180;
  const rightEnd = { x: pivotX + Math.cos(rad) * arm, y: pivotY + Math.sin(rad) * arm };
  const leftEnd = { x: pivotX - Math.cos(rad) * arm, y: pivotY - Math.sin(rad) * arm };
  const pan = (x: number, y: number, n: number, color: string, label: string) => (
    <g>
      <line x1={x} y1={y} x2={x - 90} y2={y + 120} stroke={C.mute} strokeWidth={3} />
      <line x1={x} y1={y} x2={x + 90} y2={y + 120} stroke={C.mute} strokeWidth={3} />
      <path d={`M ${x - 120} ${y + 120} Q ${x} ${y + 175} ${x + 120} ${y + 120} Z`} fill={color} opacity={0.9} />
      {Array.from({ length: n }).map((_, i) => (
        <Person key={i} x={x - ((n - 1) * 30) / 2 + i * 30} y={y + 118 - (i % 2) * 6} s={0.7} color={color} />
      ))}
      <text x={x} y={y + 225} textAnchor="middle" fontFamily={fontFamily} fontWeight={800} fontSize={44} fill={color} direction="rtl">
        {label}
      </text>
    </g>
  );
  return (
    <AbsoluteFill>
      <Center top={200}>
        <Words text="من يحدّد سعر السهم؟" at={630 + 4} size={88} color={C.gold} />
      </Center>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <g opacity={ramp(L, 16, 18)}>
          <rect x={pivotX - 10} y={pivotY} width={20} height={300} rx={8} fill={C.mute} />
          <rect x={pivotX - 90} y={pivotY + 290} width={180} height={22} rx={8} fill={C.mute} />
          <line x1={leftEnd.x} y1={leftEnd.y} x2={rightEnd.x} y2={rightEnd.y} stroke={C.white} strokeWidth={10} strokeLinecap="round" />
          <circle cx={pivotX} cy={pivotY} r={16} fill={C.gold} />
          {pan(rightEnd.x, rightEnd.y, buyersAfter, C.green, "مشترون")}
          {pan(leftEnd.x, leftEnd.y, sellers, C.red, "بائعون")}
        </g>
        <g opacity={ramp(L, 30, 18)}>
          <polyline points={pts.join(" ")} fill="none" stroke={col} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />
          <circle cx={hx} cy={yOf(p)} r={14} fill={col} />
          <text x={hx} y={yOf(p) - 34} textAnchor="middle" fontFamily={fontFamily} fontWeight={800} fontSize={52} fill={col}>
            {p.toFixed(1)}
          </text>
        </g>
      </svg>
      <Center top={1530}>
        <Words text="طلب أكثر ← السعر يرتفع" at={630 + 70} out={630 + 160} size={60} color={C.green} />
      </Center>
      <Center top={1530}>
        <Words text="عرض أكثر ← السعر ينخفض" at={630 + 176} size={60} color={C.red} />
      </Center>
    </AbsoluteFill>
  );
};

const S5Profit: React.FC = () => {
  const f = useCurrentFrame();
  const L = f - 930;
  const b1 = ramp(L, 46, 22);
  const b2 = ramp(L, 66, 26);
  const gain = ramp(L, 92, 16);
  const base = 1010;
  const unit = 3.2;
  const wallet = usePop(930 + 168);
  return (
    <AbsoluteFill>
      <Center top={190}>
        <Words text="كيف تربح من الأسهم؟" at={930 + 4} size={88} color={C.gold} />
      </Center>
      <Center top={330}>
        <Words text="① ارتفاع السعر" at={930 + 26} size={62} />
      </Center>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        {/* RTL order: buy on the right, sell on the left */}
        <rect x={620} y={base - 100 * unit * b1} width={170} height={100 * unit * b1} rx={12} fill="#60a5fa" />
        <rect x={290} y={base - 130 * unit * b2} width={170} height={130 * unit * b2} rx={12} fill="#60a5fa" />
        <rect x={290} y={base - 130 * unit} width={170} height={30 * unit * gain} rx={12} fill={C.green} opacity={gain} />
        <line x1={250} x2={830} y1={base} y2={base} stroke={C.mute} strokeWidth={4} />
        <text x={705} y={base + 64} textAnchor="middle" fontFamily={fontFamily} fontWeight={800} fontSize={44} fill={C.white} opacity={b1} direction="rtl">
          شراء 100
        </text>
        <text x={375} y={base + 64} textAnchor="middle" fontFamily={fontFamily} fontWeight={800} fontSize={44} fill={C.white} opacity={b2} direction="rtl">
          بيع 130
        </text>
        <g opacity={gain} transform={`translate(375 ${base - 130 * unit - 40}) scale(${0.7 + 0.3 * gain})`}>
          <text textAnchor="middle" fontFamily={fontFamily} fontWeight={800} fontSize={58} fill={C.green} direction="rtl">
            ربح 30
          </text>
        </g>
        {/* dividends: coins drop into wallet */}
        <g transform={`translate(${W / 2} 1480) scale(${wallet})`}>
          <rect x={-170} y={-90} width={340} height={190} rx={30} fill="#7c3aed" />
          <rect x={60} y={-30} width={130} height={70} rx={20} fill="#a78bfa" />
          <circle cx={110} cy={5} r={12} fill={C.gold} />
        </g>
        {Array.from({ length: 5 }).map((_, i) => {
          const t = ramp(L, 182 + i * 10, 20, Easing.in(Easing.quad));
          const y = lerp(1300, 1440, t);
          return <Coin key={i} x={W / 2 - 80 + i * 40} y={y} r={26} o={t > 0 && t < 0.98 ? 1 : 0} />;
        })}
      </svg>
      <Center top={1110}>
        <Words text="② توزيعات الأرباح" at={930 + 140} size={62} />
      </Center>
      <Center top={1220}>
        <Words text="بعض الشركات توزّع جزءًا من أرباحها على المساهمين" at={930 + 156} size={42} color={C.mute} weight={400} />
      </Center>
    </AbsoluteFill>
  );
};

const S6Risk: React.FC = () => {
  const f = useCurrentFrame();
  const L = f - 1230;
  const draw = ramp(L, 20, 50, easeInOut);
  const pts: string[] = [];
  const n = 40;
  for (let i = 0; i <= n * draw; i++) {
    const t = i / n;
    const v = 520 + t * 260 + Math.sin(t * 19) * 40 * (1 - t * 0.3);
    pts.push(`${lerp(140, 940, t)},${v}`);
  }
  const shake = L > 20 && L < 70 ? Math.sin(L * 1.7) * 3 : 0;
  return (
    <AbsoluteFill>
      <Center top={200}>
        <div style={{ transform: `translateX(${shake}px)` }}>
          <Words text="لكن انتبه!" at={1230 + 4} size={110} color={C.red} />
        </div>
      </Center>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <polyline points={pts.join(" ")} fill="none" stroke={C.red} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" />
      </svg>
      <Center top={860}>
        <Words text="السعر قد ينخفض، وقد تخسر جزءًا من مالك" at={1230 + 50} size={50} />
      </Center>
      <div style={{ position: "absolute", top: 1030, left: 110, width: 860 }}>
        <Chip
          text="لا تستثمر مالًا تحتاجه"
          at={1230 + 112}
          color={C.gold}
          icon={
            <IconSvg>
              <circle cx={35} cy={35} r={30} fill="none" stroke={C.gold} strokeWidth={6} />
              <line x1={14} y1={56} x2={56} y2={14} stroke={C.gold} strokeWidth={6} />
            </IconSvg>
          }
        />
        <Chip
          text="نوّع ولا تضع مالك في سهم واحد"
          at={1230 + 152}
          color={C.green}
          icon={
            <IconSvg>
              <circle cx={18} cy={46} r={13} fill={C.green} />
              <circle cx={52} cy={46} r={13} fill="#60a5fa" />
              <circle cx={35} cy={20} r={13} fill={C.gold} />
            </IconSvg>
          }
        />
        <Chip
          text="فكّر على المدى الطويل"
          at={1230 + 192}
          color="#60a5fa"
          icon={
            <IconSvg>
              <polyline points="6,58 26,40 40,48 64,14" fill="none" stroke="#60a5fa" strokeWidth={7} strokeLinecap="round" />
            </IconSvg>
          }
        />
      </div>
    </AbsoluteFill>
  );
};

const S7Sum: React.FC = () => {
  const f = useCurrentFrame();
  const L = f - 1530;
  const rows = [
    { a: "السهم", b: "ملكية", c: C.gold },
    { a: "السعر", b: "عرض وطلب", c: "#60a5fa" },
    { a: "الربح", b: "نمو + توزيعات", c: C.green },
  ];
  const finalP = usePop(1530 + 150, 13);
  const glow = interpolate(f, [1680, 1720], [0.9, 0.35], cl);
  return (
    <AbsoluteFill>
      <Center top={230}>
        <Words text="الخلاصة" at={1530 + 4} size={80} color={C.mute} />
      </Center>
      <div style={{ position: "absolute", top: 420, left: 120, width: 840 }} dir="rtl">
        {rows.map((r, i) => {
          const p = ramp(L, 20 + i * 26, 20);
          return (
            <div
              key={r.a}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                fontFamily,
                fontWeight: 800,
                fontSize: 64,
                color: C.white,
                background: "rgba(15,23,42,0.8)",
                borderRight: `12px solid ${r.c}`,
                borderRadius: 24,
                padding: "26px 40px",
                margin: "26px 0",
                opacity: p,
                filter: `blur(${(1 - p) * 16}px)`,
                transform: `translateX(${(1 - p) * -60}px)`,
              }}
            >
              <span>{r.a}</span>
              <span style={{ color: r.c }}>= {r.b}</span>
            </div>
          );
        })}
      </div>
      <Center top={1080}>
        <div
          dir="rtl"
          style={{
            textAlign: "center",
            fontFamily,
            fontWeight: 800,
            fontSize: 130,
            color: C.gold,
            opacity: ramp(L, 150, 8),
            transform: `scale(${0.8 + 0.2 * finalP})`,
            textShadow: `0 0 ${60 * glow}px rgba(251,191,36,${glow})`,
          }}
        >
          استثمر بوعي
        </div>
      </Center>
      <Center top={1330}>
        <Words text="محتوى تعليمي وليس توصية استثمارية" at={1530 + 172} size={38} color={C.mute} weight={400} />
      </Center>
    </AbsoluteFill>
  );
};

// ---------- main ----------

export const Stocks: React.FC = () => {
  const f = useCurrentFrame();
  const camera = interpolate(f, [0, DUR], [1, 1.04]);
  const fadeIn = ramp(f, 0, 30, easeInOut);
  const fadeOut = interpolate(f, [DUR - 24, DUR], [0, 1], cl);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ opacity: fadeIn * (1 - fadeOut), transform: `scale(${camera})` }}>
        <Background />
        <Scene from={0} to={150}>
          <S1Hook />
        </Scene>
        <Scene from={150} to={390}>
          <S2What />
        </Scene>
        <Scene from={390} to={630}>
          <S3Why />
        </Scene>
        <Scene from={630} to={930}>
          <S4Price />
        </Scene>
        <Scene from={930} to={1230}>
          <S5Profit />
        </Scene>
        <Scene from={1230} to={1530}>
          <S6Risk />
        </Scene>
        <Scene from={1530} to={DUR + 40}>
          <S7Sum />
        </Scene>
      </AbsoluteFill>
      <Audio src={staticFile("music.wav")} />
    </AbsoluteFill>
  );
};

export const MyComposition = () => (
  <Composition id="Stocks" component={Stocks} durationInFrames={DUR} fps={30} width={W} height={H} />
);
