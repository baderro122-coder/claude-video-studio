import { Easing, interpolate } from "remotion";
// المنحنى الإلزامي لكل حركة
export const EASE = Easing.bezier(0.65, 0, 0.35, 1);
export const mv = (f: number, inR: [number, number], outR: [number, number]) =>
  interpolate(f, inR, outR, { easing: EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
export const mvMulti = (f: number, inR: number[], outR: number[]) => {
  // مقاطع متتالية كل منها بالمنحنى نفسه
  if (f <= inR[0]) return outR[0];
  for (let i = 0; i < inR.length - 1; i++) {
    if (f <= inR[i + 1]) return mv(f, [inR[i], inR[i + 1]], [outR[i], outR[i + 1]]);
  }
  return outR[outR.length - 1];
};
export const SPRING = { damping: 15, stiffness: 260, mass: 0.5 };
