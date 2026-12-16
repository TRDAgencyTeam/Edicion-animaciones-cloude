// Gancho C · «El cheque de la herencia»: un cheque a nombre de «mis hijos» por $500.000.000, firmado a pluma sobre
// negro con luz cálida; un círculo rojo de bolígrafo sobre la cifra pregunta lo que casi nadie calcula.
import React from "react";
import { AbsoluteFill, Easing, interpolate, staticFile, delayRender, continueRender } from "remotion";
import { useVoz } from "@motor";

const MANO = "Caveat";
if (typeof document !== "undefined" && !(window as any).__caveat) {
  (window as any).__caveat = true;
  const h = delayRender("Caveat");
  new FontFace(MANO, `url(${staticFile("caveat-700.woff2")}) format("woff2")`, { weight: "700" })
    .load()
    .then((x) => { document.fonts.add(x); continueRender(h); })
    .catch(() => continueRender(h));
}

const TINTA = "#1d2a5c";
const ROJO = "#d8332a";

const Campo: React.FC<{ etiqueta: string; x: number; y: number; w: number; children: React.ReactNode }> = ({ etiqueta, x, y, w, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w }}>
    <div style={{ fontFamily: "Figtree", fontWeight: 700, fontSize: 20, letterSpacing: 3, color: "#7d7360" }}>{etiqueta}</div>
    <div style={{ borderBottom: "2px solid #a89c82", height: 70, position: "relative" }}>{children}</div>
  </div>
);

export default function Video() {
  const { f, cue } = useVoz();
  // la firma se está acabando en el primer fotograma; la pluma se levanta y se va
  const firma = interpolate(f, [0, 26], [0.35, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.quad) });
  const q = cue("quinientos");
  const acerca = interpolate(f, [q - 24, q + 36], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const duda = interpolate(f, [cue("casi") + 18, cue("casi") + 40], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const subraya = interpolate(f, [cue("pesos") - 10, cue("pesos") + 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const circulo = interpolate(f, [cue("casi") - 4, cue("casi") + 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const zoom = interpolate(f, [0, 240], [0.9, 0.86], { extrapolateRight: "clamp", easing: Easing.out(Easing.quad) }) * (1 + 0.28 * acerca);
  const pluma = interpolate(f, [26, 46], [0, 380], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) });

  return (
    <AbsoluteFill style={{ background: "#080706", overflow: "hidden" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 45% at 50% 50%, rgba(255,214,150,0.2) 0%, rgba(0,0,0,0) 70%)" }} />
      <div style={{ position: "absolute", left: 540 - 110 * acerca, top: 800 + 30 * acerca, transform: `translate(-50%,-50%) scale(${zoom}) rotate(${-4 + 2 * acerca}deg)` }}>
        <div
          style={{
            width: 1180,
            height: 560,
            borderRadius: 14,
            background:
              "repeating-radial-gradient(circle at 80% 30%, rgba(160,140,100,0.07) 0 3px, rgba(0,0,0,0) 3px 9px), linear-gradient(135deg,#f6efdc 0%,#ece1c5 100%)",
            boxShadow: "0 50px 100px rgba(0,0,0,0.75), inset 0 0 0 3px rgba(120,100,60,0.25)",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div style={{ position: "absolute", left: 50, top: 36, fontFamily: "Figtree", fontWeight: 800, fontSize: 34, letterSpacing: 8, color: "#3b3426" }}>HERENCIA</div>
          <div style={{ position: "absolute", right: 50, top: 40, fontFamily: "Figtree", fontWeight: 700, fontSize: 24, color: "#7d7360" }}>Bogotá, Colombia</div>
          <Campo etiqueta="PÁGUESE A" x={50} y={120} w={700}>
            <div style={{ fontFamily: MANO, fontWeight: 700, fontSize: 70, color: TINTA, position: "absolute", bottom: -6, left: 10 }}>mis hijos</div>
          </Campo>
          {/* la cifra */}
          <div style={{ position: "absolute", right: 50, top: 130, width: 360, height: 100, border: "3px solid #a89c82", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(255,255,255,0.4)" }}>
            <div style={{ fontFamily: "Figtree", fontWeight: 800, fontSize: 52, color: TINTA }}>$500.000.000</div>
          </div>
          <Campo etiqueta="LA SUMA DE" x={50} y={270} w={1080}>
            <div style={{ fontFamily: MANO, fontWeight: 700, fontSize: 62, color: TINTA, position: "absolute", bottom: -4, left: 10 }}>quinientos millones de pesos</div>
          </Campo>
          <Campo etiqueta="FIRMA" x={640} y={410} w={490}>
            <div style={{ fontFamily: MANO, fontWeight: 700, fontSize: 84, color: TINTA, position: "absolute", bottom: -14, left: 20, clipPath: `inset(-40% ${(1 - firma) * 100}% -40% 0)` }}>
              Papá
            </div>
          </Campo>
          {/* círculo rojo de bolígrafo a la cifra */}
          <svg width={1180} height={560} style={{ position: "absolute", left: 0, top: 0 }}>
            <path
              d="M960 118 C 1150 112, 1160 230, 990 246 C 840 258, 760 226, 772 176 C 784 128, 880 110, 1000 114"
              pathLength={1}
              fill="none"
              stroke={ROJO}
              strokeWidth={9}
              strokeLinecap="round"
              strokeDasharray="1 1"
              strokeDashoffset={1 - circulo}
            />
          </svg>
          <div style={{ position: "absolute", right: 70, top: 262, fontFamily: MANO, fontWeight: 700, fontSize: 64, color: ROJO, transform: "rotate(6deg)", clipPath: `inset(-30% ${(1 - duda) * 100}% -30% 0)` }}>¿de verdad?</div>
          {/* subrayado de la suma, en «pesos» */}
          <svg width={1180} height={560} style={{ position: "absolute", left: 0, top: 0 }}>
            <path d="M60 352 C 260 360, 520 344, 760 350" pathLength={1} fill="none" stroke={ROJO} strokeWidth={7} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - subraya} />
          </svg>
        </div>
        {/* la pluma que acaba de firmar */}
        <div style={{ position: "absolute", left: 1010, top: 470 + pluma * 0.4, width: 40, height: 520, transform: `translate(${pluma}px, 0) rotate(-35deg)`, transformOrigin: "top" }}>
          <div style={{ width: 0, height: 0, margin: "0 auto", borderLeft: "20px solid transparent", borderRight: "20px solid transparent", borderBottom: "60px solid #d6a640" }} />
          <div style={{ width: 40, height: 460, borderRadius: 14, background: "linear-gradient(90deg,#0b0b0e,#3a3a46 45%,#0b0b0e)", boxShadow: "20px 30px 40px rgba(0,0,0,0.6)" }} />
        </div>
      </div>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 120% 90% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.65) 100%)" }} />
    </AbsoluteFill>
  );
}
