// Gancho B · «La cuenta en el móvil»: la calculadora del teléfono, enorme, con 500.000.000 ya tecleado y el dedo
// a punto de pulsar «×». La cuenta que «casi nadie hace», hecha delante de ti.
import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { useVoz } from "@motor";

const INTER = "Figtree";
const NARANJA = "#FF9F0A";

const teclas = [
  ["AC", "+/-", "%", "÷"],
  ["7", "8", "9", "×"],
  ["4", "5", "6", "−"],
  ["1", "2", "3", "+"],
];

export default function Video() {
  const { f, cue } = useVoz();
  const pulsa = cue("casi") - 6;
  const pulsado = f >= pulsa && f < pulsa + 10;
  const dedoY = interpolate(f, [pulsa - 24, pulsa, pulsa + 14], [120, 0, 60], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const zoom = interpolate(f, [0, 200], [1.06, 1.0]);
  const numero = "500.000.000";
  const escrito = f < 18 ? numero.slice(0, Math.max(3, Math.round((f / 18) * numero.length))) : numero;

  return (
    <AbsoluteFill style={{ background: "#050505", overflow: "hidden" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 50% at 50% 45%, rgba(255,159,10,0.12) 0%, rgba(0,0,0,0) 70%)" }} />
      {/* el teléfono, muy de cerca: llena la pantalla */}
      <div
        style={{
          position: "absolute",
          left: 60,
          top: 330,
          width: 960,
          height: 2000,
          borderRadius: 120,
          background: "#000",
          boxShadow: "0 0 0 14px #2a2a2e, 0 0 0 18px #5a5a60, 0 60px 120px rgba(0,0,0,0.8)",
          transform: `scale(${zoom})`,
          transformOrigin: "50% 30%",
          overflow: "hidden",
          fontFamily: INTER,
        }}
      >
        {/* la operación pequeña arriba */}
        <div style={{ position: "absolute", right: 70, top: 250, fontSize: 64, color: "#8e8e93", fontWeight: 400 }}>herencia</div>
        {/* el número */}
        <div style={{ position: "absolute", right: 60, top: 330, fontSize: 150, color: "#fff", fontWeight: 400, letterSpacing: -4 }}>{escrito}</div>
        {/* teclado */}
        <div style={{ position: "absolute", left: 50, top: 600, display: "grid", gridTemplateColumns: "repeat(4, 200px)", gap: 26 }}>
          {teclas.flat().map((t) => {
            const op = "÷×−+".includes(t);
            const gris = ["AC", "+/-", "%"].includes(t);
            const activo = t === "×" && pulsado;
            return (
              <div
                key={t}
                style={{
                  width: 200,
                  height: 200,
                  borderRadius: 100,
                  background: activo ? "#fff" : op ? NARANJA : gris ? "#a5a5a5" : "#333",
                  color: activo ? NARANJA : gris ? "#000" : "#fff",
                  fontSize: op ? 104 : 84,
                  fontWeight: 400,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: t === "×" ? `0 0 ${activo ? 70 : 30}px rgba(255,159,10,${activo ? 0.8 : 0.45})` : "none",
                }}
              >
                {t}
              </div>
            );
          })}
        </div>
      </div>
      {/* el dedo, llegando a «×» */}
      <div
        style={{
          position: "absolute",
          left: 840,
          top: 1170 + dedoY,
          width: 230,
          height: 760,
          borderRadius: "115px 115px 60px 60px",
          background: "linear-gradient(90deg,#b77b5c 0%,#e2a988 35%,#eab496 55%,#c48868 100%)",
          boxShadow: "-30px 40px 60px rgba(0,0,0,0.6)",
          transform: "rotate(-14deg)",
        }}
      >
        <div style={{ position: "absolute", left: 40, top: 26, width: 150, height: 190, borderRadius: "75px 75px 40px 40px", background: "linear-gradient(180deg,#f6d2c0,#e7b59c)", opacity: 0.9 }} />
      </div>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 120% 90% at 50% 45%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.6) 100%)" }} />
    </AbsoluteFill>
  );
}
