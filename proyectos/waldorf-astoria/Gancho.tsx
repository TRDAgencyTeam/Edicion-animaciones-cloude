// El gancho: los bloques de la torre REAL (recortados de la toma de John) flotan y caen encajando como Lego.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { useVoz } from "@motor";
import bloques from "./bloques.json";
import { Banda, Ladrillo } from "./Banda";
import { VIVO, cae, paso, rebote, sale } from "./util";

type Id = "c1" | "c2" | "c3" | "c4" | "c5";
const ORDEN: Id[] = ["c5", "c4", "c3", "c2", "c1"]; // de abajo arriba
const FLOTA: Record<Id, [number, number, number]> = { // x, y, giro cuando está suelto
  c5: [0, 0, 0], c4: [-6, -62, 2], c3: [34, -140, -3], c2: [40, -226, 3.4], c1: [-30, -330, -4],
};
const COLOR: Record<Id, string> = { c5: "#D8261A", c4: "#F4F1EC", c3: "#D8261A", c2: "#F4F1EC", c1: "#D8261A" };
// el borde de arriba de cada bloque, donde van los tetones de Lego
const TECHO: Record<Id, [number, number, number, number]> = {
  c5: [673, 572, 923, 582], c4: [652, 384, 886, 392], c3: [613, 230, 829, 243], c2: [598, 88, 808, 94], c1: [540, 0, 792, 0],
};
const puntos = (id: Id) => (bloques as unknown as Record<string, number[][]>)[id].map((p) => p.join(",")).join(" ");
export const CAIDA1 = ORDEN.map((_, i) => 0.3 + i * 0.15);
export const CAIDA2 = ORDEN.map((_, i) => 4.76 + i * 0.09);
const SUBE = 4.3;

export const Gancho: React.FC = () => {
  const { t } = useVoz();
  if (t > 5.22) return null; // el corte a la toma 2 es en 5.233
  const segunda = t >= SUBE;
  const caidas = segunda ? CAIDA2 : CAIDA1;
  const placa = segunda ? "B" : "A";
  const suelto = segunda ? paso(t, SUBE, SUBE + 0.24, sale) : 1;
  const activo = t < 2.34 || segunda;
  const golpe = [...CAIDA1, ...CAIDA2].reduce((s, c) => s + rebote(t, c, 3.2, 60, 16), 0);
  return (
    <AbsoluteFill style={{ transform: `translateY(${golpe}px)` }}>
      {activo && <Img src={staticFile(`cielo${placa}.png`)} style={{ position: "absolute", left: 0, top: 0 }} />}
      {/* la franja pasa por detrás de la torre */}
      <Banda a={0} b={2.34} x={34} y={322} tam={97} giro={-2.5} ancho={660} linea="¿BLOQUES DE" chip={<Ladrillo tam={47} />} texto="EN MIAMI?" />
      {activo && [...ORDEN].reverse().map((id) => {
        const i = ORDEN.indexOf(id);
        const k = suelto * (1 - paso(t, caidas[i] - 0.15, caidas[i], cae));
        const [x, y, r] = FLOTA[id];
        const vaiven = i === 0 ? 0 : Math.sin(t * 3.2 + i * 1.7);
        const [x1, y1, x2, y2] = TECHO[id];
        const cx = (x1 + x2) / 2;
        const lego = segunda ? suelto : 0;
        const n = 5;
        return (
          <div key={id} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1000, transformOrigin: `${cx}px ${y1 + 90}px`,
            transform: `translate(${(x + vaiven * 7) * k}px, ${(y + vaiven * 9) * k + rebote(t, caidas[i], 7)}px) rotate(${(r + vaiven * 0.6) * k}deg)` }}>
            {lego > 0 && (
              <svg width={1080} height={1000} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
                {Array.from({ length: n }, (_, j) => {
                  const q = (j + 0.5) / n, X = x1 + (x2 - x1) * q, Y = y1 + (y2 - y1) * q, w = ((x2 - x1) / n) * 0.62;
                  const alto = 17 * lego;
                  return <g key={j}><rect x={X - w / 2} y={Y - alto} width={w} height={alto + 5} rx={3} fill={COLOR[id]} /><rect x={X - w / 2} y={Y - alto} width={w} height={4} rx={2} fill="#fff" opacity={0.55} /><rect x={X + w * 0.22} y={Y - alto} width={w * 0.28} height={alto + 5} fill="#000" opacity={0.2} /></g>;
                })}
              </svg>
            )}
            <Img src={staticFile(`${id}${placa}.png`)} style={{ position: "absolute", left: 0, top: 0 }} />
            {lego > 0 && (
              <svg width={1080} height={1000} style={{ position: "absolute", left: 0, top: 0 }}>
                <polygon points={puntos(id)} fill={COLOR[id]} opacity={0.74 * lego} />
                <polygon points={puntos(id)} fill="none" stroke="#fff" strokeWidth={3} opacity={0.6 * lego} strokeLinejoin="round" />
              </svg>
            )}
          </div>
        );
      })}
      {/* «esta torre»: el contorno de cada bloque se dibuja en oro, de abajo arriba */}
      {t > 2.6 && t < SUBE && (
        <svg width={1080} height={1000} style={{ position: "absolute", left: 0, top: 0, filter: "drop-shadow(0 0 10px rgba(255,40,20,.9))" }}>
          {ORDEN.map((id, i) => (
            <polygon key={id} points={puntos(id)} pathLength={1} fill={VIVO} fillOpacity={0.3 * paso(t, 2.95 + i * 0.2, 3.2 + i * 0.2)} stroke={VIVO} strokeWidth={5} strokeLinejoin="round"
              strokeDasharray={1} strokeDashoffset={1 - paso(t, 2.7 + i * 0.2, 3.15 + i * 0.2)} opacity={paso(t, 2.68 + i * 0.2, 2.72 + i * 0.2)} />
          ))}
        </svg>
      )}
    </AbsoluteFill>
  );
};
