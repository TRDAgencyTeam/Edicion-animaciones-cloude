// El título del estilo que pidió el creador: línea blanca arriba y franja roja inclinada con el texto grueso.
import React from "react";
import { useVoz } from "@motor";
import { ROJO, cae, paso, sale } from "./util";

export const Banda: React.FC<{ a: number; b: number; linea: string; chip?: React.ReactNode; texto: string; y: number; x?: number; tam?: number; giro?: number; ancho?: number }> =
  ({ a, b, linea, chip, texto, y, x, tam = 104, giro = -2, ancho }) => {
    const { t } = useVoz();
    if (t < a || t >= b) return null;
    const ini = a <= 0; // el del primer fotograma ya está puesto
    const l = ini ? 1 : paso(t, a, a + 0.2, sale), e = ini ? 1 : paso(t, a + 0.05, a + 0.27, sale), f = paso(t, b - 0.16, b, cae);
    return (
      <div style={{ position: "absolute", top: y, left: x ?? 0, right: x === undefined ? 0 : undefined, display: "flex", flexDirection: "column", alignItems: x === undefined ? "center" : "flex-start",
        fontFamily: "Figtree", color: "#fff", whiteSpace: "nowrap", transform: `translateX(${-f * 1150}px)` }}>
        <div style={{ display: "flex", alignItems: "center", gap: tam * 0.14, marginLeft: x === undefined ? 0 : 14, fontWeight: 700, fontSize: tam * 0.5, lineHeight: 1.2, letterSpacing: 0.5, opacity: l, transform: `translateY(${(1 - l) * 34}px)`, textShadow: "0 2px 5px rgba(0,0,0,.5), 0 4px 22px rgba(0,0,0,.45)" }}>
          {linea}{chip}
        </div>
        <div style={{ marginTop: tam * 0.09, transform: `rotate(${giro}deg)`, transformOrigin: "0 50%", clipPath: `inset(-40px ${(1 - e) * 100}% -40px -40px)`, filter: "drop-shadow(0 8px 16px rgba(0,0,0,.35))" }}>
          <div style={{ background: `linear-gradient(180deg, #D0271A, ${ROJO} 45%, #B21A10)`, padding: `${tam * 0.1}px ${tam * 0.3}px ${tam * 0.12}px`, fontWeight: 800, fontSize: tam, lineHeight: 1.06, letterSpacing: -0.5, minWidth: ancho, textAlign: "left", fontVariantNumeric: "tabular-nums", textShadow: "0 3px 6px rgba(90,0,0,.45)" }}>
            <span style={{ display: "inline-block", transform: `translateX(${(1 - e) * -60}px)` }}>{texto}</span>
          </div>
        </div>
      </div>
    );
  };

/** la etiqueta blanca con forma de ladrillo */
export const Ladrillo: React.FC<{ tam: number }> = ({ tam }) => (
  <span style={{ position: "relative", background: "#fff", color: ROJO, borderRadius: tam * 0.14, padding: `0 ${tam * 0.28}px`, fontWeight: 800, fontSize: tam, lineHeight: 1.24, textShadow: "none", boxShadow: "0 4px 14px rgba(0,0,0,.35)" }}>
    {[0.12, 0.42, 0.72].map((q) => <span key={q} style={{ position: "absolute", left: `${q * 100}%`, top: -tam * 0.13, width: "17%", height: tam * 0.18, background: "#fff", borderRadius: `${tam * 0.06}px ${tam * 0.06}px 0 0` }} />)}
    <span style={{ position: "relative" }}>LEGO</span>
  </span>
);
