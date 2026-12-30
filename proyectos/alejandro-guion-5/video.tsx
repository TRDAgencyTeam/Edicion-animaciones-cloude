// Guion 5 de Alejandro Méndez: gancho y primer tramo (hasta el 3 %).
import React from "react";
import { AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, spring, staticFile } from "remotion";
import { useVoz } from "@motor";

const M = "MontserratPropia";
const espera = delayRender("letras del vídeo");
Promise.all([[M, "montserrat-500.ttf", "500"], [M, "montserrat-700.ttf", "700"], [M, "montserrat-800.ttf", "800"]].map(async ([n, a, w]) => {
  document.fonts.add(await new FontFace(n, `url(${staticFile(a)})`, { weight: w }).load());
})).then(() => continueRender(espera));
const MARINO = "#02244a", CIELO = "#a9cdef";
const S = (s: number) => Math.round(s * 60);
const lim = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const suave = Easing.bezier(0.22, 0.8, 0.2, 1), vaiven = Easing.inOut(Easing.cubic);
const ancha: React.CSSProperties = { fontFamily: M, fontWeight: 800, letterSpacing: "-.03em", lineHeight: 0.9 };

// ───── la cámara sigue la cabeza de Alejandro (x, y en fracción del clip, cada medio segundo)
const C1 = [[.55,.42],[.57,.41],[.57,.41],[.52,.40],[.41,.39],[.46,.385],[.50,.385],[.51,.375],[.51,.385],[.47,.385],[.46,.39],[.55,.41],[.56,.42]];
const C2 = [[.56,.42],[.56,.42],[.57,.42],[.56,.42],[.59,.42],[.62,.42],[.60,.43],[.58,.42],[.52,.42],[.47,.42],[.41,.42],[.38,.42],[.40,.43],[.56,.43],[.66,.43],[.63,.43],[.60,.43],[.55,.425],[.57,.43],[.58,.43],[.575,.43],[.575,.43]];
const cabeza = (c: number[][], s: number, k: number) => {
  // media de los vecinos: la cámara llega con calma, no pegada a él
  let a = 0, p = 0;
  for (let d = -0.6; d <= 0.61; d += 0.2) {
    const q = Math.max(0, Math.min(c.length - 1.001, (s + d) * 2)), i = Math.floor(q), w = 1 - Math.abs(d) * 1.2;
    a += w * (c[i][k] + (c[i + 1][k] - c[i][k]) * (q - i)); p += w;
  }
  return a / p;
};
const Toma: React.FC<{ src: string; c: number[][]; seg: number; z: number; x?: number; y?: number }> = ({ src, c, seg, z, x = 520, y = 780 }) => {
  const W = 1080 * z, H = 1920 * z;
  const ox = Math.min(0, Math.max(1080 - W, x - cabeza(c, seg, 0) * W)), oy = Math.min(0, Math.max(1920 - H, y - cabeza(c, seg, 1) * H));
  return <OffthreadVideo muted src={staticFile(src)} style={{ position: "absolute", left: 0, top: 0, width: W, height: H, maxWidth: "none", transform: `translate(${ox}px,${oy}px)` }} />;
};

// ───── la etiqueta de precio que cuelga, como la de los carros
const Etiqueta: React.FC = () => {
  const { f, fps } = useVoz();
  const cae = spring({ frame: f + 7, fps, config: { damping: 11, mass: 0.7, stiffness: 120 } });
  const t = f / 60, g = Math.max(0, f - S(4.06)) / 60, golpe = f >= S(4.06) ? Math.exp(-g * 7) : 0;
  const giro = -3 + 5.5 * Math.exp(-t * 1.4) * Math.sin(t * 5.6 + 0.4) + 1.1 * Math.sin(t * 1.7) + (f >= S(4.06) ? 7 * Math.exp(-g * 3) * Math.sin(g * 9) : 0);
  const fuera = interpolate(f, [S(4.88), S(5.2)], [0, -900], { ...lim, easing: Easing.in(Easing.cubic) });
  if (f > S(5.22)) return null;
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translateY(${Math.max(-28, (cae - 1) * 300) + fuera}px) rotate(${giro}deg)`, transformOrigin: "840px -260px" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", overflow: "visible" }}><path d="M826 330 C 832 160 838 -60 840 -260" stroke="#e8edf3" strokeWidth={7} fill="none" /></svg>
      <div style={{ position: "absolute", left: 60, top: 285, width: 850, height: 330, borderRadius: 44, transform: `scale(${1 + 0.07 * golpe})`, background: "linear-gradient(135deg,#1d5a94 0%,#0c3762 38%,#022346 100%)", boxShadow: "0 50px 80px -20px #001a3acc, 0 8px 20px #0006, inset 0 2px 0 #ffffff55, inset 0 0 0 3px #ffffff1f", color: "#fff", padding: "32px 0 0 54px", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: -200, bottom: -200, width: 120, left: interpolate(f, [S(0.5), S(1.3)], [-300, 1100], lim), background: "linear-gradient(90deg,#fff0,#ffffff38,#fff0)", transform: "rotate(18deg)" }} />
        <div style={{ position: "absolute", right: 40, top: 30, width: 62, height: 62, borderRadius: "50%", background: "radial-gradient(circle,#0c2c50 0 32%,#fff 36%,#8e9aa8 60%,#e9eef4 70%)" }} />
        <div style={{ fontFamily: M, fontWeight: 500, fontSize: 48 }}>Vendo carros y pago</div>
        <div style={{ ...ancha, fontSize: 172, marginTop: 4, width: 780, paddingBottom: 8, background: `linear-gradient(#fff 45%,${CIELO})`, WebkitBackgroundClip: "text", color: "transparent" }}>+$3.000</div>
        <div style={{ fontFamily: M, fontWeight: 800, fontSize: 50, marginTop: -4 }}>DE RENTA</div>
      </div>
    </div>
  );
};

