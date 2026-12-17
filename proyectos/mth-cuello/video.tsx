// MTH · Stop popping your own neck. Estilo DiaTres: azul marino, amarillo, rojo y celeste, Poppins en negrita.
import React from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";

// Poppins, la letra de DiaTres, desde medios/letra (sin pedirla a internet al renderizar)
const POPPINS = "Poppins";
if (typeof document !== "undefined") {
  const espera = delayRender("Poppins");
  const pesos: [string, string][] = [["500", "normal"], ["600", "normal"], ["700", "normal"], ["800", "normal"], ["600", "italic"], ["700", "italic"]];
  Promise.all(
    pesos.map(([w, st]) => {
      const ff = new FontFace(POPPINS, `url(${staticFile(`letra/Poppins-${w}${st === "italic" ? "i" : ""}.woff2`)}) format("woff2")`, { weight: w, style: st });
      return ff.load().then((x) => document.fonts.add(x));
    }),
  ).then(() => continueRender(espera));
}

export const C = {
  // la paleta de MTH (la que pasó Vale) y el rojo de DiaTres solo para el dolor
  fondo: "#010A22",
  marino: "#0A4378",
  azul: "#004E9B",
  azulMedio: "#2A79C0",
  cian: "#0098DA",
  celeste: "#53B6F4",
  amarillo: "#FFD450",
  amarilloClaro: "#FFDE59",
  blanco: "#F6F8FA",
  rosado: "#FEF3F5",
  rojo: "#E1252E",
};

