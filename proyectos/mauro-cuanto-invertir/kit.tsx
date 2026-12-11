// Kit de Mauro: paleta (sacada de su foto: petróleo y grafito), letras, logos, casa y fondos animados.
// Rehecho desde la receta de «Gente que no califica» v3 (sus archivos no estaban en esta carpeta).
import React from "react";
import { AbsoluteFill, continueRender, delayRender, interpolate, staticFile } from "remotion";

// letras en local (medios/fuentes): no dependen de la red al renderizar
export const POP = "Poppins";
export const SERIF = "DM Serif Display";
const LETRAS: [string, string, string, string][] = [
  [POP, "Poppins-Medium.ttf", "500", "normal"],
  [POP, "Poppins-SemiBold.ttf", "600", "normal"],
  [POP, "Poppins-Bold.ttf", "700", "normal"],
  [POP, "Poppins-ExtraBold.ttf", "800", "normal"],
  [POP, "Poppins-Black.ttf", "900", "normal"],
  [SERIF, "DMSerifDisplay-Italic.ttf", "400", "italic"],
];
export let letrasListas: Promise<unknown> = Promise.resolve();
if (typeof document !== "undefined") {
  const espera = delayRender("letras de Mauro");
  letrasListas = Promise.all(
    LETRAS.map(([fam, archivo, weight, style]) => {
      const ff = new FontFace(fam, `url(${staticFile("fuentes/" + archivo)})`, { weight, style });
      return ff.load().then((x) => document.fonts.add(x));
    }),
  ).then(() => continueRender(espera));
}

export const C = {
  azul: "#00655F",
  noche: "#061615",
  noche2: "#0B2422",
  turq: "#3FB8AF",
  rojo: "#FF3B5C",
  verde: "#2EE59D",
  verdeOsc: "#0E9F6E",
  papel: "#FBF8F2",
  crema: "#F1EADF",
  tinta: "#0F1A19",
  grafito: "#2B3130",
  oro: "#FFC94A",
  oroOsc: "#C77A00",
  fb: "#0866FF",
  teja: "#C8553D",
};

export const clamp = (x: number) => Math.max(0, Math.min(1, x));
export const salir = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
/** sube y se pasa un poco antes de asentarse */
export const rebote = (t: number, c = 1.6) => {
  const x = clamp(t) - 1;
  return 1 + (c + 1) * x * x * x + c * x * x;
};

export function LogoFB({ s = 60 }: { s?: number }) {
  return (
    <svg width={s} height={s} viewBox="0 0 100 100">
      <circle cx="50" cy="50" r="50" fill={C.fb} />
      <path d="M58 101V64h12l2-14H58v-9c0-4 1.5-7 7-7h7.5V21.5C71 21.2 66.8 21 62.5 21 52 21 44 27.5 44 39.5V50H32v14h12v37z" fill="#fff" />
    </svg>
  );
}

export function LogoIG({ s = 60 }: { s?: number }) {
  return (
    <svg width={s} height={s} viewBox="0 0 100 100">
      <defs>
        <radialGradient id="igg" cx="0.3" cy="1.07" r="1.3">
          <stop offset="0" stopColor="#FFDD55" />
          <stop offset="0.12" stopColor="#FFDD55" />
          <stop offset="0.5" stopColor="#FF543E" />
          <stop offset="1" stopColor="#C837AB" />
        </radialGradient>
      </defs>
      <rect width="100" height="100" rx="26" fill="url(#igg)" />
      <rect x="22" y="22" width="56" height="56" rx="17" fill="none" stroke="#fff" strokeWidth="7" />
      <circle cx="50" cy="50" r="13.5" fill="none" stroke="#fff" strokeWidth="7" />
      <circle cx="68.5" cy="31.5" r="4.5" fill="#fff" />
    </svg>
  );
}

