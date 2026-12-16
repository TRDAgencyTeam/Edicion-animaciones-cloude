// Gancho B · «La cuenta en el móvil»: arranca pegado a la cifra mientras se teclea 500.000.000, se abre al teléfono,
// empuja al dedo que pulsa «×» y vuelve a la cifra, que se enciende en oro en «quinientos».
// Todo lo importante queda en la zona segura de Instagram (y 260–1520, x 70–970).
import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { useVoz } from "@motor";
import { Cuerpo, Titulo, useCorte } from "../wilmar-herencia-cuerpo/cuerpo";

const LETRA = "Figtree";
const NARANJA = "#FF9F0A";
const ORO = "#F2C14E";

const teclas = [
  ["AC", "+/-", "%", "÷"],
  ["7", "8", "9", "×"],
  ["4", "5", "6", "−"],
  ["1", "2", "3", "+"],
];

// el teléfono, en coordenadas de la escena
const TEL = { x: 60, y: 260, w: 960 };
const TECLADO = { x: TEL.x + 50, y: TEL.y + 640, lado: 200, hueco: 26 };
const centroTecla = (fila: number, col: number) => ({
  x: TECLADO.x + col * (TECLADO.lado + TECLADO.hueco) + TECLADO.lado / 2,
  y: TECLADO.y + fila * (TECLADO.lado + TECLADO.hueco) + TECLADO.lado / 2,
});
const POR = centroTecla(1, 3);

type Toma = { en: number; dura: number; x: number; y: number; z: number; r: number };
function camara(f: number, tomas: Toma[]) {
  let c = { ...tomas[0] };
  for (const k of tomas.slice(1)) {
    const p = interpolate(f, [k.en, k.en + k.dura], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.6, 0, 0.25, 1) });
    c = { ...c, x: c.x + (k.x - c.x) * p, y: c.y + (k.y - c.y) * p, z: c.z + (k.z - c.z) * p, r: c.r + (k.r - c.r) * p };
  }
  return c;
}
const golpe = (f: number, en: number) => (f < en ? 0 : Math.exp(-(f - en) / 7) * Math.cos((f - en) / 2.2));
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

