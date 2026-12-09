import { COUNT_FRAMES } from "../timing";
import { mv } from "./ease";

// عدّ تصاعدي خلال 20 إطاراً بدل الظهور المفاجئ
export const countValue = (value: number, decimals: number, f: number, start: number) => {
  const v = mv(f, [start, start + COUNT_FRAMES], [0, value]);
  return v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
};

export const CountUp: React.FC<{ value: number; decimals?: number; f: number; start: number; color?: string; suffix?: string }> = ({ value, decimals = 0, f, start, color, suffix = "" }) => (
  <span style={{ fontVariantNumeric: "tabular-nums", color, direction: "ltr", unicodeBidi: "isolate" }}>{countValue(value, decimals, f, start)}{suffix}</span>
);
