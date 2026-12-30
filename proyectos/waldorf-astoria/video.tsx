import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, staticFile } from "remotion";
import { Subtitulo, useVoz } from "@motor";
import { Banda } from "./Banda";
import { Gancho } from "./Gancho";
import { Torre3D, en3D } from "./Torre3D";
import { Proyecto, enFotos, enLamina } from "./Proyecto";
import { ROJO, paso, sale } from "./util";

const SUB = { tamano: 70, interlineado: 84, ancho: 800, dicha: "#F1EEE6", borde: { color: "#000", grosor: 5, sombra: "0 4px 14px rgba(0,0,0,.5)" }, recuadro: { color: "#D8261A", relleno: 0.16, trazo: 3, tirador: 22, retardo: 5 } } as const;
const ARRIBA = { ...SUB, arriba: 1236 };
const ABAJO = { ...SUB, arriba: 1350 }; // en las tomas de cara, por debajo de la barbilla

/** John recortado, delante de los títulos */
const Delante: React.FC = () => {
  const { f, t } = useVoz();
  const hay = (t >= 5.23 && f < 231) || (f >= 450 && f < 627) || (f >= 783 && f < 817) || (f >= 903 && f < 1032) || f >= 1109;
  return hay ? <Img src={staticFile(`corte/${String(Math.min(f, 1179)).padStart(4, "0")}.webp`)} style={{ position: "absolute", left: 0, top: 0 }} /> : null;
};

const Opcion: React.FC<{ a: number; txt: string; rojo?: boolean }> = ({ a, txt, rojo }) => {
  const { t } = useVoz();
  const e = paso(t, a, a + 0.22, sale);
  return <div style={{ opacity: e, transform: `translateY(${(1 - e) * 50}px) rotate(-2deg)`, background: rojo ? ROJO : "#fff", color: rojo ? "#fff" : ROJO, fontFamily: "Figtree", fontWeight: 800, fontSize: 66, lineHeight: 1.1, padding: "10px 32px 13px", borderRadius: rojo ? 0 : 14, boxShadow: "0 10px 26px rgba(0,0,0,.4)" }}>{txt}</div>;
};

export default function Video() {
  const { t } = useVoz();
  // la cámara entra despacio en John; en las tomas de cara (desde 15 s) se sube el encuadre para que quepa el subtítulo
  const cara = t >= 14.99;
  const inicio = [15, 17.13, 18.93, 26.1, 30.1, 33.3, 36.96].filter((x) => t >= x - 0.01).pop() ?? 0;
  const z = t < 5.22 ? 1 + 0.045 * (t / 5.22) : !cara ? 1.04 + 0.05 * paso(t, 5.22, 7.7) : 1.08 + (inicio === 17.13 || inicio === 33.3 ? 0.05 : 0) + 0.012 * (t - inicio);
  const origen = t < 5.22 ? "60% 30%" : cara ? "50% 100%" : "50% 45%";
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {!en3D(t) && (
        <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: origen }}>
          <OffthreadVideo src={staticFile("john.mp4")} muted />
          <Gancho />
          <Banda a={5.4} b={7.69} y={628} tam={98} linea="EN DOWNTOWN MIAMI" texto="WALDORF ASTORIA" />
          <Banda a={15.5} b={17.13} y={500} tam={150} linea="ENTREGA ESTIMADA" texto="AÑO 2028" />
          <Banda a={17.25} b={20.88} y={520} tam={124} linea="¿CUÁNTO CUESTA" texto="VIVIR AQUÍ?" />
          <Banda a={30.9} b={33.28} y={572} tam={93} linea="IMAGINA TENER AQUÍ" texto="TU APARTAMENTO" />
          <Banda a={37.0} b={99} y={500} tam={112} linea="Y TÚ, ¿QUÉ DICES?" texto="¿VIVIRÍAS AHÍ?" />
          <Delante />
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 58%, rgba(0,0,0,.2) 70%, rgba(0,0,0,.25))" }} />
      {enFotos(t) ? <Proyecto /> : <Torre3D />}
      {t > 37.62 && <div style={{ position: "absolute", left: 0, right: 0, top: 1330, display: "flex", justifyContent: "center", gap: 34 }}><Opcion a={37.65} txt="SÍ, SIN MIEDO" /><Opcion a={37.85} txt="JAMÁS" rojo /></div>}
      {t < 37.62 && <Subtitulo estilo={((cara && !en3D(t)) || enLamina(t) ? ABAJO : ARRIBA) as never} />}
    </AbsoluteFill>
  );
}