function Gancho() {
  const { f, cue } = useVoz();
  const pulsa = cue("casi") - 3;
  const q = cue("quinientos");
  const esto = cue("esto");

  // los seis ceros, uno cada 4 fotogramas
  const tiempos = [2, 6, 10, 14, 18, 22];
  const ceros = tiempos.filter((t) => f >= t).length;
  const crudo = "500" + "0".repeat(ceros);
  const escrito = crudo.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const ultimo = tiempos[ceros - 1] ?? -99;
  const salta = 1 + 0.12 * Math.max(0, golpe(f, ultimo));
  const destello = interpolate(f - ultimo, [0, 10], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // como el cheque: primerísimo plano, latigazos de un detalle a otro en cada palabra y el plano ladeado
  const her = cue("herencia"), sup = cue("supongamos"), pes = cue("pesos");
  const cam = camara(f, [
    { en: 0, dura: 1, x: 840, y: 690, z: 2.7, r: -10 },
    { en: 4, dura: 20, x: 700, y: 690, z: 2.3, r: -6 },
    { en: her - 6, dura: 18, x: 540, y: 900, z: 0.95, r: -3 },
    { en: pulsa - 16, dura: 14, x: POR.x - 40, y: POR.y - 40, z: 1.9, r: 6 },
    { en: esto - 6, dura: 16, x: 620, y: 690, z: 1.6, r: -5 },
    { en: sup - 6, dura: 18, x: 540, y: 900, z: 0.95, r: 0 },
    { en: q - 4, dura: 12, x: 545, y: 720, z: 1.14, r: -3 },
    { en: pes - 14, dura: 22, x: 570, y: 760, z: 1.2, r: 3 },
  ]);
  const z = cam.z * (1 + 0.1 * Math.max(0, golpe(f, q)) + 0.06 * Math.max(0, golpe(f, pulsa)));
  // flota en 3D, como el cheque
  const ladeo = Math.cos(f / 55) * 7;
  const cabeceo = Math.sin(f / 40) * 6;
  const reflejo = ((f % 150) / 150) * 2.4 - 0.7;

  // el dedo: entra por abajo a la derecha, se posa en «×», pulsa y se va
  const dedoEntra = interpolate(f, [pulsa - 26, pulsa - 4], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const dedoSale = interpolate(f, [esto - 10, esto + 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) });
  const aprieta = interpolate(f, [pulsa - 4, pulsa, pulsa + 8], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const dedoX = POR.x - 30 + (dedoEntra + dedoSale) * 420;
  const dedoY = POR.y - 40 + (dedoEntra + dedoSale) * 700 + aprieta * 14;

  const oro = interpolate(f, [q - 2, q + 6, q + 80], [0, 1, 0.45], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const barrido = interpolate(f, [q, q + 24], [-0.3, 1.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pesos = interpolate(f, [cue("pesos") - 4, cue("pesos") + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(2.2)) });

  return (
    <AbsoluteFill style={{ background: "#050505", perspective: 2400 }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 50% at 50% 45%, rgba(255,159,10,${0.1 + 0.25 * oro}) 0%, rgba(0,0,0,0) 70%)` }} />
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          transformOrigin: "0 0",
          transform: `translate(540px, 880px) scale(${z}) rotate(${cam.r}deg) rotateY(${ladeo}deg) rotateX(${cabeceo}deg) translate(${-cam.x}px, ${-cam.y}px)`,
        }}
      >
        {/* el teléfono */}
        <div
          style={{
            position: "absolute",
            left: TEL.x,
            top: TEL.y,
            width: TEL.w,
            height: 2000,
            borderRadius: 120,
            background: "#000",
            boxShadow: "0 0 0 14px #2a2a2e, 0 0 0 18px #5a5a60, 0 60px 120px rgba(0,0,0,0.8)",
            overflow: "hidden",
            fontFamily: LETRA,
          }}
        >
          <div style={{ position: "absolute", right: 70, top: 250, fontSize: 64, color: f >= her ? "#d8d8dc" : "#8e8e93", fontWeight: 400, transform: `scale(${1 + 0.12 * Math.max(0, golpe(f, her))})`, transformOrigin: "right center" }}>
            herencia{f >= pulsa ? " ×" : ""}
            <div style={{ height: 6, borderRadius: 3, background: ORO, marginTop: 4, transformOrigin: "left", transform: `scaleX(${interpolate(f, [her, her + 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })})` }} />
          </div>
          <div
            style={{
              position: "absolute",
              right: 60,
              top: 330,
              fontSize: crudo.length > 7 ? 150 : 178,
              color: `rgb(${255 - 13 * oro},${255 - 62 * oro},${255 - 177 * oro})`,
              fontWeight: 400,
              letterSpacing: -4,
              transform: `scale(${salta})`,
              transformOrigin: "right center",
              textShadow: oro > 0 ? `0 0 ${60 * oro}px rgba(242,193,78,${0.7 * oro})` : `0 0 ${40 * destello}px rgba(255,255,255,${0.6 * destello})`,
              WebkitMaskImage: oro > 0 && barrido < 1.3 ? `linear-gradient(100deg, #000 ${barrido * 100 - 30}%, rgba(0,0,0,0.55) ${barrido * 100}%, #000 ${barrido * 100 + 30}%)` : undefined,
            }}
          >
            {escrito}
          </div>
          <div style={{ position: "absolute", right: 70, top: 510, fontSize: 52, color: ORO, fontWeight: 800, letterSpacing: 4, opacity: Math.min(1, pesos), transform: `scale(${0.5 + 0.5 * pesos})`, transformOrigin: "right center" }}>
            PESOS COLOMBIANOS
          </div>
          <div style={{ position: "absolute", left: 50, top: 640, display: "grid", gridTemplateColumns: "repeat(4, 200px)", gap: 26 }}>
            {teclas.flat().map((t) => {
              const op = "÷×−+".includes(t);
              const gris = ["AC", "+/-", "%"].includes(t);
              const esPor = t === "×";
              const activo = esPor && f >= pulsa - 1 && f < pulsa + 12;
              const hunde = esPor ? 1 - 0.08 * aprieta : 1;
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
                    transform: `scale(${hunde})`,
                    boxShadow: esPor ? `0 0 ${activo ? 90 : 30}px rgba(255,159,10,${activo ? 0.9 : 0.4})` : "none",
                  }}
                >
                  {t}
                </div>
              );
            })}
          </div>
        </div>
        {/* reflejo que barre el cristal */}
        <div style={{ position: "absolute", left: TEL.x, top: TEL.y, width: TEL.w, height: 1300, borderRadius: 120, pointerEvents: "none", background: `linear-gradient(115deg, rgba(255,255,255,0) ${reflejo * 100 - 10}%, rgba(255,255,255,0.13) ${reflejo * 100}%, rgba(255,255,255,0) ${reflejo * 100 + 10}%)` }} />
        {/* onda al pulsar «×» */}
        {f >= pulsa && f < pulsa + 30 && (
          <div
            style={{
              position: "absolute",
              left: POR.x - 100,
              top: POR.y - 100,
              width: 200,
              height: 200,
              borderRadius: "50%",
              border: `6px solid ${NARANJA}`,
              transform: `scale(${1 + (f - pulsa) / 12})`,
              opacity: 1 - (f - pulsa) / 30,
            }}
          />
        )}
        {/* el dedo */}
        <div
          style={{
            position: "absolute",
            left: dedoX,
            top: dedoY,
            width: 230,
            height: 820,
            borderRadius: "115px 115px 60px 60px",
            background: "linear-gradient(90deg,#b77b5c 0%,#e2a988 35%,#eab496 55%,#c48868 100%)",
            boxShadow: "-30px 40px 60px rgba(0,0,0,0.6)",
            transform: `rotate(-14deg) scale(${1 - 0.03 * aprieta})`,
            transformOrigin: "50% 0",
          }}
        >
          <div style={{ position: "absolute", left: 40, top: 26, width: 150, height: 190, borderRadius: "75px 75px 40px 40px", background: "linear-gradient(180deg,#f6d2c0,#e7b59c)", opacity: 0.9 }} />
        </div>
      </div>

      {/* chispas en «quinientos» */}
      {Array.from({ length: 40 }).map((_, i) => {
        const t = f - q - rnd(i + 9) * 8;
        if (t < 0 || t > 70) return null;
        const ang = rnd(i) * Math.PI * 2;
        const v = 8 + rnd(i + 2) * 14;
        const r = 4 + rnd(i + 4) * 6;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 540 + Math.cos(ang) * v * t,
              top: 760 + Math.sin(ang) * v * t * 0.6 + t * t * 0.05,
              width: r,
              height: r,
              borderRadius: "50%",
              background: "#FFE3A0",
              boxShadow: `0 0 ${r * 3}px ${ORO}`,
              opacity: interpolate(t, [0, 6, 70], [0, 1, 0]),
            }}
          />
        );
      })}
      <AbsoluteFill style={{ background: "#FFE7B0", opacity: interpolate(f, [q, q + 3, q + 14], [0, 0.28, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />
      {/* viñeta, y sombra abajo para que el subtítulo se lea sobre el teclado */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 62%, rgba(0,0,0,0.78) 72%, rgba(0,0,0,0.85) 100%)" }} />
    </AbsoluteFill>
  );
}

// el vídeo entero: el gancho y, justo antes de «En Colombia», un latigazo con desenfoque que entra en el cuerpo
export default function Video() {
  const { f } = useVoz();
  const corte = useCorte();
  const T = 9;
  const sale = interpolate(f, [corte - T, corte], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) });
  const entra = interpolate(f, [corte, corte + T + 4], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ background: "#080706" }}>
      {/* la escena se encoge hacia abajo para dejarle sitio arriba al título */}
      <AbsoluteFill style={{ transformOrigin: "540px 1520px", transform: "scale(0.8)", clipPath: "inset(0 -20% -20% -20%)" }}>
      {f < corte && (
        <AbsoluteFill style={{ transform: `scale(${1 + 0.9 * sale}) rotate(${-10 * sale}deg)`, filter: `blur(${sale * 34}px)`, opacity: 1 - 0.3 * sale }}>
          <Gancho />
        </AbsoluteFill>
      )}
      {f >= corte && (
        <AbsoluteFill style={{ transform: `scale(${1 - 0.35 * entra}) rotate(${12 * entra}deg)`, filter: entra > 0.01 ? `blur(${entra * 34}px)` : undefined }}>
          <Cuerpo />
        </AbsoluteFill>
      )}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 120% 90% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.7) 100%)" }} />
      <Titulo />
    </AbsoluteFill>
  );
}
