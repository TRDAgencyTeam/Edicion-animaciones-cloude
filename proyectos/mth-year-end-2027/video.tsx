// Montaje de tres tomas reales. cortes.json (fotogramas de cada toma, a 24 fps) manda en la imagen y en el sonido.
// Cada corte cambia de encuadre para que el salto dentro del mismo plano parezca un cambio de cámara.
import React from "react";
import { Subtitulo, useVoz } from "@motor";
import { AbsoluteFill, Freeze, OffthreadVideo, Sequence, interpolate, staticFile } from "remotion";
import cortes from "./cortes.json";
import { Cierre } from "./cierre";

const ZOOM: Record<string, number> = { abierto: 1.02, medio: 1.24, cerca: 1.42 };
const quieto = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// siempre en negrita y sin contorno (lo pidió el creador): se lee sobre la blusa blanca por la sombra difusa y el velo
const SUBTITULO = {
  arriba: 1190, tamano: 84, interlineado: 96, ancho: 860, tinta: "#FFFFFF", dicha: "#FFFFFF", recuadro: false,
  borde: { color: "transparent", grosor: 0, sombra: "0 3px 8px rgba(0,0,0,0.55), 0 0 30px rgba(0,0,0,0.55)" },
} as const;

let acc = 0;
const PLANOS = cortes.map((c) => {
  const desde = acc;
  acc += c.a - c.de;
  return { ...c, desde, dura: c.a - c.de };
});
const HABLA = acc; // aquí acaba la última toma y empieza el cierre

const ULT = PLANOS[PLANOS.length - 1];

const Toma: React.FC<{ toma: number; de: number; escala: number }> = ({ toma, de, escala }) => (
  <AbsoluteFill style={{ transform: `scale(${escala})`, transformOrigin: "48% 43%" }}>
    <OffthreadVideo muted src={staticFile(`toma${toma}.mp4`)} trimBefore={de} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
  </AbsoluteFill>
);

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
      <AbsoluteFill style={{ background: "radial-gradient(58% 13% at 50% 65.5%, rgba(10,14,34,0.42), rgba(10,14,34,0.26) 55%, transparent)" }} />
      {f < HABLA && <Subtitulo estilo={SUBTITULO} />}
      <Sequence from={HABLA} durationInFrames={Math.max(1, frames - HABLA)}>
        <Freeze frame={0}>
          <Toma toma={ULT.toma} de={ULT.a - 1} escala={ZOOM[ULT.plano] + 0.03} />
        </Freeze>
        <Cierre g={f - HABLA} />
      </Sequence>
    </AbsoluteFill>
  );
}