// ───── los billetes de la renta que se van
const B = [[-1.0,-.5,1.0,0],[.95,-.75,.8,2],[-.45,-1.0,.72,3],[.5,-.3,1.15,1],[-1.25,.1,.85,5],[1.35,.0,.95,4],[.1,-.9,.62,6],[-.75,.35,1.3,7],[.85,.45,1.4,6]];
const Billetes: React.FC<{ delante: boolean }> = ({ delante }) => {
  const { f } = useVoz();
  const t = (f - S(4.06)) / 60;
  if (t < 0 || t > 1.6) return null;
  return <>{B.map(([vx, vy, s, r], i) => {
    if ((s > 1.1) !== delante) return null;
    const u = t - r * 0.018; if (u < 0) return null;
    const x = 480 + (s > 1.1 ? Math.sign(vx) * 400 : 0) + vx * (s > 1.1 ? 260 : 620) * (1 - Math.exp(-u * 2.6)), y = (s > 1.1 ? 700 : 440) + vy * 520 * (1 - Math.exp(-u * 3)) + 1150 * u * u;
    return <Img key={i} src={staticFile("billete.jpg")} style={{ position: "absolute", left: x - 150, top: y - 63, width: 300, filter: `blur(${s > 1.1 ? 5 : s < 0.75 ? 2.5 : 0.4}px) brightness(${0.95 + 0.12 * Math.sin(u * 8 + r)})`, boxShadow: "0 20px 30px #001a3a55", borderRadius: 3, transform: `perspective(900px) scale(${s}) rotateZ(${r * 47 + u * 90 * vx}deg) rotateX(${50 * Math.sin(u * 5 + r)}deg) rotateY(${45 * Math.cos(u * 4.2 + r * 2)}deg)` }} />;
  })}</>;
};

