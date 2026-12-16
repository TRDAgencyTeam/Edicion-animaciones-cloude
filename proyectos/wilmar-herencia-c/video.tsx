// Gancho C · «El cheque de la herencia»: un cheque a nombre de «mis hijos» por $500.000.000, firmado a pluma sobre
// negro con luz cálida; un círculo rojo de bolígrafo sobre la cifra pregunta lo que casi nadie calcula.
import React from "react";
import { AbsoluteFill, Easing, interpolate, staticFile, delayRender, continueRender } from "remotion";
import { useVoz } from "@motor";
import { Cuerpo, Titulo, useCorte } from "../wilmar-herencia-cuerpo/cuerpo";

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

type Toma = { en: number; dura: number; x: number; y: number; z: number; r: number };
function camara(f: number, tomas: Toma[]) {
  let c = { ...tomas[0] };
  for (const k of tomas.slice(1)) {
    const p = interpolate(f, [k.en, k.en + k.dura], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.6, 0, 0.25, 1) });
    c = { ...c, x: c.x + (k.x - c.x) * p, y: c.y + (k.y - c.y) * p, z: c.z + (k.z - c.z) * p, r: c.r + (k.r - c.r) * p };
  }
  return c;
}
const golpe = (f: number, en: number) => (f < en ? 0 : Math.exp(-(f - en) / 7) * Math.cos((f - en) / 2.2));

function Gancho() {
  const { f, cue } = useVoz();
  // la firma se está acabando en el primer fotograma; la pluma se levanta y se va
  const firma = interpolate(f, [0, 26], [0.35, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.quad) });
  const q = cue("quinientos");
  const acerca = interpolate(f, [q - 24, q + 36], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const duda = interpolate(f, [cue("casi") + 18, cue("casi") + 40], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const subraya = interpolate(f, [cue("pesos") - 10, cue("pesos") + 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const circulo = interpolate(f, [cue("casi") - 4, cue("casi") + 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  void acerca;
  // cámara sobre el cheque (coordenadas del cheque, 1180 × 560)
  const cam = camara(f, [
    { en: 0, dura: 1, x: 760, y: 470, z: 2.5, r: -12 },
    { en: 18, dura: 26, x: 590, y: 280, z: 0.92, r: -4 },
    { en: cue("herencia") - 4, dura: 26, x: 330, y: 170, z: 1.35, r: -6 },
    { en: cue("casi") - 12, dura: 16, x: 940, y: 200, z: 1.75, r: -2 },
    { en: cue("supongamos") - 6, dura: 20, x: 590, y: 280, z: 0.95, r: -4 },
    { en: q - 4, dura: 14, x: 900, y: 200, z: 1.45, r: -3 },
    { en: cue("pesos") - 14, dura: 22, x: 420, y: 330, z: 1.3, r: -5 },
  ]);
  const zoom = cam.z * (1 + 0.1 * Math.max(0, golpe(f, q)));
  const tiltX = Math.sin(f / 40) * 6, tiltY = Math.cos(f / 55) * 7;
  const brilloPapel = ((f % 150) / 150) * 2.4 - 0.7;
  const pluma = interpolate(f, [26, 46], [0, 380], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) });

  return (
    <AbsoluteFill style={{ background: "#080706" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 45% at 50% 50%, rgba(255,214,150,0.2) 0%, rgba(0,0,0,0) 70%)" }} />
      <div style={{ position: "absolute", left: 0, top: 0, perspective: 2600, width: 1080, height: 1920 }}>
      <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transformStyle: "preserve-3d", transform: `translate(540px, 780px) scale(${zoom}) rotate(${cam.r}deg) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translate(${-cam.x}px, ${-cam.y}px)` }}>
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
        {/* reflejo de luz que barre el papel */}
        <div style={{ position: "absolute", left: 0, top: 0, width: 1180, height: 560, borderRadius: 14, pointerEvents: "none", background: `linear-gradient(110deg, rgba(255,255,255,0) ${brilloPapel * 100 - 12}%, rgba(255,255,255,0.32) ${brilloPapel * 100}%, rgba(255,255,255,0) ${brilloPapel * 100 + 12}%)` }} />
        {/* la pluma que acaba de firmar */}
        <div style={{ position: "absolute", left: 660 + firma * 175 - 20, top: 455 + Math.sin(f * 1.3) * (firma < 1 ? 14 : 0) + pluma * 0.4, width: 40, height: 520, opacity: 1 - pluma / 380, transform: `translate(${pluma}px, ${-pluma * 0.5}px) rotate(-35deg)`, transformOrigin: "top" }}>
          <div style={{ width: 0, height: 0, margin: "0 auto", borderLeft: "20px solid transparent", borderRight: "20px solid transparent", borderBottom: "60px solid #d6a640" }} />
          <div style={{ width: 40, height: 460, borderRadius: 14, background: "linear-gradient(90deg,#0b0b0e,#3a3a46 45%,#0b0b0e)", boxShadow: "20px 30px 40px rgba(0,0,0,0.6)" }} />
        </div>
      </div>
      </div>
      <AbsoluteFill style={{ background: "#FFF1D0", opacity: interpolate(f, [q, q + 3, q + 14], [0, 0.3, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />
    </AbsoluteFill>
  );
}

// el vídeo entero: el gancho y, justo antes de «En Colombia», un latigazo con desenfoque que entra en el cuerpo
export default function Video() {
  const { f } = useVoz();
  const corte = useCorte();
  const T = 9;
  const sale = interpolate(f, [corte - T, corte], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) });
  const entra = interpolate(f, [corte, corte + T + 4], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ background: "#080706" }}>
      {/* la escena se encoge hacia abajo para dejarle sitio arriba al título */}
      <AbsoluteFill style={{ transformOrigin: "540px 1520px", transform: "scale(0.8)", clipPath: "inset(0 -20% -20% -20%)" }}>
      {f < corte && (
        <AbsoluteFill style={{ transform: `scale(${1 + 0.9 * sale}) rotate(${-10 * sale}deg)`, filter: `blur(${sale * 34}px)`, opacity: 1 - 0.3 * sale }}>
          <Gancho />
        </AbsoluteFill>
      )}
      {f >= corte && (
        <AbsoluteFill style={{ transform: `scale(${1 - 0.35 * entra}) rotate(${12 * entra}deg)`, filter: entra > 0.01 ? `blur(${entra * 34}px)` : undefined }}>
          <Cuerpo />
        </AbsoluteFill>
      )}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 120% 90% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.7) 100%)" }} />
      <Titulo />
    </AbsoluteFill>
  );
}
