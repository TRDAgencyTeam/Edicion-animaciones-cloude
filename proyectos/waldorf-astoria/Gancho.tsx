// El gancho: los bloques de la torre REAL (recortados de la toma de John) flotan y caen encajando como Lego.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { useVoz } from "@motor";
import bloques from "./bloques.json";
import { ORO, cae, paso, rebote, sale } from "./util";

type Id = "c1" | "c2" | "c3" | "c4" | "c5";
const ORDEN: Id[] = ["c5", "c4", "c3", "c2", "c1"]; // de abajo arriba
const FLOTA: Record<Id, [number, number, number]> = { // x, y, giro cuando está suelto
  c5: [0, 0, 0], c4: [30, -62, 2], c3: [-44, -140, -3], c2: [40, -226, 3.4], c1: [-30, -330, -4],
};
const COLOR: Record<Id, string> = { c5: "#F2C230", c4: "#E2342D", c3: "#1F7BE0", c2: "#38B34A", c1: "#F2C230" };
// el borde de arriba de cada bloque, donde van los tetones de Lego
const TECHO: Record<Id, [number, number, number, number]> = {
  c5: [673, 572, 923, 582], c4: [652, 384, 886, 392], c3: [613, 230, 829, 243], c2: [598, 88, 808, 94], c1: [540, 0, 792, 0],
};
const puntos = (id: Id) => (bloques as unknown as Record<string, number[][]>)[id].map((p) => p.join(",")).join(" ");
export const CAIDA1 = ORDEN.map((_, i) => 0.3 + i * 0.15);
export const CAIDA2 = ORDEN.map((_, i) => 4.76 + i * 0.09);
const SUBE = 4.3;

const Titulo: React.FC<{ t: number }> = ({ t }) => {
  const fuera = paso(t, 2.06, 2.3, cae);
  if (fuera >= 1) return null;
  const l = (txt: string, tam: number, color: string, i: number) => (
    <div style={{ fontSize: tam, lineHeight: 1.08, color, transform: `translateX(${-fuera * (560 + i * 60)}px) translateY(${rebote(t, CAIDA1[i], 9)}px)` }}>{txt}</div>
  );
  return (
    <div style={{ position: "absolute", left: 56, top: 292, fontFamily: "Anton", textShadow: "0 6px 26px rgba(4,20,50,.45)" }}>
      {l("¿BLOQUES", 122, "#fff", 0)}
      {l("DE LEGO", 137, "#FFD23C", 1)}
      {l("EN DOWNTOWN?", 78, "#fff", 2)}
    </div>
  );
};

export const Gancho: React.FC = () => {
  const { t } = useVoz();
  if (t > 5.22) return null; // el corte a la toma 2 es en 5.233
  const segunda = t >= SUBE;
  const caidas = segunda ? CAIDA2 : CAIDA1;
  const placa = segunda ? "B" : "A";
  const suelto = segunda ? paso(t, SUBE, SUBE + 0.24, sale) : 1;
  const activo = t < CAIDA1[4] + 0.4 || segunda;
  const golpe = [...CAIDA1, ...CAIDA2].reduce((s, c) => s + rebote(t, c, 3.2, 60, 16), 0);
  return (
    <AbsoluteFill style={{ transform: `translateY(${golpe}px)` }}>
      {activo && <Img src={staticFile(`cielo${placa}.png`)} style={{ position: "absolute", left: 0, top: 0 }} />}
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
                <polygon points={puntos(id)} fill={COLOR[id]} opacity={0.62 * lego} />
                <polygon points={puntos(id)} fill="none" stroke="#fff" strokeWidth={3} opacity={0.6 * lego} strokeLinejoin="round" />
              </svg>
            )}
          </div>
        );
      })}
      {/* «esta torre»: el contorno de cada bloque se dibuja en oro, de abajo arriba */}
      {t > 2.6 && t < SUBE && (
        <svg width={1080} height={1000} style={{ position: "absolute", left: 0, top: 0, filter: "drop-shadow(0 0 10px rgba(255,190,70,.9))" }}>
          {ORDEN.map((id, i) => (
            <polygon key={id} points={puntos(id)} pathLength={1} fill={ORO} fillOpacity={0.2 * paso(t, 2.95 + i * 0.2, 3.2 + i * 0.2)} stroke={ORO} strokeWidth={5} strokeLinejoin="round"
              strokeDasharray={1} strokeDashoffset={1 - paso(t, 2.7 + i * 0.2, 3.15 + i * 0.2)} opacity={paso(t, 2.68 + i * 0.2, 2.72 + i * 0.2)} />
          ))}
        </svg>
      )}
      <Titulo t={t} />
    </AbsoluteFill>
  );
};