// ───── del 20 % al 3 %: una altura de billetes por cada punto
const ESC = 1.45, BASE = 1150, H1 = 16.3 * ESC;
const Pila: React.FC = () => {
  const { f, fps } = useVoz();
  const A = [S(6.42), S(7.65)], D = [S(11.12), S(14.41)];
  const enA = f >= A[0] && f < A[1], enD = f >= D[0] && f < D[1];
  if (!enA && !enD) return null;
  const sube = interpolate(f, enA ? [A[0], A[0] + 16] : [D[0], D[0] + 16], [1920, 0], { ...lim, easing: suave });
  const n = enA ? interpolate(f, [S(6.62), S(7.48)], [1, 20], { ...lim, easing: Easing.out(Easing.quad) })
    : interpolate(f, [S(11.32), S(12.44)], [20, 3], { ...lim, easing: vaiven });
  const k = Math.round(n), llega = enD ? spring({ frame: f - S(12.47), fps, config: { damping: 10, stiffness: 170, mass: 0.6 } }) : 0;
  const grande = enD ? interpolate(f, [S(11.32), S(12.47)], [0, 1], { ...lim, easing: vaiven }) : 0;
  const alto = (306 - (10 - n) * 16.3) * ESC, tam = 185 + 175 * grande;
  const botar = f >= S(12.47) && enD ? 1 + 0.05 * Math.exp(-(f - S(12.47)) / 9) * Math.cos((f - S(12.47)) / 3.2) : 1;
  return (
    <AbsoluteFill style={{ transform: `translateY(${sube}px)`, background: "linear-gradient(#fff 30%,#d5e1f0)", boxShadow: "0 -30px 80px #001a3a66" }}>
      <div style={{ position: "absolute", left: 500 - 330, top: BASE - 120, width: 660, height: 150, background: "radial-gradient(closest-side,#02244a66,#02244a00)" }} />
      {enD && Array.from({ length: 17 }, (_, i) => {
        // cada altura que se quita sale volando
        const kk = 20 - i, u = interpolate(kk - n, [0, 20], [0, 20]);
        const sale = S(11.32) + (S(12.44) - S(11.32)) * (0.12 + 0.76 * (i / 17)), v = (f - sale) / 60;
        if (v < 0 || v > 0.42 || u < 0) return null;
        const lado = i % 2 ? 1 : -1;
        return <Img key={i} src={staticFile("pila1.png")} style={{ position: "absolute", left: 500 - 240 + lado * 2100 * v, top: BASE - 473 * ESC - (kk - 1) * H1 - 420 * v + 900 * v * v, width: 480, transform: `rotate(${lado * 60 * v}deg)`, opacity: interpolate(v, [0.2, 0.4], [1, 0], lim) }} />;
      })}
      <Img src={staticFile(`pila${k}.png`)} style={{ position: "absolute", left: 500 - 240, top: BASE - 473 * ESC, width: 480, transform: `scale(${2 - botar},${botar})`, transformOrigin: "50% 100%" }} />
      <div style={{ ...ancha, position: "absolute", left: 0, width: 1000, textAlign: "center", top: BASE - alto - 34 - tam * 0.9 - 26 * grande, fontSize: tam, transform: `scale(${1 + 0.12 * (enD ? Math.exp(-Math.max(0, f - S(12.47)) / 7) * (f >= S(12.47) ? 1 : 0) : 0) * (llega ? 1 : 0)})`, paddingBottom: 14, background: `linear-gradient(160deg,#4a8fd0,#0c3762 45%,${MARINO})`, WebkitBackgroundClip: "text", color: "transparent" }}>{k}%</div>
      {enD && <div style={{ position: "absolute", left: 0, width: 1000, top: 372, textAlign: "center", fontFamily: M, fontWeight: 500, fontSize: 62, color: MARINO, opacity: interpolate(f, [S(12.5), S(12.7)], [0, 1], lim), transform: `translateY(${interpolate(f, [S(12.5), S(12.75)], [24, 0], { ...lim, easing: suave })}px)` }}>inicial desde</div>}
    </AbsoluteFill>
  );
};

