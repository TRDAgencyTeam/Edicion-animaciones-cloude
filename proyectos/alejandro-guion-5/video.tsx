// Guion 5 de Alejandro Méndez.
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
const C3 = [[.56,.35],[.56,.36],[.57,.36],[.57,.36],[.56,.36],[.55,.36],[.56,.35],[.55,.35],[.54,.36],[.53,.35],[.54,.36],[.52,.37],[.52,.36],[.55,.34],[.55,.34],[.52,.36],[.52,.37],[.53,.36],[.57,.35],[.52,.36],[.52,.36],[.52,.34],[.52,.35],[.50,.36],[.52,.34],[.54,.35],[.52,.36],[.51,.35],[.52,.35],[.52,.37],[.52,.38]];
const C4 = [[.48,.34],[.48,.35],[.48,.36],[.47,.35],[.45,.34],[.48,.36],[.47,.34],[.48,.35],[.49,.34],[.51,.33],[.51,.33],[.50,.33],[.49,.33],[.51,.35],[.51,.34],[.53,.34],[.53,.35],[.53,.34],[.52,.34],[.52,.34],[.52,.34],[.52,.34],[.52,.35],[.53,.35]];
const C5 = [[0.561,0.411],[0.561,0.411],[0.528,0.423],[0.486,0.435],[0.495,0.435],[0.519,0.435],[0.528,0.435],[0.511,0.435],[0.499,0.435],[0.503,0.431],[0.511,0.427],[0.507,0.427],[0.499,0.427],[0.511,0.427],[0.528,0.431],[0.528,0.431],[0.511,0.431],[0.507,0.435],[0.499,0.444],[0.499,0.444],[0.499,0.444],[0.499,0.444]];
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
const Etiqueta: React.FC<{ en?: number; toque?: number; sube?: number; antes?: string; previo?: number }> = ({ en = 0, toque = 4.06, sube = 4.88, antes = "Vendo carros y pago", previo = 7 }) => {
  const { f: F, fps } = useVoz(), f = F - S(en);
  const cae = spring({ frame: f + previo, fps, config: { damping: 11, mass: 0.7, stiffness: 120 } });
  const t = f / 60, G = S(toque - en), g = Math.max(0, f - G) / 60, golpe = f >= G ? Math.exp(-g * 7) : 0;
  const giro = 5.5 * Math.exp(-t * 1.4) * Math.sin(t * 5.6) + 0.35 * Math.sin(t * 1.7) + (f >= G ? 7 * Math.exp(-g * 3) * Math.sin(g * 9) : 0);
  const fuera = interpolate(F, [S(sube), S(sube + 0.32)], [0, -900], { ...lim, easing: Easing.in(Easing.cubic) });
  if (f < 0 || F > S(sube + 0.34)) return null;
  return (
    <div style={{ position: "absolute", left: 55, top: 0, width: 1080, height: 1920, transform: `translateY(${(previo ? Math.max(-28, (cae - 1) * 300) : (cae - 1) * 700) + fuera}px) rotate(${giro}deg)`, transformOrigin: "840px -260px" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", overflow: "visible" }}><path d="M826 330 C 832 160 838 -60 840 -260" stroke="#e8edf3" strokeWidth={7} fill="none" /></svg>
      <div style={{ position: "absolute", left: 60, top: 285, width: 850, height: 330, borderRadius: 44, transform: `scale(${1 + 0.07 * golpe})`, background: "linear-gradient(135deg,#1d5a94 0%,#0c3762 38%,#022346 100%)", boxShadow: "0 50px 80px -20px #001a3acc, 0 8px 20px #0006, inset 0 2px 0 #ffffff55, inset 0 0 0 3px #ffffff1f", color: "#fff", padding: "32px 0 0 54px", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: -200, bottom: -200, width: 120, left: interpolate(f, [S(0.5), S(1.3)], [-300, 1100], lim), background: "linear-gradient(90deg,#fff0,#ffffff38,#fff0)", transform: "rotate(18deg)" }} />
        <div style={{ position: "absolute", right: 40, top: 30, width: 62, height: 62, borderRadius: "50%", background: "radial-gradient(circle,#0c2c50 0 32%,#fff 36%,#8e9aa8 60%,#e9eef4 70%)" }} />
        <div style={{ fontFamily: M, fontWeight: 500, fontSize: 48 }}>{antes}</div>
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
      <div style={{ position: "absolute", left: 540 - 330, top: BASE - 120, width: 660, height: 150, background: "radial-gradient(closest-side,#02244a66,#02244a00)" }} />
      {enD && Array.from({ length: 17 }, (_, i) => {
        // cada altura que se quita sale volando
        const kk = 20 - i, u = interpolate(kk - n, [0, 20], [0, 20]);
        const sale = S(11.32) + (S(12.44) - S(11.32)) * (0.12 + 0.76 * (i / 17)), v = (f - sale) / 60;
        if (v < 0 || v > 0.42 || u < 0) return null;
        const lado = i % 2 ? 1 : -1;
        return <Img key={i} src={staticFile("pila1.png")} style={{ position: "absolute", left: 540 - 240 + lado * 2100 * v, top: BASE - 473 * ESC - (kk - 1) * H1 - 420 * v + 900 * v * v, width: 480, transform: `rotate(${lado * 60 * v}deg)`, opacity: interpolate(v, [0.2, 0.4], [1, 0], lim) }} />;
      })}
      <Img src={staticFile(`pila${k}.png`)} style={{ position: "absolute", left: 540 - 240, top: BASE - 473 * ESC, width: 480, transform: `scale(${2 - botar},${botar})`, transformOrigin: "50% 100%" }} />
      <div style={{ ...ancha, position: "absolute", left: 0, width: 1080, textAlign: "center", top: BASE - alto - 34 - tam * 0.9 - 26 * grande, fontSize: tam, transform: `scale(${1 + 0.12 * (enD ? Math.exp(-Math.max(0, f - S(12.47)) / 7) * (f >= S(12.47) ? 1 : 0) : 0) * (llega ? 1 : 0)})`, paddingBottom: 14, background: `linear-gradient(160deg,#4a8fd0,#0c3762 45%,${MARINO})`, WebkitBackgroundClip: "text", color: "transparent" }}>{k}%</div>
      {enD && <div style={{ position: "absolute", left: 0, width: 1080, top: 372, textAlign: "center", fontFamily: M, fontWeight: 500, fontSize: 62, color: MARINO, opacity: interpolate(f, [S(12.5), S(12.7)], [0, 1], lim), transform: `translateY(${interpolate(f, [S(12.5), S(12.75)], [24, 0], { ...lim, easing: suave })}px)` }}>inicial desde</div>}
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
    <div style={{ ...cristal, left: 250, top: 300, width: 580, height: 250, transform: `translateY(${-700 * sale}px) scale(${1 + 0.05 * Math.sin(Math.min(1, p) * Math.PI)})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ ...ancha, fontSize: 176, opacity: 1 - 0.35 * raya }}>20%</div>
      <svg width={580} height={250} style={{ position: "absolute" }}><path d="M70 158 L510 96" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - raya} stroke={CIELO} strokeWidth={18} strokeLinecap="round" opacity={raya > 0 ? 1 : 0} /></svg>
    </div>
  );
};
const Cierre: React.FC = () => {
  const { f, fps } = useVoz();
  if (f < S(14.41) || f >= S(16.46)) return null;
  const p = spring({ frame: f - S(14.45), fps, config: { damping: 15, stiffness: 130, mass: 0.7 } });
  const linea = (i: number) => interpolate(f, [S(14.7 + i * 0.13), S(15.0 + i * 0.13)], [0, 1], { ...lim, easing: suave });
  return (
    <div style={{ ...cristal, left: 130, top: 330, width: 820, height: 280, transform: `translateX(${(1 - p) * -1100}px)` }}>
      <div style={{ position: "absolute", left: 40, top: 30, width: 176, height: 220, borderRadius: 14, background: "linear-gradient(160deg,#fff,#e3ebf5)", boxShadow: "0 26px 40px #001a3a88" }}>
        <div style={{ position: "absolute", left: 20, top: 22, width: 86, height: 16, borderRadius: 6, background: MARINO }} />
        {[0, 1, 2, 3].map((i) => <div key={i}><div style={{ position: "absolute", left: 20, top: 62 + i * 34, height: 10, width: 80 * linea(i), borderRadius: 6, background: "#b5c9e0" }} /><div style={{ position: "absolute", right: 20, top: 60 + i * 34, height: 14, width: 36 * linea(i), borderRadius: 6, background: "#2f73b3" }} /></div>)}
      </div>
      <div style={{ position: "absolute", left: 262, top: 60, fontFamily: M, fontWeight: 500, fontSize: 54 }}>gastos de</div>
      <div style={{ ...ancha, position: "absolute", left: 258, top: 126, fontSize: 120 }}>CIERRE</div>
    </div>
  );
};

// ───── visto que se dibuja solo
const Visto: React.FC<{ en: number; t?: number; claro?: boolean }> = ({ en, t = 64, claro }) => {
  const { f, fps } = useVoz();
  const p = spring({ frame: f - S(en), fps, config: { damping: 11, stiffness: 190, mass: 0.5 } }), d = interpolate(f, [S(en) + 3, S(en) + 14], [0, 1], { ...lim, easing: suave });
  return (
    <svg width={t} height={t} viewBox="0 0 64 64" style={{ transform: `scale(${f < S(en) ? 0 : p})`, display: "block", flex: "none" }}>
      <circle cx={32} cy={32} r={31} fill={claro ? "#fff" : "#1d5a94"} />
      <path d="M18 33 L28 43 L46 22" fill="none" stroke={claro ? "#0c3762" : "#fff"} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - d} />
    </svg>
  );
};

// ───── la constructora aporta: de la casa nueva a los gastos de cierre
const Constructora: React.FC = () => {
  const { f, fps } = useVoz();
  const a = S(19.34), z = S(22.7);
  if (f < a || f >= z) return null;
  const sube = interpolate(f, [a, a + 16], [1920, 0], { ...lim, easing: suave });
  const casa = spring({ frame: f - S(19.5), fps, config: { damping: 16, stiffness: 120, mass: 0.8 } });
  const hoja = spring({ frame: f - S(20.7), fps, config: { damping: 15, stiffness: 140, mass: 0.7 } });
  const lleno = interpolate(f, [S(21.35), S(22.35)], [0, 0.72], { ...lim, easing: vaiven });
  return (
    <AbsoluteFill style={{ transform: `translateY(${sube}px)`, background: "linear-gradient(#fff 30%,#d5e1f0)", boxShadow: "0 -30px 80px #001a3a66", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 172, top: 262, width: 736, height: 636, borderRadius: 52, border: `3px solid ${MARINO}`, opacity: casa }} />
      <div style={{ position: "absolute", left: 190, top: 280, width: 700, height: 600, borderRadius: 38, overflow: "hidden", boxShadow: "0 50px 80px -30px #02244a99", transform: `translateY(${(1 - casa) * 160}px)` }}>
        <Img src={staticFile("casa.jpg")} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", transform: `scale(${interpolate(f, [a, z], [1.12, 1.02], lim)})` }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(#02244a00 55%,#02244ad0)" }} />
        <div style={{ position: "absolute", left: 38, bottom: 34, color: "#fff", fontFamily: M }}><div style={{ fontWeight: 500, fontSize: 40, lineHeight: 1 }}>construcción</div><div style={{ ...ancha, fontSize: 84, lineHeight: 1 }}>NUEVA</div></div>
      </div>
      {Array.from({ length: 7 }, (_, i) => {
        const u = (f - S(21.02) - i * 5) / 36; if (u < 0 || u > 1) return null;
        const e = vaiven(u), x = 540 + (i % 2 ? 1 : -1) * (150 + 22 * i) * Math.sin(Math.PI * u), y = 700 + 370 * e - 60 * Math.sin(Math.PI * u);
        return <Img key={i} src={staticFile("billete.jpg")} style={{ position: "absolute", left: x - 115, top: y - 48, width: 230, borderRadius: 3, boxShadow: "0 18px 26px #02244a55", opacity: interpolate(u, [0, 0.12, 0.85, 1], [0, 1, 1, 0], lim), transform: `perspective(900px) scale(${1 - 0.35 * e}) rotateZ(${(i % 2 ? 1 : -1) * 28 * (1 - e)}deg) rotateX(${40 * Math.sin(u * 6 + i)}deg)` }} />;
      })}
      <div style={{ position: "absolute", left: 172, top: 950, width: 736, height: 200, borderRadius: 40, background: "linear-gradient(135deg,#1d5a94,#0c3762 40%,#022346)", boxShadow: "0 36px 60px -20px #02244aaa, inset 0 2px 0 #ffffff44", color: "#fff", opacity: hoja, transform: `translateY(${(1 - hoja) * 120}px)` }}>
        <div style={{ position: "absolute", left: 46, top: 34, fontFamily: M, fontWeight: 500, fontSize: 44, lineHeight: 1 }}>gastos de <span style={{ fontWeight: 800 }}>CIERRE</span></div>
        <div style={{ position: "absolute", left: 46, right: 46, top: 112, height: 46, borderRadius: 23, background: "#ffffff26", overflow: "hidden" }}><div style={{ width: `${lleno * 100}%`, height: "100%", borderRadius: 23, background: `linear-gradient(90deg,#4a8fd0,${CIELO})` }} /></div>
      </div>
    </AbsoluteFill>
  );
};

// ───── el caso de Mauricio
const Fila: React.FC<{ en: number; v: number; a: string; b: string; y: number; h?: number }> = ({ en, v, a, b, y, h = 112 }) => {
  const { f } = useVoz(), p = interpolate(f, [S(en), S(en) + 16], [0, 1], { ...lim, easing: suave }), q = interpolate(f, [S(v) - 2, S(v) + 10], [0, 1], { ...lim, easing: suave });
  return (
    <div style={{ position: "absolute", left: 44, right: 44, top: y, height: h, borderTop: "2px solid #ffffff40", display: "flex", alignItems: "center", opacity: p, transform: `translateY(${(1 - p) * 24}px)`, fontFamily: M }}>
      <div style={{ fontWeight: 500, fontSize: 40, flex: 1, letterSpacing: "-.02em" }}>{a}</div>
      <div style={{ fontWeight: 800, fontSize: 44, letterSpacing: "-.02em", marginRight: 20, opacity: q, transform: `translateX(${(1 - q) * 20}px)` }}>{b}</div>
      <Visto en={v} t={58} claro />
    </div>
  );
};
const Mauricio: React.FC = () => {
  const { f, fps } = useVoz();
  if (f < S(24.12) || f > S(30.4)) return null;
  const p = spring({ frame: f - S(24.18), fps, config: { damping: 15, stiffness: 130, mass: 0.7 } }), s = interpolate(f, [S(29.84), S(30.08)], [0, 1], { ...lim, easing: Easing.in(Easing.cubic) });
  const c = { ...lim, easing: vaiven }, alto = 200 + 112 * interpolate(f, [S(25.55), S(25.85)], [0, 1], c) + 98 * interpolate(f, [S(28.45), S(28.75)], [0, 1], c);
  return (
    <div style={{ ...cristal, left: 100, top: 290, width: 880, height: alto, overflow: "hidden", transform: `translateY(${(1 - p) * -700 - s * 900 - interpolate(f, [S(28.45), S(28.75)], [0, 18], c)}px)` }}>
      <div style={{ position: "absolute", left: 44, top: 40, width: 120, height: 120, borderRadius: 34, background: "linear-gradient(160deg,#fff,#d5e1f0)" }}>
        <svg viewBox="0 0 120 120" width={120} height={120}><circle cx={60} cy={45} r={19} fill={MARINO} /><path d="M24 98 C26 74 42 68 60 68 C78 68 94 74 96 98 Z" fill={MARINO} /></svg>
      </div>
      <div style={{ position: "absolute", left: 196, top: 44, fontFamily: M, fontWeight: 500, fontSize: 44, lineHeight: 1 }}>caso de mi cliente</div>
      <div style={{ ...ancha, position: "absolute", left: 193, top: 92, fontSize: 88 }}>MAURICIO</div>
      <Fila en={25.75} v={26.35} a="gastos de cierre" b="CUBIERTOS" y={200} />
      <Fila en={28.62} v={29.12} a="tasa de interés" b="MÁS BAJA" y={312} h={96} />
    </div>
  );
};

// ───── los últimos dos años: comisiones que suben y bajan
const M1 = [.42, .7, .35, .55, .9, .48, .62, .3, .78, .52, .66, .85], M2 = [.5, .38, .8, .6, .95, .55, .44, .72, .88, .4, .7, 1];
const Anio: React.FC<{ en: number; x: number; n: string; m: number[] }> = ({ en, x, n, m }) => {
  const { f, fps } = useVoz();
  const p = spring({ frame: f - S(en), fps, config: { damping: 15, stiffness: 130, mass: 0.7 } }), j = Math.max(0, (f - S(39.1)) / 60);
  if (f < S(en) - 2) return null;
  return (
    <div style={{ position: "absolute", left: x, top: 350, width: 410, height: 560, borderRadius: 40, background: "linear-gradient(170deg,#fff 40%,#dce6f3)", boxShadow: "0 50px 80px -24px #000a1ccc", transform: `translateY(${(1 - p) * -1000}px)` }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 128, borderRadius: "40px 40px 0 0", background: "linear-gradient(135deg,#4a8fd0,#1d5a94)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", gap: 16, fontFamily: M }}><span style={{ fontWeight: 500, fontSize: 52 }}>año</span><span style={{ ...ancha, fontSize: 84 }}>{n}</span></div>
      <div style={{ position: "absolute", left: 34, right: 34, bottom: 44, height: 330, display: "flex", alignItems: "flex-end", gap: 8, borderBottom: `4px solid ${MARINO}` }}>
        {m.map((h, i) => {
          const c = interpolate(f, [S(en) + 12 + i * 2, S(en) + 30 + i * 2], [0, 1], { ...lim, easing: suave }), o = j > 0 ? 0.24 * Math.sin(j * 9 + i * 1.9) * Math.min(1, j * 5) * Math.exp(-j * 1.6) : 0;
          return <div key={i} style={{ flex: 1, height: `${Math.min(1, Math.max(0.12, h + o)) * 100 * c}%`, borderRadius: "7px 7px 0 0", background: "linear-gradient(#4a8fd0,#0c3762)" }} />;
        })}
      </div>
    </div>
  );
};
const Anios: React.FC = () => {
  const { f, fps } = useVoz();
  const a = S(36.34), z = S(39.98);
  if (f < a || f >= z) return null;
  const sube = interpolate(f, [a, a + 16], [1920, 0], { ...lim, easing: suave }), c = spring({ frame: f - S(39.2), fps, config: { damping: 13, stiffness: 170, mass: 0.6 } });
  return (
    <AbsoluteFill style={{ transform: `translateY(${sube}px)`, background: "radial-gradient(1100px 900px at 20% 8%,#2a66a5 0%,#0c3762 45%,#021f40 100%)", boxShadow: "0 -30px 80px #001a3a99", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: -300, top: 200, width: 1800, height: 260, background: "linear-gradient(#ffffff00,#ffffff14,#ffffff00)", transform: "rotate(-32deg)" }} />
      <Anio en={36.5} x={110} n="1" m={M1} />
      <Anio en={37.68} x={560} n="2" m={M2} />
      <div style={{ ...cristal, left: 300, top: 980, width: 480, height: 116, borderRadius: 58, display: "flex", alignItems: "center", justifyContent: "center", gap: 20, transform: `scale(${f < S(39.2) ? 0 : c})`, fontFamily: M, fontWeight: 800, fontSize: 50, letterSpacing: "-.02em" }}>COMISIÓN<Visto en={39.45} t={58} claro /></div>
    </AbsoluteFill>
  );
};

const Taxes: React.FC = () => {
  const { f, fps } = useVoz();
  if (f < S(40.2) || f > S(42.6)) return null;
  const p = spring({ frame: f - S(40.28), fps, config: { damping: 15, stiffness: 130, mass: 0.7 } }), s = interpolate(f, [S(42.26), S(42.54)], [0, 1], { ...lim, easing: Easing.in(Easing.cubic) });
  const l = (i: number) => interpolate(f, [S(40.55 + i * 0.1), S(40.85 + i * 0.1)], [0, 1], { ...lim, easing: suave });
  return (
    <div style={{ ...cristal, left: 130, top: 330, width: 820, height: 280, transform: `translate(${(1 - p) * 1100}px,${-900 * s}px)` }}>
      <div style={{ position: "absolute", left: 40, top: 30, width: 176, height: 220, borderRadius: 14, background: "linear-gradient(160deg,#fff,#e3ebf5)", boxShadow: "0 26px 40px #001a3a88" }}>
        <div style={{ position: "absolute", left: 20, top: 22, width: 86, height: 16, borderRadius: 6, background: MARINO }} />
        <div style={{ position: "absolute", left: 20, right: 20, bottom: 24, height: 130, display: "flex", alignItems: "flex-end", gap: 8 }}>{[.45, .7, .55, .85, 1].map((h, i) => <div key={i} style={{ flex: 1, height: `${h * 100 * l(i)}%`, borderRadius: 4, background: "linear-gradient(#4a8fd0,#0c3762)" }} />)}</div>
      </div>
      <div style={{ position: "absolute", left: 262, top: 60, fontFamily: M, fontWeight: 500, fontSize: 54 }}>tus</div>
      <div style={{ ...ancha, position: "absolute", left: 258, top: 126, fontSize: 120 }}>TAXES</div>
      <div style={{ position: "absolute", right: 38, top: 40 }}><Visto en={41.05} t={76} claro /></div>
    </div>
  );
};

// ───── la llamada: el formulario y la flecha al botón
const Formulario: React.FC = () => {
  const { f, fps } = useVoz();
  if (f < S(47.55) || f > S(53.2)) return null;
  const p = spring({ frame: f - S(47.6), fps, config: { damping: 15, stiffness: 130, mass: 0.7 } });
  const q = spring({ frame: f - S(47.9), fps, config: { damping: 12, stiffness: 160, mass: 0.6 } }), bota = 14 * Math.abs(Math.sin(((f - S(47.9)) / 60) * Math.PI * 1.65));
  return <>
    <div style={{ ...cristal, left: 170, top: 290, width: 740, height: 410, transform: `translateY(${(1 - p) * -800}px)`, fontFamily: M }}>
      <div style={{ position: "absolute", left: 44, top: 34, fontWeight: 500, fontSize: 42, lineHeight: 1 }}>rellena el</div>
      <div style={{ ...ancha, position: "absolute", left: 41, top: 82, fontSize: 82 }}>FORMULARIO</div>
      {[48.0, 48.75, 49.5].map((s, i) => {
        const w = interpolate(f, [S(s), S(s) + 26], [0, [0.62, 0.8, 0.5][i]], { ...lim, easing: vaiven });
        return <div key={i} style={{ position: "absolute", left: 44, right: 44, top: 182 + i * 70, height: 54, borderRadius: 16, background: "linear-gradient(#fff,#e3ebf5)" }}>
          <div style={{ position: "absolute", left: 20, top: 20, height: 14, width: `${w * 85}%`, borderRadius: 7, background: MARINO }} />
          <div style={{ position: "absolute", right: 9, top: 8 }}><Visto en={s + 0.45} t={38} /></div>
        </div>;
      })}
    </div>
    <div style={{ position: "absolute", left: 480, top: 1300 + bota, width: 120, height: 120, borderRadius: 60, background: "linear-gradient(160deg,#2f73b3,#02244a)", boxShadow: "0 18px 40px #001a3a99, inset 0 2px 0 #ffffff55, 0 0 0 4px #ffffffe0", transform: `scale(${f < S(47.9) ? 0 : q})` }}>
      <svg viewBox="0 0 120 120" width={120} height={120}><path d="M60 30 V86 M36 64 L60 89 L84 64" fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" /></svg>
    </div>
  </>;
};
const Logo: React.FC = () => {
  const { f, fps } = useVoz();
  if (f < S(52.98)) return null;
  const a = interpolate(f, [S(52.98), S(52.98) + 14], [1920, 0], { ...lim, easing: suave }), p = spring({ frame: f - S(53.05), fps, config: { damping: 13, stiffness: 120, mass: 0.7 } }), n = interpolate(f, [S(53.3), S(53.6)], [0, 1], { ...lim, easing: suave });
  return (
    <AbsoluteFill style={{ transform: `translateY(${a}px)`, background: "radial-gradient(1000px 900px at 50% 40%,#0f4678 0%,#02244a 60%,#021b38 100%)" }}>
      <Img src={staticFile("logo.png")} style={{ position: "absolute", left: 540 - 260, top: 560, width: 520, transform: `scale(${0.8 + 0.2 * p})`, filter: "drop-shadow(0 30px 50px #000a1c99)" }} />
      <div style={{ position: "absolute", left: 0, width: 1080, top: 1065, textAlign: "center", color: "#fff", fontFamily: M, opacity: n, transform: `translateY(${(1 - n) * 20}px)` }}>
        <div style={{ fontWeight: 800, fontSize: 66, letterSpacing: ".02em" }}>ALEJANDRO MÉNDEZ</div>
        <div style={{ fontWeight: 500, fontSize: 38, letterSpacing: ".34em", marginTop: 6, marginRight: "-.34em", color: CIELO }}>REAL ESTATE</div>
      </div>
    </AbsoluteFill>
  );
};

// ───── el subtítulo: palabra a palabra, la clave en grande
const Texto: React.FC = () => {
  const v = useVoz(), { f } = v;
  const b = v.bloques.find((x) => f >= x.desde && f < x.hasta);
  if (!b) return null;
  const azul = f >= S(36.42) && f < S(39.98);
  const blanco = (f >= S(19.42) && f < S(22.7)) || (f >= S(6.46) && f < S(7.65)) || (f >= S(11.18) && f < S(14.41));
  // como en sus reels: una línea fina arriba y la clave debajo, grande y en mayúsculas
  const claves = b.palabras.filter((i) => v.palabras[i].clave), ult = claves.length ? claves[claves.length - 1] : Infinity;
  const finas = b.palabras.filter((i) => !v.palabras[i].clave && i < ult), cola = b.palabras.filter((i) => !v.palabras[i].clave && i > ult);
  const limpia = (x: string) => x.replace(/[.,]+$/, "");
  const largo = claves.map((i) => limpia(v.palabras[i].texto)).join(" ").length;
  const tam = Math.min(112, 800 / (largo * 0.735));
  const linea = (ids: number[], grande: boolean) => (
    <div style={{ display: "flex", justifyContent: "center", whiteSpace: "nowrap", columnGap: "0.24em", fontFamily: M, fontWeight: grande ? 800 : 500, fontSize: grande ? tam : Math.min(56, 840 / (ids.map((i) => v.palabras[i].texto).join(" ").length * 0.56)), letterSpacing: grande ? "-.025em" : "-.02em", lineHeight: grande ? 1 : 1.08 }}>
      {ids.map((i) => {
        const w = v.palabras[i], p = interpolate(f, [w.fs, w.fs + 7], [0, 1], { ...lim, easing: suave }), x = limpia(w.texto);
        return <span key={i} style={{ color: blanco ? MARINO : "#fff", textShadow: blanco ? undefined : "0 4px 22px #000000a0, 0 2px 6px #00000070", opacity: p, transform: `translateY(${(1 - p) * 16}px)`, filter: p < 1 ? `blur(${(1 - p) * 6}px)` : undefined }}>{grande ? x.toUpperCase() : x}</span>;
      })}
    </div>
  );
  return (
    <div style={{ position: "absolute", left: 80, width: 920, top: blanco || azul ? 1225 : 1080, height: 190, display: "flex", flexDirection: "column", justifyContent: "center" }}>
      {finas.length > 0 && linea(finas, false)}
      {claves.length > 0 && linea(claves, true)}
      {cola.length > 0 && linea(cola, false)}
    </div>
  );
};

export default function Video() {
  const { f } = useVoz();
  const z1 = interpolate(f, [0, S(3.2), S(4.9), S(5.3), S(5.88)], [1.12, 1.3, 1.36, 1.72, 1.78], { ...lim, easing: vaiven });
  const golpe = f >= S(4.06) ? 0.035 * Math.exp(-(f - S(4.06)) / 8) : 0;
  const z3 = f < S(9.3) ? interpolate(f, [S(7.65), S(9.3)], [2.0, 2.1], lim) : interpolate(f, [S(9.3), S(11.3)], [1.62, 1.8], lim);
  const z4 = interpolate(f, [S(14.41), S(16.46)], [1.45, 1.6], lim);
  // cortes y acercamientos del resto: uno por idea
  const zz = (t: [number, number, number, number][]) => { const q = t.find((k) => f < S(k[1])) ?? t[t.length - 1]; return interpolate(f, [S(q[0]), S(q[1])], [q[2], q[3]], lim); };
  const zoom3 = zz([[16.46, 19.6, 1.35, 1.5], [22.7, 24.1, 1.65, 1.72], [24.1, 30.1, 1.24, 1.3], [30.1, 31.65, 1.85, 1.98]]);
  const zoom4 = zz([[33.0, 34.12, 1.8, 1.88], [34.12, 36.6, 1.45, 1.56], [39.9, 42.33, 1.35, 1.42], [42.33, 42.99, 1.85, 1.92]]);
  const zoom5 = zz([[42.99, 47.45, 1.08, 1.16], [47.45, 53.4, 1.14, 1.22]]);
  const s2 = (f - S(7.65)) / 60 + 1.88;
  return (
    <AbsoluteFill style={{ background: MARINO }}>
      <Sequence durationInFrames={S(5.88)}><Toma src="s1.mp4" c={C1} seg={f / 60} z={z1 + golpe} y={interpolate(f, [S(4.9), S(5.4)], [830, 760], { ...lim, easing: vaiven })} /></Sequence>
      <Sequence from={S(5.88)} durationInFrames={S(7.65) - S(5.88)}><Toma src="s2.mp4" c={C2} seg={(f - S(5.88)) / 60} z={1.4} /></Sequence>
      <Sequence from={S(7.65)} durationInFrames={S(16.46) - S(7.65)} style={{ filter: f >= S(14.41) ? "brightness(.89)" : undefined }}><Sequence from={-S(1.88)}><Toma src="s2.mp4" c={C2} seg={s2} z={f < S(14.41) ? z3 : z4} y={f < S(9.3) ? 830 : f < S(14.41) ? 760 : 860} /></Sequence></Sequence>
      <AbsoluteFill style={{ background: `linear-gradient(#021f40${f < S(5) ? "66" : "26"},#021f4000 30%)` }} />
      <Sequence from={S(16.46)} durationInFrames={S(31.65) - S(16.46)}><Toma src="s3.mp4" c={C3} seg={f / 60 - 16.46} z={zoom3} y={f >= S(24.1) && f < S(30.1) ? interpolate(f, [S(28.3), S(28.8)], [965, 992], { ...lim, easing: vaiven }) : 780} x={540} /></Sequence>
      <Sequence from={S(31.65)} durationInFrames={S(33.0) - S(31.65)}><Toma src="s4.mp4" c={C4} seg={f / 60 - 31.65} z={1.3} y={780} x={540} /></Sequence>
      <Sequence from={S(33.0)} durationInFrames={S(42.99) - S(33.0)}><Sequence from={-S(1.58)}><Toma src="s4.mp4" c={C4} seg={f / 60 - 33.0 + 1.58} z={zoom4} y={f >= S(39.9) && f < S(42.33) ? 860 : 780} x={540} /></Sequence></Sequence>
      <Sequence from={S(42.99)} durationInFrames={S(53.4) - S(42.99)}><Toma src="s5.mp4" c={C5} seg={f / 60 - 42.99} z={zoom5} y={905} x={540} /></Sequence>
      <Billetes delante={false} />
      <Etiqueta />
      <Etiqueta en={43.15} toque={46.14} sube={47.2} antes="Vendes carros y pagas" previo={0} />
      <Billetes delante />
      <Tachado />
      <Cierre />
      <Mauricio />
      <Taxes />
      <Formulario />
      <Pila />
      <Constructora />
      <Anios />
      <Texto />
      <Logo />
      <Audio src={staticFile("sonidos/musica.wav")} volume={0.5} />
    </AbsoluteFill>
  );
}
