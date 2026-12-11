// «Cuánto invertir en anuncios sin tener sueldo fijo» · Mauro · guion 2.
// De momento: el gancho (1 CASA = 8 MESES), para aprobar el primer fotograma.
import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { useVoz } from "@motor";
import { C, POP, SERIF, Casa, FondoNoche, LogoFB, LogoIG, clamp, rebote, salir } from "./kit";

const MESES = ["ENE", "FEB", "MAR", "ABR", "MAY", "JUN", "JUL", "AGO"];

/** cue con plan B mientras no hay voz: segundos aproximados del guion cronometrado */
function useCue() {
  const v = useVoz();
  return (palabra: string, vez = 1, plan = 0) => {
    try {
      return v.cue(palabra, vez);
    } catch {
      return Math.round(plan * v.fps);
    }
  };
}

function Mes({ i, lleno, apagado }: { i: number; lleno: number; apagado: number }) {
  const ig = i % 2 === 1;
  return (
    <div
      style={{
        width: 160,
        height: 156,
        borderRadius: 22,
        background: "#fff",
        overflow: "hidden",
        boxShadow: "0 14px 34px rgba(0,0,0,0.45)",
        filter: `grayscale(${apagado})`,
        opacity: 1 - 0.55 * apagado,
        transform: `scale(${0.9 + 0.1 * rebote(lleno)})`,
        position: "relative",
      }}
    >
      <div style={{ height: 46, background: C.azul, color: "#fff", fontFamily: POP, fontWeight: 800, fontSize: 28, display: "flex", alignItems: "center", justifyContent: "center", letterSpacing: 2 }}>
        {MESES[i]}
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, height: 118 }}>
        {ig ? <LogoIG s={40} /> : <LogoFB s={40} />}
        <div style={{ fontFamily: POP, fontWeight: 800, fontSize: 30, color: C.tinta, opacity: 0.25 + 0.75 * clamp(lleno * 2) }}>$1.000</div>
      </div>
      {apagado > 0.5 && (
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ background: C.grafito, color: "#fff", fontFamily: POP, fontWeight: 800, fontSize: 22, padding: "6px 12px", borderRadius: 8, transform: "rotate(-10deg)" }}>APAGADO</div>
        </div>
      )}
    </div>
  );
}

function Gancho() {
  const { f, fps } = useVoz();
  const cue = useCue();
  const fOcho = cue("ocho", 1, 2.0);
  const fApaga = cue("apaga", 1, 8.6);
  const fSegundo = cue("segundo", 1, 9.4);
  // en el fotograma 0 ya está la promesa entera: la casa vendida y sus 8 meses pagados
  const lleno = (i: number) => (f < 3 ? 1 : salir((f - fOcho - i * 2) / 8) * 0.6 + 0.4);
  const apagado = (i: number) => (i < 2 ? 0 : clamp((f - fSegundo - (i - 2) * 3) / 6));
  const golpe = 1 + 0.05 * Math.max(0, 1 - Math.abs(f - fOcho) / 6);
  const cam = interpolate(f, [0, 11 * fps], [1, 1.07], { extrapolateRight: "clamp" });
  const off = clamp((f - fApaga) / 6);
  return (
    <AbsoluteFill>
      <FondoNoche f={f} />
      <AbsoluteFill style={{ transform: `scale(${cam * golpe})`, transformOrigin: "540px 820px" }}>
        {/* la ecuación */}
        <div style={{ position: "absolute", top: 290, width: 1080, textAlign: "center", fontFamily: POP, fontWeight: 900, color: "#fff", fontSize: 108, lineHeight: 1, letterSpacing: -2 }}>
          1 CASA <span style={{ color: C.turq }}>=</span> <span style={{ color: C.verde }}>8 MESES</span>
        </div>
        <div style={{ position: "absolute", top: 420, width: 1080, display: "flex", justifyContent: "center", alignItems: "center", gap: 16, fontFamily: POP, fontWeight: 700, color: "#fff", fontSize: 38, letterSpacing: 1 }}>
          DE ANUNCIOS EN <LogoFB s={52} /> <LogoIG s={52} />
        </div>
        {/* la casa vendida, con luz */}
        <div style={{ position: "absolute", left: 540 - 300, top: 500, width: 600, height: 420, borderRadius: "50%", background: `radial-gradient(closest-side, rgba(255,201,74,0.35), transparent)` }} />
        <div style={{ position: "absolute", left: 540 - 200, top: 530 }}>
          <Casa w={400} vendida={1} />
        </div>
        {/* el dinero baja de la casa a los meses */}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {MESES.map((_, i) => {
            const x = 246 + (i % 4) * 196;
            const y = i < 4 ? 960 : 1136;
            const k = ((f * 0.02 + i * 0.13) % 1);
            const px = interpolate(k, [0, 1], [540, x]);
            const py = interpolate(k, [0, 1], [880, y]) - Math.sin(k * Math.PI) * 60;
            return (
              <g key={i} opacity={1 - apagado(i)}>
                <path d={`M540 880 Q${(540 + x) / 2} ${(880 + y) / 2 - 80} ${x} ${y}`} stroke={C.oro} strokeWidth={3} strokeDasharray="6 12" fill="none" opacity={0.45} />
                <circle cx={px} cy={py} r={13} fill={C.oro} stroke={C.oroOsc} strokeWidth={3} />
              </g>
            );
          })}
        </svg>
        {/* 8 meses de anuncios */}
        <div style={{ position: "absolute", left: 0, top: 960, width: 1080, display: "grid", gridTemplateColumns: "repeat(4, 160px)", columnGap: 36, rowGap: 20, justifyContent: "center" }}>
          {MESES.map((_, i) => (
            <Mes key={i} i={i} lleno={lleno(i)} apagado={apagado(i)} />
          ))}
        </div>
        {/* el interruptor del segundo mes */}
        {off > 0 && (
          <div style={{ position: "absolute", left: 488, top: 896, transform: `scale(${rebote(off)})` }}>
            <div style={{ width: 120, height: 60, borderRadius: 30, background: C.grafito, border: "4px solid #fff", position: "relative" }}>
              <div style={{ position: "absolute", top: 4, left: interpolate(clamp((f - fSegundo) / 5), [0, 1], [64, 4]), width: 44, height: 44, borderRadius: 22, background: C.rojo }} />
            </div>
          </div>
        )}
      </AbsoluteFill>
      <Sub texto="Una sola casa" clave="vendida" />
    </AbsoluteFill>
  );
}

/** subtítulo de Mauro: Poppins, clave en DM Serif cursiva verde, centrado en y 1300 */
function Sub({ texto, clave }: { texto: string; clave?: string }) {
  return (
    <div style={{ position: "absolute", top: 1318, left: 130, width: 820, textAlign: "center", lineHeight: 1.05 }}>
      <span style={{ fontFamily: POP, fontWeight: 800, fontSize: 62, color: "#fff", WebkitTextStroke: "10px #061615", paintOrder: "stroke fill" }}>{texto} </span>
      {clave && <span style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 88, color: C.verde, WebkitTextStroke: "10px #061615", paintOrder: "stroke fill" }}>{clave}</span>}
    </div>
  );
}

export default function Video() {
  return <Gancho />;
}