const cristal: React.CSSProperties = { position: "absolute", borderRadius: 44, border: "2.5px solid #ffffffd0", background: "linear-gradient(135deg,#0b2f58c4,#0b2f5880)", backdropFilter: "blur(26px)", boxShadow: "0 40px 70px -20px #001a3a99", color: "#fff" };
const Tachado: React.FC = () => {
  const { f, fps } = useVoz();
  if (f < S(7.65) || f > S(9.6)) return null;
  const sale = interpolate(f, [S(9.28), S(9.5)], [0, 1], { ...lim, easing: Easing.in(Easing.cubic) });
  const raya = interpolate(f, [S(7.76), S(7.94)], [0, 1], { ...lim, easing: vaiven });
  const p = spring({ frame: f - S(7.76), fps, config: { damping: 9, stiffness: 200, mass: 0.5 } });
  return (
    <div style={{ ...cristal, left: 215, top: 300, width: 580, height: 250, transform: `translateY(${-700 * sale}px) rotate(${-2.5 * p}deg)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ ...ancha, fontSize: 176, opacity: 1 - 0.35 * raya }}>20%</div>
      <svg width={580} height={250} style={{ position: "absolute" }}><path d="M70 158 L510 96" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - raya} stroke={CIELO} strokeWidth={18} strokeLinecap="round" opacity={raya > 0 ? 1 : 0} /></svg>
    </div>
  );
};
const Cierre: React.FC = () => {
  const { f, fps } = useVoz();
  if (f < S(14.41)) return null;
  const p = spring({ frame: f - S(14.45), fps, config: { damping: 15, stiffness: 130, mass: 0.7 } });
  const linea = (i: number) => interpolate(f, [S(14.7 + i * 0.13), S(15.0 + i * 0.13)], [0, 1], { ...lim, easing: suave });
  return (
    <div style={{ ...cristal, left: 70, top: 345, width: 840, height: 270, transform: `translateX(${(1 - p) * -1000}px)` }}>
      <div style={{ position: "absolute", left: 46, top: -44, width: 226, height: 290, borderRadius: 14, background: "linear-gradient(160deg,#fff,#e3ebf5)", boxShadow: "0 26px 40px #001a3a88", transform: `rotate(${-6 + 8 * (1 - p)}deg)` }}>
        <div style={{ position: "absolute", left: 24, top: 26, width: 110, height: 20, borderRadius: 6, background: MARINO }} />
        {[0, 1, 2, 3].map((i) => <div key={i}><div style={{ position: "absolute", left: 24, top: 74 + i * 38, height: 11, width: 104 * linea(i), borderRadius: 6, background: "#b5c9e0" }} /><div style={{ position: "absolute", right: 24, top: 71 + i * 38, height: 16, width: 44 * linea(i), borderRadius: 6, background: "#2f73b3" }} /></div>)}
      </div>
      <div style={{ position: "absolute", left: 320, top: 58, fontFamily: M, fontWeight: 500, fontSize: 54 }}>gastos de</div>
      <div style={{ ...ancha, position: "absolute", left: 316, top: 124, fontSize: 116 }}>CIERRE</div>
    </div>
  );
};

// ───── el subtítulo: palabra a palabra, la clave en grande
const Texto: React.FC = () => {
  const v = useVoz(), { f } = v;
  const b = v.bloques.find((x) => f >= x.desde && f < x.hasta);
  if (!b) return null;
  const blanco = (f >= S(6.46) && f < S(7.65)) || (f >= S(11.18) && f < S(14.41));
  // como en sus reels: una línea fina arriba y la clave debajo, grande y en mayúsculas
  const finas = b.palabras.filter((i) => !v.palabras[i].clave), claves = b.palabras.filter((i) => v.palabras[i].clave);
  const limpia = (x: string) => x.replace(/[.,]+$/, "");
  const largo = claves.map((i) => limpia(v.palabras[i].texto)).join(" ").length;
  const tam = Math.min(112, 880 / (largo * 0.7));
  const linea = (ids: number[], grande: boolean) => (
    <div style={{ display: "flex", justifyContent: "center", whiteSpace: "nowrap", columnGap: "0.24em", fontFamily: M, fontWeight: grande ? 800 : 500, fontSize: grande ? tam : 56, letterSpacing: grande ? "-.025em" : "-.02em", lineHeight: grande ? 1 : 1.08 }}>
      {ids.map((i) => {
        const w = v.palabras[i], p = interpolate(f, [w.fs, w.fs + 7], [0, 1], { ...lim, easing: suave }), x = limpia(w.texto);
        return <span key={i} style={{ color: blanco ? MARINO : "#fff", textShadow: blanco ? undefined : "0 4px 22px #000000a0, 0 2px 6px #00000070", opacity: p, transform: `translateY(${(1 - p) * 16}px)`, filter: p < 1 ? `blur(${(1 - p) * 6}px)` : undefined }}>{grande ? x.toUpperCase() : x}</span>;
      })}
    </div>
  );
  return (
    <div style={{ position: "absolute", left: 40, width: 920, top: blanco ? 1225 : 1080, height: 190, display: "flex", flexDirection: "column", justifyContent: "center" }}>
      {finas.length > 0 && linea(finas, false)}
      {claves.length > 0 && linea(claves, true)}
    </div>
  );
};

export default function Video() {
  const { f } = useVoz();
  const z1 = interpolate(f, [0, S(3.2), S(4.9), S(5.3), S(5.88)], [1.12, 1.3, 1.36, 1.72, 1.78], { ...lim, easing: vaiven });
  const golpe = f >= S(4.06) ? 0.035 * Math.exp(-(f - S(4.06)) / 8) : 0;
  const z3 = f < S(9.3) ? interpolate(f, [S(7.65), S(9.3)], [2.0, 2.1], lim) : interpolate(f, [S(9.3), S(11.3)], [1.62, 1.8], lim);
  const z4 = interpolate(f, [S(14.41), S(16.46)], [1.45, 1.6], lim);
  const s2 = (f - S(7.65)) / 60 + 1.88;
  return (
    <AbsoluteFill style={{ background: MARINO }}>
      <Sequence durationInFrames={S(5.88)}><Toma src="s1.mp4" c={C1} seg={f / 60} z={z1 + golpe} y={interpolate(f, [S(4.9), S(5.4)], [830, 760], { ...lim, easing: vaiven })} /></Sequence>
      <Sequence from={S(5.88)} durationInFrames={S(7.65) - S(5.88)}><Toma src="s2.mp4" c={C2} seg={(f - S(5.88)) / 60} z={1.4} /></Sequence>
      <Sequence from={S(7.65)} style={{ filter: f >= S(14.41) ? "brightness(.89) saturate(1.1)" : undefined }}><Sequence from={-S(1.88)}><Toma src="s2.mp4" c={C2} seg={s2} z={f < S(14.41) ? z3 : z4} y={f < S(9.3) ? 830 : f < S(14.41) ? 760 : 860} /></Sequence></Sequence>
      <AbsoluteFill style={{ background: `linear-gradient(#021f40${f < S(5) ? "66" : "26"},#021f4000 30%)` }} />
      <Billetes delante={false} />
      <Etiqueta />
      <Billetes delante />
      <Tachado />
      <Cierre />
      <Pila />
      <Texto />
      <Audio src={staticFile("sonidos/musica.wav")} volume={0.5} />
    </AbsoluteFill>
  );
}
