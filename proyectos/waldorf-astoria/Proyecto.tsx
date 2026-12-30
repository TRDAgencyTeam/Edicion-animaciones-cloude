// Las imágenes del proyecto que mandó el creador, a pantalla completa y seguidas: cada una empuja a la anterior hacia arriba.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { useVoz } from "@motor";
import { Banda } from "./Banda";
import { lim, paso, sale } from "./util";

const FIN = 26.1;
// entra, archivo, alto al que se dibuja, x inicial y final (px), y inicial y final
const FOTOS: [number, string, number, number, number, number, number][] = [
  [22.8667, "exterior.jpg", 2130, -46, -46, -190, -20],
  [23.8, "cocina.jpg", 2000, -120, -330, -40, -40],
  [24.5667, "comedor.jpg", 2000, -330, -130, -40, -40],
  [25.3333, "dormitorio.jpg", 2000, -340, -1000, -40, -40],
];
export const enFotos = (t: number) => t >= FOTOS[0][0] - 0.001 && t < FIN - 0.01;

export const Proyecto: React.FC = () => {
  const { t } = useVoz();
  if (!enFotos(t)) return null;
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      {FOTOS.map(([a, src, h, x0, x1, y0, y1], i) => {
        const b = FOTOS[i + 1]?.[0] ?? FIN;
        if (t < a - 0.001 || t > b + 0.25) return null;
        const entra = i ? paso(t, a - 0.034, a + 0.2, sale) : 1, fuera = i < FOTOS.length - 1 ? paso(t, b - 0.034, b + 0.2, sale) : 0;
        const s = lim((t - a) / (b + 0.2 - a));
        return (
          <AbsoluteFill key={src} style={{ overflow: "hidden", transform: `translateY(${(1 - entra) * 1920 - fuera * 1920}px)` }}>
            <Img src={staticFile(src)} style={{ position: "absolute", height: h, width: "auto", maxWidth: "none", left: 0, top: 0, transform: `translate(${x0 + (x1 - x0) * s}px, ${y0 + (y1 - y0) * s}px)` }} />
          </AbsoluteFill>
        );
      })}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.08), transparent 30%, transparent 54%, rgba(0,0,0,.16) 64%, transparent 78%)" }} />
      <Banda a={23.8} b={99} x={44} y={320} tam={96} linea="UN PENTHOUSE" texto={`$${Math.round(3 + 47 * paso(t, 24.3, 25.0))} MILLONES`} />
    </AbsoluteFill>
  );
};
