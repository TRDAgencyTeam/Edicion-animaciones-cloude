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
  const zoom = interpolate(f, [0, 200], [1.06, 1.0], { extrapolateRight: "clamp" });
  // en el primer fotograma ya pone «500»; los seis ceros se teclean rápido, uno cada 4 fotogramas
  const ceros = Math.min(6, Math.floor((f + 2) / 4));
  const crudo = "500" + "0".repeat(ceros);
  const escrito = crudo.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const tam = crudo.length > 7 ? 150 : 178;
  // en «quinientos» la cifra se ilumina en oro; en «pesos», la etiqueta
  const q = cue("quinientos");
  const oro = interpolate(f, [q - 2, q + 8, q + 70], [0, 1, 0.35], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pesos = interpolate(f, [cue("pesos") - 4, cue("pesos") + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const empuja = interpolate(f, [q - 20, q + 40], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });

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
          transform: `scale(${zoom * (1 + 0.1 * empuja)})`,
          transformOrigin: "80% 22%",
          overflow: "hidden",
          fontFamily: INTER,
        }}
      >
        {/* la operación pequeña arriba */}
        <div style={{ position: "absolute", right: 70, top: 250, fontSize: 64, color: "#8e8e93", fontWeight: 400 }}>
          herencia{f >= pulsa ? " ×" : ""}
        </div>
        {/* el número */}
        <div
          style={{
            position: "absolute",
            right: 60,
            top: 330,
            fontSize: tam,
            color: `rgb(${255 - 13 * oro},${255 - 62 * oro},${255 - 177 * oro})`,
            fontWeight: 400,
            letterSpacing: -4,
            textShadow: `0 0 ${50 * oro}px rgba(242,193,78,${0.6 * oro})`,
          }}
        >
          {escrito}
        </div>
        <div style={{ position: "absolute", right: 70, top: 520, fontSize: 54, color: "#F2C14E", fontWeight: 700, letterSpacing: 4, opacity: pesos }}>PESOS COLOMBIANOS</div>
        {/* teclado */}
        <div style={{ position: "absolute", left: 50, top: 640, display: "grid", gridTemplateColumns: "repeat(4, 200px)", gap: 26 }}>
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
          top: 1210 + dedoY,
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
