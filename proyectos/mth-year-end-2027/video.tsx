// Montaje de tres tomas reales. cortes.json (fotogramas de cada toma, a 24 fps) manda en la imagen y en el sonido.
// Cada corte cambia de encuadre para que el salto dentro del mismo plano parezca un cambio de cámara.
import React from "react";
import { Subtitulo, useVoz } from "@motor";
import { AbsoluteFill, Easing, Freeze, OffthreadVideo, Sequence, interpolate, staticFile } from "remotion";
import cortes from "./cortes.json";

const ZOOM: Record<string, number> = { abierto: 1.02, medio: 1.24, cerca: 1.42 };
const quieto = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// siempre en negrita (todas las palabras son clave en subtitulos.txt) y sin recuadro; con borde: la blusa es blanca
const SUBTITULO = {"arriba": 1190, "tamano": 84, "interlineado": 96, "ancho": 860, "tinta": "#FFFFFF", "dicha": "#FFFFFF", "recuadro": false, "borde": {"color": "#0A1A5C", "grosor": 9, "sombra": "0 4px 22px rgba(5,14,60,0.55)"}} as const;

let acc = 0;
const PLANOS = cortes.map((c) => {
  const desde = acc;
  acc += c.a - c.de;
  return { ...c, desde, dura: c.a - c.de };
});
const HABLA = acc; // aquí acaba la última toma y empieza el cierre

const Toma: React.FC<{ toma: number; de: number; escala: number }> = ({ toma, de, escala }) => (
  <AbsoluteFill style={{ transform: `scale(${escala})`, transformOrigin: "48% 43%" }}>
    <OffthreadVideo muted src={staticFile(`toma${toma}.mp4`)} trimBefore={de} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
  </AbsoluteFill>
);

const Cierre: React.FC = () => {
  const { f } = useVoz();
  const ult = PLANOS[PLANOS.length - 1];
  const g = f - HABLA;
  const out = { ...quieto, easing: Easing.out(Easing.cubic) };
  const velo = interpolate(g, [0, 10], [0, 1], out);
  const linea = (d: number) => {
    const p = interpolate(g, [d, d + 9], [0, 1], out);
    return { opacity: p, transform: `translateY(${(1 - p) * 34}px)` };
  };
  const z = ZOOM[ult.plano] + 0.03;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: `blur(${velo * 26}px)`, transform: `scale(${1 + velo * 0.06})` }}>
        <Freeze frame={0}>
          <Toma toma={ult.toma} de={ult.a - 1} escala={z} />
        </Freeze>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(9,22,92,0.80), rgba(6,14,60,0.92))", opacity: velo }} />
      <AbsoluteFill style={{ top: 640, height: 560, fontFamily: "Figtree", fontWeight: 700, color: "#fff", textAlign: "center" }}>
        <div style={{ ...linea(4), fontSize: 66, lineHeight: "80px" }}>Here’s to a wonderful</div>
        <div style={{ ...linea(8), fontSize: 300, lineHeight: "300px", letterSpacing: -8 }}>2027</div>
        <div style={{ ...linea(14), fontSize: 44, lineHeight: "60px", marginTop: 26, color: "#8FDCFF" }}>Orlando · Kissimmee · Melbourne</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export default function Video() {
  const { f, frames } = useVoz();
  return (
    <AbsoluteFill style={{ background: "#0A1A5C" }}>
      {PLANOS.map((p, i) => (
        <Sequence key={i} from={p.desde} durationInFrames={p.dura}>
          <Toma toma={p.toma} de={p.de} escala={ZOOM[p.plano] + interpolate(f - p.desde, [0, p.dura], [0, 0.03], quieto)} />
        </Sequence>
      ))}
      {/* debajo del cierre, para que la última frase no se quede encima del 2027 */}
      {f < HABLA && <Subtitulo estilo={SUBTITULO} />}
      <Sequence from={HABLA} durationInFrames={Math.max(1, frames - HABLA)}>
        <Cierre />
      </Sequence>
    </AbsoluteFill>
  );
}
