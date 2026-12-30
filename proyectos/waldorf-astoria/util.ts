import { interpolate, Easing } from "remotion";
export const ROJO = "#C52014"; // medido en la imagen del creador
export const VIVO = "#FF3B28"; // el rojo cuando es luz
export const lim = (x: number) => Math.max(0, Math.min(1, x));
/** 0→1 entre a y b (segundos), con su curva */
export const paso = (t: number, a: number, b: number, e: (x: number) => number = Easing.inOut(Easing.cubic)) =>
  interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
export const sale = Easing.out(Easing.cubic);
export const cae = Easing.in(Easing.quad);
/** rebote corto y seco después de llegar en t0 */
export const rebote = (t: number, t0: number, fuerza = 1, w = 38, d = 13) =>
  t < t0 ? 0 : fuerza * Math.sin((t - t0) * w) * Math.exp(-(t - t0) * d);