function Fondo({ tinte = C.azul }: { tinte?: string }) {
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(70% 45% at 50% 48%, ${tinte} 0%, ${C.marino} 45%, ${C.fondo} 100%)` }} />
      {/* la línea de luz del suelo, como en DiaTres */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1236, height: 6, background: `linear-gradient(90deg, transparent, ${C.celeste}55, transparent)`, filter: "blur(2px)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1190, height: 100, background: `radial-gradient(50% 50% at 50% 50%, ${tinte}66, transparent)`, filter: "blur(18px)" }} />
    </AbsoluteFill>
  );
}

function Etiqueta({ texto, color = C.celeste }: { texto: string; color?: string }) {
  return (
    <div style={{ position: "absolute", left: 76, top: 300, display: "flex", alignItems: "center", gap: 16, fontFamily: POPPINS, fontWeight: 600, fontSize: 27, letterSpacing: 1.5, color: C.blanco }}>
      <div style={{ width: 13, height: 13, borderRadius: 7, background: color, boxShadow: `0 0 14px ${color}` }} />
      {texto}
    </div>
  );
}

function Titulo() {
  return (
    <div style={{ position: "absolute", top: 380, left: 0, right: 0, textAlign: "center", fontFamily: POPPINS, color: C.blanco, lineHeight: 1 }}>
      <div style={{ fontWeight: 700, fontSize: 64 }}>Popping your</div>
      <div style={{ fontWeight: 800, fontSize: 196, color: C.amarillo, letterSpacing: -2, marginTop: 6, textShadow: "0 8px 40px rgba(255,200,46,0.25)" }}>NECK?</div>
      <div style={{ display: "inline-block", marginTop: 14, padding: "10px 26px 12px", borderRadius: 14, background: C.rojo, fontWeight: 700, fontSize: 52, boxShadow: "0 10px 30px rgba(225,37,46,0.35)" }}>
        it's not a bone
      </div>
    </div>
  );
}

/** una vértebra cervical vista de frente, centrada en (0,0) */
function Vertebra({ y, w, dolor = 0 }: { y: number; w: number; dolor?: number }) {
  const hueso = dolor > 0 ? "url(#huesoRojo)" : "url(#hueso)";
  return (
    <g transform={`translate(0 ${y})`}>
      {/* apófisis transversas */}
      <rect x={-w * 0.95} y={-6} width={w * 1.9} height={14} rx={7} fill={hueso} />
      {/* cuerpo */}
      <rect x={-w / 2} y={-16} width={w} height={32} rx={12} fill={hueso} />
      <rect x={-w / 2 + 6} y={-14} width={w - 12} height={8} rx={4} fill="#FFFFFF" opacity={0.55} />
    </g>
  );
}

function Disco({ y, w, dolor = 0 }: { y: number; w: number; dolor?: number }) {
  return <rect x={-w / 2 + 4} y={y - 5} width={w - 8} height={10} rx={5} fill={dolor ? C.rojo : C.celeste} opacity={0.95} />;
}

/** el personaje: cabeza ladeada al torcer el cuello, mano en la nuca y la columna cervical vista por rayos X */
export function Personaje({ giro = -12, mueca = 1, dolor = 1 }: { giro?: number; mueca?: number; dolor?: number }) {
  const vertebras = [0, 1, 2, 3, 4, 5, 6];
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <g transform="translate(540 1000) scale(0.92) translate(-540 -880)">
      <defs>
        <radialGradient id="piel" cx="42%" cy="35%" r="75%">
          <stop offset="0" stopColor="#FFD9BE" />
          <stop offset="0.6" stopColor="#F2B48E" />
          <stop offset="1" stopColor="#C9805E" />
        </radialGradient>
        <linearGradient id="cuelloPiel" x1="0" x2="1">
          <stop offset="0" stopColor="#B9714F" />
          <stop offset="0.45" stopColor="#E9A882" />
          <stop offset="1" stopColor="#A9623F" />
        </linearGradient>
        <linearGradient id="camiseta" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.celeste} />
          <stop offset="0.55" stopColor={C.azulMedio} />
          <stop offset="1" stopColor={C.azul} />
        </linearGradient>
        <linearGradient id="manga" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor={C.azulMedio} />
          <stop offset="1" stopColor={C.celeste} />
        </linearGradient>
        <linearGradient id="antebrazo" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F2B48E" />
          <stop offset="1" stopColor="#C9805E" />
        </linearGradient>
        <linearGradient id="pelo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4A2F22" />
          <stop offset="1" stopColor="#24150F" />
        </linearGradient>
        <linearGradient id="hueso" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#B9D8F2" />
        </linearGradient>
        <linearGradient id="huesoRojo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFD2D2" />
          <stop offset="1" stopColor="#F06A6A" />
        </linearGradient>
        <radialGradient id="ardor">
          <stop offset="0" stopColor={C.rojo} stopOpacity={0.85} />
          <stop offset="1" stopColor={C.rojo} stopOpacity={0} />
        </radialGradient>
        <radialGradient id="rayosX" cx="50%" cy="50%" r="60%">
          <stop offset="0" stopColor="#0B2A7A" stopOpacity={0.95} />
          <stop offset="1" stopColor="#061446" stopOpacity={0.95} />
        </radialGradient>
        <filter id="brillo" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="10" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <filter id="sombra" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="18" stdDeviation="22" floodColor="#000" floodOpacity="0.45" />
        </filter>
        <filter id="suave"><feGaussianBlur stdDeviation="9" /></filter>
        <mask id="mascaraCuello">
          <path d="M470 1010 C 470 1080, 464 1150, 450 1196 L 630 1196 C 616 1150, 610 1080, 610 1010 Z" fill="#fff" filter="url(#suave)" />
        </mask>
        <clipPath id="ventanaCuello">
          <path d="M455 1010 C 455 1080, 448 1150, 430 1200 L 650 1200 C 632 1150, 625 1080, 625 1010 Z" />
        </clipPath>
      </defs>

      {/* torso */}
      <g filter="url(#sombra)">
        <path d="M150 1920 C 150 1500, 200 1270, 330 1205 C 400 1172, 460 1168, 540 1168 C 620 1168, 680 1172, 750 1205 C 880 1270, 930 1500, 930 1920 Z" fill="url(#camiseta)" />
        <path d="M330 1205 C 360 1194, 380 1188, 410 1184" stroke={C.celeste} strokeWidth={4} opacity={0.6} fill="none" />
      </g>
      {/* cuello */}
      <path d="M455 1000 C 455 1080, 448 1150, 430 1200 C 480 1230, 600 1230, 650 1200 C 632 1150, 625 1080, 625 1000 Z" fill="url(#cuelloPiel)" />
      {/* cuello de la camiseta */}
      <path d="M415 1192 C 470 1250, 610 1250, 665 1192" stroke={C.azul} strokeWidth={22} fill="none" strokeLinecap="round" />

      {/* la ventana de rayos X en el cuello */}
      <g mask="url(#mascaraCuello)">
        <rect x={420} y={990} width={240} height={220} fill="url(#rayosX)" opacity={0.85} />
        <g transform="translate(540 1012)">
          {vertebras.map((i) => (
            <React.Fragment key={i}>
              <Vertebra y={i * 30} w={78 - i * 1.5} dolor={i === 3 ? dolor : 0} />
              {i < 6 && <Disco y={i * 30 + 15} w={76 - i * 1.5} dolor={i === 3 ? dolor : 0} />}
            </React.Fragment>
          ))}
        </g>
      </g>
      <ellipse cx={540} cy={1112} rx={130} ry={70} fill="url(#ardor)" opacity={dolor} style={{ mixBlendMode: "screen" }} />
      {/* la burbuja de gas en la articulación */}
      <g filter="url(#brillo)" opacity={dolor}>
        <circle cx={540} cy={1103} r={13} fill="none" stroke={C.blanco} strokeWidth={3} />
        <circle cx={536} cy={1099} r={4} fill={C.blanco} />
      </g>

      {/* cabeza, ladeada */}
      <g transform={`rotate(${giro} 540 980)`}>
        {/* orejas */}
        <ellipse cx={362} cy={840} rx={34} ry={50} fill="url(#piel)" />
        <ellipse cx={718} cy={840} rx={34} ry={50} fill="url(#piel)" />
        <ellipse cx={366} cy={842} rx={16} ry={28} fill="#D98E6B" />
        <ellipse cx={714} cy={842} rx={16} ry={28} fill="#D98E6B" />
        {/* cara */}
        <path d="M540 640 C 650 640, 712 720, 712 830 C 712 940, 640 1020, 540 1020 C 440 1020, 368 940, 368 830 C 368 720, 430 640, 540 640 Z" fill="url(#piel)" />
        {/* pelo */}
        <path d="M368 815 C 352 700, 420 612, 540 606 C 668 600, 734 690, 716 812 C 690 742, 640 712, 590 716 C 520 722, 470 690, 452 668 C 436 718, 400 752, 368 815 Z" fill="url(#pelo)" />
        <path d="M470 652 C 520 632, 600 628, 650 660" stroke="#7A5240" strokeWidth={6} fill="none" opacity={0.7} strokeLinecap="round" />
        {/* cejas fruncidas */}
        <path d={`M440 ${790 - 6 * mueca} L 505 ${800 + 6 * mueca}`} stroke="#3A241A" strokeWidth={13} strokeLinecap="round" />
        <path d={`M640 ${790 - 6 * mueca} L 575 ${800 + 6 * mueca}`} stroke="#3A241A" strokeWidth={13} strokeLinecap="round" />
        {/* ojos apretados */}
        <path d="M445 838 L 492 852 L 445 868" stroke="#2A1A12" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M635 838 L 588 852 L 635 868" stroke="#2A1A12" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        {/* mejillas */}
        <ellipse cx={430} cy={910} rx={40} ry={24} fill="#FF7E7E" opacity={0.35} />
        <ellipse cx={650} cy={910} rx={40} ry={24} fill="#FF7E7E" opacity={0.35} />
        {/* nariz */}
        <path d="M540 862 C 552 892, 556 906, 538 912" stroke="#B8704E" strokeWidth={7} fill="none" strokeLinecap="round" />
        {/* boca: dientes apretados */}
        <rect x={492} y={940} width={96} height={34} rx={14} fill="#FFFFFF" stroke="#7A2E22" strokeWidth={6} />
        <line x1={492} y1={957} x2={588} y2={957} stroke="#C9B3AA" strokeWidth={3} />
        {/* luz de borde, como el contraluz de DiaTres */}
        <path d="M712 830 C 712 940, 640 1020, 540 1020" stroke={C.celeste} strokeWidth={5} fill="none" opacity={0.5} />
      </g>

      {/* el brazo: codo hacia fuera y la palma abierta apoyada en el lado del cuello, como al ir a torcerlo */}
      <g transform="translate(690 1052) rotate(-14)">
        {/* la mano, con los dedos juntos, apoyada en el lado del cuello */}
        <path d="M44 -32 C 14 -40, -36 -40, -60 -28 C -82 -16, -82 16, -60 26 C -36 38, 14 38, 44 30 Z" fill="url(#piel)" />
        {[-12, 4, 18].map((y, k) => (
          <path key={k} d={`M-76 ${y} C -64 ${y - 2}, -50 ${y - 2}, -38 ${y}`} stroke="#C47B59" strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.55} />
        ))}
        {/* pulgar, pegado arriba hacia la mandíbula */}
        <path d="M30 -30 C 14 -52, -14 -60, -32 -52 C -40 -46, -34 -38, -22 -38 C -4 -38, 10 -32, 22 -22 Z" fill="url(#piel)" stroke="#C47B59" strokeWidth={2} strokeOpacity={0.4} />
      </g>
      <path d="M930 1150 C 860 1110, 790 1084, 726 1062" stroke="url(#antebrazo)" strokeWidth={60} fill="none" strokeLinecap="round" />
      <path d="M870 1236 C 900 1200, 918 1176, 930 1150" stroke="url(#antebrazo)" strokeWidth={74} fill="none" strokeLinecap="round" />
      <path d="M800 1290 C 820 1270, 840 1252, 868 1238" stroke="url(#manga)" strokeWidth={118} fill="none" strokeLinecap="round" />
      

      {/* líneas de tensión junto a la articulación */}
      <g stroke={C.rojo} strokeWidth={7} strokeLinecap="round" opacity={dolor}>
        <line x1={385} y1={1085} x2={345} y2={1070} />
        <line x1={380} y1={1115} x2={335} y2={1118} />
        <line x1={388} y1={1145} x2={350} y2={1162} />
      </g>
      </g>
    </svg>
  );
}

export default function Video() {
  return (
    <AbsoluteFill style={{ background: C.fondo }}>
      <Fondo />
      <Personaje />
      <Etiqueta texto="NECK CHECK · ORLANDO, FL" />
      <Titulo />
    </AbsoluteFill>
  );
}