/** casa de barrio, de frente. ancho 400 de base */
export function Casa({ w = 400, vendida = 0 }: { w?: number; vendida?: number }) {
  return (
    <svg width={w} height={w * 0.92} viewBox="0 0 400 368" style={{ overflow: "visible" }}>
      <ellipse cx="200" cy="356" rx="200" ry="14" fill="rgba(0,0,0,0.28)" />
      {/* chimenea */}
      <rect x="270" y="40" width="34" height="70" fill="#8E3B2A" />
      {/* tejado */}
      <path d="M10 168 L200 28 L390 168 Z" fill={C.teja} />
      <path d="M10 168 L200 28 L210 36 L28 168 Z" fill="#E07A5F" opacity="0.7" />
      {/* fachada */}
      <rect x="44" y="160" width="312" height="196" fill={C.crema} />
      <rect x="44" y="160" width="312" height="14" fill="rgba(0,0,0,0.12)" />
      {/* ventanas */}
      {[78, 252].map((x) => (
        <g key={x}>
          <rect x={x} y="200" width="70" height="66" rx="4" fill="#9FD9D3" stroke={C.azul} strokeWidth="7" />
          <path d={`M${x + 35} 200 V266 M${x} 233 H${x + 70}`} stroke={C.azul} strokeWidth="5" />
          <path d={`M${x + 6} 206 L${x + 26} 206 L${x + 6} 228 Z`} fill="#fff" opacity="0.6" />
        </g>
      ))}
      {/* puerta */}
      <rect x="166" y="226" width="68" height="130" rx="5" fill={C.azul} />
      <circle cx="220" cy="296" r="5" fill={C.oro} />
      <rect x="152" y="350" width="96" height="10" fill="#B9AE9D" />
      {/* cartel VENDIDA */}
      <g transform={`translate(392 236) rotate(${-8 + 8 * vendida})`}>
        <rect x="-4" y="0" width="8" height="132" fill="#6B4A2E" />
        <rect x="-62" y="-14" width="124" height="50" rx="6" fill="#fff" stroke={C.tinta} strokeWidth="3" />
        <text x="0" y="20" textAnchor="middle" fontFamily={POP} fontWeight={900} fontSize="25" fill={vendida > 0.5 ? C.verdeOsc : C.rojo}>
          {vendida > 0.5 ? "VENDIDA" : "SE VENDE"}
        </text>
      </g>
    </svg>
  );
}

/** decorado oscuro petróleo: anillos que giran, barrido de luz y polvo */
export function FondoNoche({ f, tono = C.azul }: { f: number; tono?: string }) {
  return (
    <AbsoluteFill style={{ background: `radial-gradient(120% 80% at 50% 38%, ${C.noche2} 0%, ${C.noche} 70%)` }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(540 760) rotate(${f * 0.15})`} opacity={0.35}>
          {[380, 560, 760].map((r, i) => (
            <circle key={r} r={r} fill="none" stroke={tono} strokeWidth={2} strokeDasharray={i === 1 ? "4 22" : "120 40"} />
          ))}
        </g>
        <circle cx="540" cy="700" r="520" fill={tono} opacity={0.16} />
        {Array.from({ length: 28 }).map((_, i) => {
          const x = (i * 397) % 1080;
          const y = (((i * 613) % 1920) - f * (0.6 + (i % 5) * 0.25) + 1920 * 4) % 1920;
          return <circle key={i} cx={x} cy={y} r={1.5 + (i % 3)} fill={C.turq} opacity={0.25} />;
        })}
      </svg>
      <AbsoluteFill
        style={{
          background: `linear-gradient(105deg, transparent ${interpolate(f % 240, [0, 240], [-30, 130])}%, rgba(63,184,175,0.10) ${interpolate(f % 240, [0, 240], [-20, 140])}%, transparent ${interpolate(f % 240, [0, 240], [-10, 150])}%)`,
        }}
      />
    </AbsoluteFill>
  );
}

/** pastilla con logo (Facebook / Instagram) */
export function Pastilla({ red, texto, s = 1 }: { red: "fb" | "ig"; texto: string; s?: number }) {
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 14 * s,
        padding: `${10 * s}px ${26 * s}px ${10 * s}px ${12 * s}px`,
        background: "#fff",
        borderRadius: 999,
        boxShadow: "0 10px 30px rgba(0,0,0,0.35)",
        fontFamily: POP,
        fontWeight: 700,
        fontSize: 34 * s,
        color: C.tinta,
      }}
    >
      {red === "fb" ? <LogoFB s={54 * s} /> : <LogoIG s={54 * s} />}
      {texto}
    </div>
  );
}
