// Las imágenes del proyecto que mandó el creador: la torre a pantalla completa y después los tres interiores juntos,
// apilados en franjas con marco de papel blanco (como la imagen de referencia que mandó).
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { useVoz } from "@motor";
import { Banda } from "./Banda";
import { lim, paso, sale } from "./util";

const INI = 22.8667, LAMINA = 23.8, FIN = 26.1, M = 30, ALTO = 600, ANCHO = 1020;
const PANELES: [number, string, number][] = [[23.8, "cocina.jpg", 1], [23.84, "comedor.jpg", -1], [23.88, "dormitorio.jpg", 1]];
export const enFotos = (t: number) => t >= INI - 0.001 && t < FIN - 0.01;
export const enLamina = (t: number) => t >= LAMINA - 0.001 && t < FIN - 0.01;

export const Proyecto: React.FC = () => {
  const { t } = useVoz();
  if (!enFotos(t)) return null;
  const sube = paso(t, LAMINA - 0.034, LAMINA + 0.22, sale), s = lim((t - INI) / 1.15);
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      {sube < 1 && <Img src={staticFile("exterior.jpg")} style={{ position: "absolute", height: 2130, width: "auto", maxWidth: "none", left: 0, top: 0, transform: `translate(-46px, ${-190 + 170 * s - sube * 1920}px)` }} />}
      {t >= LAMINA - 0.001 && (
        <AbsoluteFill style={{ transform: `translateY(${(1 - sube) * 1920}px)` }}>
          <Img src={staticFile("papel.jpg")} style={{ position: "absolute", left: 0, top: 0 }} />
          {PANELES.map(([a, src, dir], i) => {
            const e = i ? paso(t, a, a + 0.26, sale) : 1, q = lim((t - a) / (FIN - a));
            return (
              <div key={src} style={{ position: "absolute", left: M, top: M + i * (ALTO + M), width: ANCHO, height: ALTO, overflow: "hidden", transform: `translateY(${(1 - e) * (1950 - i * (ALTO + M))}px)`, boxShadow: "0 0 5px rgba(0,0,0,.35)" }}>
                <Img src={staticFile(src)} style={{ position: "absolute", left: 0, top: "50%", width: ANCHO, maxWidth: "none", transform: `translateY(-50%) translateX(${dir * (14 - 28 * q)}px) scale(${1.05 + 0.05 * q})` }} />
              </div>
            );
          })}
        </AbsoluteFill>
      )}
      <Banda a={23.85} b={99} x={64} y={548} tam={96} linea="UN PENTHOUSE" texto={`$${Math.round(3 + 47 * paso(t, 24.3, 25.0))} MILLONES`} />
    </AbsoluteFill>
  );
};
