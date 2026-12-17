// MTH · Stop popping your own neck. Estilo DiaTres: azul marino, amarillo, rojo y celeste, Poppins en negrita.
import React from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile, interpolate, spring, Easing } from "remotion";
import { useVoz } from "@motor";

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

type P = [number, number];
/** gira un punto alrededor del cuello, para que las manos vayan con la cabeza */
const girar = ([x, y]: P, g: number, c: P = [540, 980]): P => {
  const a = (g * Math.PI) / 180, dx = x - c[0], dy = y - c[1];
  return [c[0] + dx * Math.cos(a) - dy * Math.sin(a), c[1] + dx * Math.sin(a) + dy * Math.cos(a)];
};

/** un brazo entero: manga corta, brazo, antebrazo y la mano con los dedos juntos (apunta en «angulo», grados) */
function Brazo({ hombro, codo, mano, angulo, pulgar }: { hombro: P; codo: P; mano: P; angulo: number; pulgar: 1 | -1 }) {
  const a = (angulo * Math.PI) / 180;
  const muneca: P = [mano[0] - Math.cos(a) * 62, mano[1] - Math.sin(a) * 62];
  const manga: P = [hombro[0] + (codo[0] - hombro[0]) * 0.42, hombro[1] + (codo[1] - hombro[1]) * 0.42];
  return (
    <g>
      <path d={`M${codo[0]} ${codo[1]} L ${muneca[0]} ${muneca[1]}`} stroke="url(#antebrazo)" strokeWidth={76} strokeLinecap="round" />
      <path d={`M${hombro[0]} ${hombro[1]} L ${codo[0]} ${codo[1]}`} stroke="url(#antebrazo)" strokeWidth={86} strokeLinecap="round" />
      <path d={`M${hombro[0]} ${hombro[1]} L ${manga[0]} ${manga[1]}`} stroke="url(#manga)" strokeWidth={122} strokeLinecap="round" />
      <g transform={`translate(${mano[0]} ${mano[1]}) rotate(${angulo}) scale(1.28)`}>
        <path d="M-46 -34 C -6 -40, 40 -38, 62 -24 C 82 -10, 82 12, 62 24 C 40 38, -6 40, -46 34 C -60 20, -60 -20, -46 -34 Z" fill="url(#piel)" />
        {[-14, 2, 18].map((y, n) => (
          <path key={n} d={`M34 ${y} C 50 ${y - 2}, 62 ${y - 1}, 74 ${y + 1}`} stroke="#C47B59" strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.5} />
        ))}
        <path d={`M-20 ${30 * pulgar} C 6 ${52 * pulgar}, 36 ${54 * pulgar}, 48 ${42 * pulgar} C 54 ${34 * pulgar}, 44 ${26 * pulgar}, 30 ${26 * pulgar} Z`} fill="url(#piel)" stroke="#C47B59" strokeWidth={2} strokeOpacity={0.4} />
      </g>
    </g>
  );
}

/** el personaje: cabeza ladeada al torcer el cuello, mano en la nuca y la columna cervical vista por rayos X */
export function Personaje({ giro = -12, mueca = 1, dolor = 1, pop = 0, respira = 0 }: { giro?: number; mueca?: number; dolor?: number; pop?: number; respira?: number }) {
  const vertebras = [0, 1, 2, 3, 4, 5, 6];
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <g transform={`translate(540 ${1000 + respira * 6}) scale(0.92) translate(-540 -880)`}>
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

      {/* los dos brazos: una mano en la mandíbula y la otra en el lado de la cabeza, como al ir a tronarse el cuello */}
      <Brazo hombro={[372, 1238]} codo={[196, 1046]} mano={girar([392, 782], giro)} angulo={-62 + giro} pulgar={1} />
      <Brazo hombro={[708, 1238]} codo={[902, 1128]} mano={girar([702, 978], giro)} angulo={-128 + giro} pulgar={-1} />

      {pop > 0 && pop < 1 && (
        <g style={{ mixBlendMode: "screen" }}>
          <circle cx={540} cy={1103} r={20 + pop * 150} fill="none" stroke={C.amarillo} strokeWidth={10 * (1 - pop)} opacity={1 - pop} />
          <circle cx={540} cy={1103} r={10 + pop * 90} fill="none" stroke={C.blanco} strokeWidth={6 * (1 - pop)} opacity={1 - pop} />
          <circle cx={540} cy={1103} r={60 * (1 - pop)} fill={C.blanco} opacity={(1 - pop) * 0.8} filter="url(#brillo)" />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => {
            const a = (k / 8) * Math.PI * 2 + 0.3, r1 = 40 + pop * 120, r2 = 70 + pop * 170;
            return <line key={k} x1={540 + Math.cos(a) * r1} y1={1103 + Math.sin(a) * r1} x2={540 + Math.cos(a) * r2} y2={1103 + Math.sin(a) * r2} stroke={C.amarillo} strokeWidth={8} strokeLinecap="round" opacity={1 - pop} />;
          })}
        </g>
      )}

      </g>
    </svg>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// personaje realista (v5): proporciones de adulto, cara con facciones, sombras suaves y dos manos

/** una mano realista que apunta en +x: palma, cuatro dedos y pulgar (lado 1 o -1) */
function ManoReal({ x, y, angulo, lado }: { x: number; y: number; angulo: number; lado: 1 | -1 }) {
  const dedos = [
    { y: -27, l: 64, a: -2 },
    { y: -9, l: 74, a: 0 },
    { y: 9, l: 70, a: 1 },
    { y: 26, l: 56, a: 3 },
  ].map((d) => ({ ...d, y: d.y * lado, a: d.a * lado }));
  return (
    <g transform={`translate(${x} ${y}) rotate(${angulo})`}>
      <g filter="url(#sombraMano)">
        {dedos.map((d, k) => (
          <g key={k} transform={`translate(30 ${d.y}) rotate(${d.a})`}>
            <rect x={-6} y={-10} width={d.l} height={20} rx={10} fill="url(#pielMano)" stroke="#B86E4E" strokeWidth={1.5} strokeOpacity={0.5} />
            <path d={`M${d.l * 0.45} -8 C ${d.l * 0.5} -2, ${d.l * 0.5} 2, ${d.l * 0.45} 8`} stroke="#B86E4E" strokeWidth={2} fill="none" opacity={0.45} />
            
          </g>
        ))}
        <path d="M-52 -40 C -20 -48, 22 -46, 40 -38 C 50 -20, 50 22, 40 40 C 20 48, -20 48, -52 40 C -64 20, -64 -20, -52 -40 Z" fill="url(#pielMano)" />
        {/* pulgar */}
        <g transform={`translate(-18 ${36 * lado}) rotate(${-16 * lado})`}>
          <rect x={-6} y={-13} width={72} height={26} rx={13} fill="url(#pielMano)" />
          
        </g>
        {/* nudillos */}
        {[-31, -11, 10].map((yy, k) => (
          <path key={k} d={`M26 ${yy * lado + 5} C 30 ${yy * lado}, 30 ${yy * lado}, 26 ${yy * lado - 5}`} stroke="#B86E4E" strokeWidth={2.5} fill="none" opacity={0.5} />
        ))}
      </g>
    </g>
  );
}

function BrazoReal({ hombro, codo, mano, angulo, lado }: { hombro: P; codo: P; mano: P; angulo: number; lado: 1 | -1 }) {
  const a = (angulo * Math.PI) / 180;
  const muneca: P = [mano[0] - Math.cos(a) * 66, mano[1] - Math.sin(a) * 66];
  const manga: P = [hombro[0] + (codo[0] - hombro[0]) * 0.36, hombro[1] + (codo[1] - hombro[1]) * 0.36];
  return (
    <g>
      {/* antebrazo, que se estrecha hacia la muñeca */}
      <path d={`M${codo[0]} ${codo[1]} L ${muneca[0]} ${muneca[1]}`} stroke="url(#pielBrazo)" strokeWidth={84} strokeLinecap="round" />
      <path d={`M${muneca[0]} ${muneca[1]} L ${muneca[0] + (codo[0] - muneca[0]) * 0.15} ${muneca[1] + (codo[1] - muneca[1]) * 0.15}`} stroke="url(#pielBrazo)" strokeWidth={70} strokeLinecap="round" />
      <path d={`M${hombro[0]} ${hombro[1]} L ${codo[0]} ${codo[1]}`} stroke="url(#pielBrazo)" strokeWidth={98} strokeLinecap="round" />
      <path d={`M${hombro[0]} ${hombro[1]} L ${manga[0]} ${manga[1]}`} stroke="url(#mangaReal)" strokeWidth={136} strokeLinecap="round" />
      <path d={`M${manga[0]} ${manga[1]}`} />
      <ManoReal x={mano[0]} y={mano[1]} angulo={angulo} lado={lado} />
    </g>
  );
}

export function PersonajeReal({ giro = 0, dolor = 1, pop = 0, respira = 0 }: { giro?: number; dolor?: number; pop?: number; respira?: number }) {
  const cuello: P = [540, 1040]; // la articulación que suena
  const g = giro;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <radialGradient id="caraR" cx="40%" cy="38%" r="72%">
          <stop offset="0" stopColor="#F6C7A4" />
          <stop offset="0.55" stopColor="#E3A47E" />
          <stop offset="1" stopColor="#B87052" />
        </radialGradient>
        <linearGradient id="cuelloR" x1="0" x2="1">
          <stop offset="0" stopColor="#A9644A" />
          <stop offset="0.4" stopColor="#D9997A" />
          <stop offset="1" stopColor="#9C5A40" />
        </linearGradient>
        <linearGradient id="pielBrazo" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#E8AA85" />
          <stop offset="1" stopColor="#B87052" />
        </linearGradient>
        <radialGradient id="pielMano" cx="35%" cy="30%" r="90%">
          <stop offset="0" stopColor="#F4C2A0" />
          <stop offset="1" stopColor="#C47E5E" />
        </radialGradient>
        <linearGradient id="camisetaR" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={C.celeste} />
          <stop offset="0.5" stopColor={C.azulMedio} />
          <stop offset="1" stopColor={C.azul} />
        </linearGradient>
        <linearGradient id="mangaReal" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.celeste} />
          <stop offset="1" stopColor={C.azulMedio} />
        </linearGradient>
        <linearGradient id="peloR" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3B2519" />
          <stop offset="1" stopColor="#1C110B" />
        </linearGradient>
        <radialGradient id="rayosXR" cx="50%" cy="50%" r="60%">
          <stop offset="0" stopColor="#0B2A7A" stopOpacity={0.92} />
          <stop offset="1" stopColor="#061446" stopOpacity={0.92} />
        </radialGradient>
        <radialGradient id="ardorR">
          <stop offset="0" stopColor={C.rojo} stopOpacity={0.8} />
          <stop offset="1" stopColor={C.rojo} stopOpacity={0} />
        </radialGradient>
        <filter id="brilloR" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="8" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <filter id="sombraMano" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="4" dy="8" stdDeviation="8" floodColor="#2A0E05" floodOpacity="0.35" />
        </filter>
        <filter id="sombraR" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="20" stdDeviation="24" floodColor="#000" floodOpacity="0.45" />
        </filter>
        <filter id="suaveR"><feGaussianBlur stdDeviation="7" /></filter>
        <filter id="difuso"><feGaussianBlur stdDeviation="14" /></filter>
        <mask id="mascaraCuelloR">
          <rect x={488} y={975} width={104} height={150} rx={40} fill="#fff" filter="url(#suaveR)" />
        </mask>
      </defs>

      <g transform={`translate(0 ${135 + respira * 5})`}>
        {/* torso con camiseta */}
        <g filter="url(#sombraR)">
          <path d="M120 1920 C 120 1560, 150 1300, 250 1200 C 320 1140, 420 1118, 478 1106 L 602 1106 C 660 1118, 760 1140, 830 1200 C 930 1300, 960 1560, 960 1920 Z" fill="url(#camisetaR)" />
          {/* pliegues */}
          <path d="M330 1420 C 380 1470, 420 1560, 430 1700" stroke={C.azul} strokeWidth={10} fill="none" opacity={0.35} strokeLinecap="round" />
          <path d="M760 1400 C 720 1470, 700 1560, 700 1700" stroke={C.azul} strokeWidth={10} fill="none" opacity={0.35} strokeLinecap="round" />
          <path d="M250 1200 C 320 1140, 420 1118, 478 1106" stroke={C.blanco} strokeWidth={5} fill="none" opacity={0.35} />
        </g>
        {/* cuello, con los músculos marcados */}
        <path d="M480 940 C 482 1010, 478 1070, 466 1112 C 500 1140, 580 1140, 614 1112 C 602 1070, 598 1010, 600 940 Z" fill="url(#cuelloR)" />
        <path d="M494 980 C 510 1040, 530 1080, 536 1118" stroke="#8E4E36" strokeWidth={5} fill="none" opacity={0.35} strokeLinecap="round" />
        <path d="M586 980 C 570 1040, 550 1080, 544 1118" stroke="#8E4E36" strokeWidth={5} fill="none" opacity={0.35} strokeLinecap="round" />
        {/* cuello de la camiseta */}
        <path d="M452 1104 C 492 1150, 588 1150, 628 1104" stroke={C.azul} strokeWidth={18} fill="none" strokeLinecap="round" />

        {/* rayos X del cuello */}
        <g mask="url(#mascaraCuelloR)">
          <rect x={470} y={960} width={140} height={180} fill="url(#rayosXR)" opacity={0.86} />
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const y = 990 + i * 25, w = 52 - i, rojo = i === 2;
            return (
              <g key={i}>
                <rect x={540 - w * 0.9} y={y - 4} width={w * 1.8} height={9} rx={4.5} fill={rojo ? "#F48A8A" : "#CFE4F7"} />
                <rect x={540 - w / 2} y={y - 10} width={w} height={21} rx={8} fill={rojo ? "#FFD2D2" : "#FFFFFF"} />
                {i < 5 && <rect x={540 - w / 2 + 4} y={y + 10} width={w - 8} height={5} rx={2.5} fill={rojo ? C.rojo : C.celeste} />}
              </g>
            );
          })}
        </g>
        <ellipse cx={cuello[0]} cy={cuello[1]} rx={90} ry={50} fill="url(#ardorR)" opacity={dolor} style={{ mixBlendMode: "screen" }} />
        <g filter="url(#brilloR)" opacity={dolor}>
          <circle cx={cuello[0]} cy={cuello[1]} r={9} fill="none" stroke={C.blanco} strokeWidth={2.5} />
          <circle cx={cuello[0] - 3} cy={cuello[1] - 3} r={3} fill={C.blanco} />
        </g>

        {/* la cabeza, que gira sobre el cuello */}
        <g transform={`rotate(${g} 540 990)`}>
          {/* sombra de la mandíbula sobre el cuello */}
          <ellipse cx={540} cy={968} rx={78} ry={26} fill="#7A3E28" opacity={0.35} filter="url(#suaveR)" />
          {/* orejas */}
          <path d="M418 820 C 396 806, 388 838, 394 866 C 400 892, 414 900, 424 890 Z" fill="#D4906C" />
          <path d="M662 820 C 684 806, 692 838, 686 866 C 680 892, 666 900, 656 890 Z" fill="#C98463" />
          {/* cara */}
          <path d="M540 664 C 622 664, 668 728, 666 810 C 665 872, 652 918, 620 952 C 596 978, 568 990, 540 990 C 512 990, 484 978, 460 952 C 428 918, 415 872, 414 810 C 412 728, 458 664, 540 664 Z" fill="url(#caraR)" />
          {/* sombra lateral y luz de borde */}
          <path d="M666 810 C 665 872, 652 918, 620 952 C 596 978, 568 990, 540 990 C 590 960, 630 900, 640 810 Z" fill="#9C5A40" opacity={0.25} />
          <path d="M666 800 C 664 880, 640 940, 590 978" stroke={C.celeste} strokeWidth={4} fill="none" opacity={0.55} />
          {/* pelo: corto, con volumen y patillas */}
          <path d="M412 812 C 398 720, 440 640, 540 634 C 640 628, 690 700, 670 806 C 664 760, 648 730, 626 716 C 600 734, 540 738, 500 722 C 470 712, 446 730, 432 760 C 424 776, 418 794, 412 812 Z" fill="url(#peloR)" />
          <path d="M470 660 C 510 642, 580 640, 630 664" stroke="#6B4632" strokeWidth={5} fill="none" opacity={0.6} strokeLinecap="round" />
          <path d="M430 776 C 426 800, 428 820, 432 834 L 440 832 C 438 816, 438 798, 440 782 Z" fill="#2A1910" opacity={0.8} />
          <path d="M650 776 C 654 800, 652 820, 648 834 L 640 832 C 642 816, 642 798, 640 782 Z" fill="#2A1910" opacity={0.8} />
          {/* cejas fruncidas */}
          <path d="M458 790 C 478 778, 506 780, 524 798 L 520 806 C 504 794, 482 792, 462 800 Z" fill="#2E1C12" />
          <path d="M622 790 C 602 778, 574 780, 556 798 L 560 806 C 576 794, 598 792, 618 800 Z" fill="#2E1C12" />
          <path d="M530 790 L 534 812 M 550 790 L 546 812" stroke="#A4613F" strokeWidth={3} opacity={0.6} />
          {/* ojos apretados por la molestia */}
          <path d="M466 832 C 482 822, 504 824, 516 836" stroke="#2A1810" strokeWidth={6} fill="none" strokeLinecap="round" />
          <path d="M470 840 C 484 846, 502 846, 514 840" stroke="#8E4E36" strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.7} />
          <path d="M614 832 C 598 822, 576 824, 564 836" stroke="#2A1810" strokeWidth={6} fill="none" strokeLinecap="round" />
          <path d="M610 840 C 596 846, 578 846, 566 840" stroke="#8E4E36" strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.7} />
          <path d="M454 836 L 444 832 M 456 846 L 446 850 M 626 836 L 636 832 M 624 846 L 634 850" stroke="#9C5A40" strokeWidth={3} strokeLinecap="round" opacity={0.6} />
          {/* nariz */}
          <path d="M546 836 C 548 860, 556 884, 560 898" stroke="#A4613F" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.7} />
          <path d="M522 902 C 530 912, 550 914, 560 904 C 566 896, 556 890, 548 896 C 540 900, 532 896, 524 896 Z" fill="#B46A4B" opacity={0.6} />
          <ellipse cx={530} cy={906} rx={6} ry={3.5} fill="#5A2A1A" opacity={0.7} />
          <ellipse cx={552} cy={906} rx={6} ry={3.5} fill="#5A2A1A" opacity={0.7} />
          {/* boca: mueca con los dientes apretados */}
          <path d="M500 940 C 520 928, 560 928, 582 940 C 566 956, 516 956, 500 940 Z" fill="#7A2E22" />
          <path d="M508 940 C 524 932, 558 932, 574 940 L 572 944 C 556 940, 526 940, 510 944 Z" fill="#FFFFFF" />
          <path d="M500 940 C 520 928, 560 928, 582 940" stroke="#9C4A36" strokeWidth={4} fill="none" strokeLinecap="round" />
          {/* mejillas y barbilla */}
          <ellipse cx={468} cy={892} rx={30} ry={18} fill="#E07A6A" opacity={0.25} filter="url(#suaveR)" />
          <ellipse cx={612} cy={892} rx={30} ry={18} fill="#E07A6A" opacity={0.25} filter="url(#suaveR)" />
          <path d="M520 972 C 532 978, 548 978, 560 972" stroke="#A4613F" strokeWidth={3} fill="none" opacity={0.5} />
        </g>

        {/* los brazos: una mano en el lado de la cabeza y la otra en la mandíbula */}
        <BrazoReal hombro={[282, 1226]} codo={[206, 900]} mano={girar([472, 690], g, [540, 990])} angulo={-18 + g} lado={1} />
        <BrazoReal hombro={[798, 1226]} codo={[910, 1070]} mano={girar([664, 924], g, [540, 990])} angulo={-82 + g} lado={-1} />

        {pop > 0 && pop < 1 && (
          <g style={{ mixBlendMode: "screen" }}>
            <circle cx={cuello[0]} cy={cuello[1]} r={20 + pop * 150} fill="none" stroke={C.amarillo} strokeWidth={10 * (1 - pop)} opacity={1 - pop} />
            <circle cx={cuello[0]} cy={cuello[1]} r={10 + pop * 90} fill="none" stroke={C.blanco} strokeWidth={6 * (1 - pop)} opacity={1 - pop} />
            <circle cx={cuello[0]} cy={cuello[1]} r={50 * (1 - pop)} fill={C.blanco} opacity={(1 - pop) * 0.8} filter="url(#brilloR)" />
          </g>
        )}
      </g>
    </svg>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// personaje en vector plano (v6, el estilo que pasó Vale): formas redondeadas, colores planos con una sombra, brazos
// curvos de una pieza con puño en la manga, manos simples y naturales

const PIEL = "#F5BE9A", PIEL_S = "#E09A76", PELO = "#2B1B12", JERSEY = C.celeste, JERSEY_S = C.azulMedio, JERSEY_L = "#A8DEFF", RIB = C.marino;

/** mano vista por el dorso, con los dedos juntos; apunta en +x */
function ManoPlana({ x, y, angulo, lado = 1, escala = 1 }: { x: number; y: number; angulo: number; lado?: 1 | -1; escala?: number }) {
  const dedos = [
    { y: -25, l: 52 },
    { y: -8, l: 62 },
    { y: 9, l: 58 },
    { y: 25, l: 44 },
  ];
  return (
    <g transform={`translate(${x} ${y}) rotate(${angulo}) scale(${escala} ${escala * lado})`}>
      {/* pulgar, por debajo */}
      <g transform="translate(-10 30) rotate(-24)">
        <rect x={-6} y={-13} width={66} height={26} rx={13} fill={PIEL_S} />
      </g>
      {dedos.map((d, k) => (
        <rect key={k} x={24} y={d.y - 10} width={d.l} height={20} rx={10} fill={PIEL} stroke={PIEL_S} strokeWidth={2.5} />
      ))}
      <path d="M-40 -36 C -10 -42, 26 -40, 40 -32 C 50 -14, 50 16, 40 32 C 26 40, -10 42, -40 36 C -52 18, -52 -18, -40 -36 Z" fill={PIEL} />
      <path d="M-40 14 C -10 26, 26 26, 44 18 C 44 26, 42 30, 40 32 C 26 40, -10 42, -40 36 C -46 30, -48 22, -40 14 Z" fill={PIEL_S} opacity={0.6} />
    </g>
  );
}

/** una manga de una pieza: del hombro al codo y del codo a la muñeca, con sombra, luz y el puño */
function Manga({ d, puno }: { d: string; puno: [P, P] }) {
  return (
    <g>
      <path d={d} stroke={JERSEY_S} strokeWidth={108} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} stroke={JERSEY} strokeWidth={92} fill="none" strokeLinecap="round" strokeLinejoin="round" transform="translate(-5 -5)" />
      
      <path d={`M${puno[0][0]} ${puno[0][1]} L ${puno[1][0]} ${puno[1][1]}`} stroke={RIB} strokeWidth={108} strokeLinecap="round" />
      <path d={`M${puno[0][0]} ${puno[0][1]} L ${puno[1][0]} ${puno[1][1]}`} stroke={C.azul} strokeWidth={4} strokeDasharray="3 9" strokeLinecap="round" opacity={0.6} />
    </g>
  );
}

const hacia = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

export function PersonajePlano({ giro = 0, dolor = 1, pop = 0, respira = 0 }: { giro?: number; dolor?: number; pop?: number; respira?: number }) {
  const cuello: P = [540, 1040];
  const g = giro;
  // dónde acaban las muñecas: van con la cabeza
  const munI = girar([416, 758], g, [540, 990]);
  const munD = girar([700, 1004], g, [540, 990]);
  const codoI: P = [214, 936], codoD: P = [884, 1070];
  const dI = `M326 1186 C 270 1100, 226 1010, ${codoI[0]} ${codoI[1]} C 226 880, 330 800, ${munI[0]} ${munI[1]}`;
  const dD = `M754 1186 C 820 1150, 868 1110, ${codoD[0]} ${codoD[1]} C 870 1036, 770 1014, ${munD[0]} ${munD[1]}`;
  const punoI: [P, P] = [hacia(munI, [330, 800], 0.24), munI];
  const punoD: [P, P] = [hacia(munD, [770, 1014], 0.24), munD];
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <radialGradient id="rayosXP" cx="50%" cy="50%" r="60%">
          <stop offset="0" stopColor="#0B2A7A" stopOpacity={0.92} />
          <stop offset="1" stopColor="#061446" stopOpacity={0.92} />
        </radialGradient>
        <radialGradient id="ardorP">
          <stop offset="0" stopColor={C.rojo} stopOpacity={0.8} />
          <stop offset="1" stopColor={C.rojo} stopOpacity={0} />
        </radialGradient>
        <filter id="brilloP" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="8" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <filter id="suaveP"><feGaussianBlur stdDeviation="7" /></filter>
        <filter id="sombraP" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="22" stdDeviation="26" floodColor="#000" floodOpacity="0.4" />
        </filter>
        <mask id="mascaraCuelloP">
          <rect x={490} y={968} width={100} height={150} rx={40} fill="#fff" filter="url(#suaveP)" />
        </mask>
      </defs>

      <g transform={`translate(0 ${135 + respira * 5})`}>
        {/* el jersey */}
        <g filter="url(#sombraP)">
          <path d="M210 1920 C 205 1600, 222 1330, 282 1218 C 322 1158, 400 1124, 470 1108 L 610 1108 C 680 1124, 758 1158, 798 1218 C 858 1330, 875 1600, 870 1920 Z" fill={JERSEY} />
          <path d="M716 1300 C 770 1420, 790 1600, 790 1920 L 870 1920 C 875 1600, 858 1330, 798 1218 Z" fill={JERSEY_S} opacity={0.7} />
          <path d="M300 1200 C 340 1160, 400 1136, 460 1124" stroke={JERSEY_L} strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.6} />
        </g>
        {/* cuello */}
        <path d="M488 930 L 592 930 L 596 1112 L 484 1112 Z" fill={PIEL} />
        <path d="M488 930 L 592 930 L 594 1000 C 560 1020, 520 1020, 486 1000 Z" fill={PIEL_S} />
        {/* cuello del jersey (canalé) */}
        <path d="M462 1104 C 500 1150, 580 1150, 618 1104" stroke={RIB} strokeWidth={30} fill="none" strokeLinecap="round" />
        {/* rayos X del cuello */}
        <g mask="url(#mascaraCuelloP)">
          <rect x={470} y={960} width={140} height={180} fill="url(#rayosXP)" opacity={0.86} />
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const y = 992 + i * 24, w = 50 - i, rojo = i === 2;
            return (
              <g key={i}>
                <rect x={540 - w * 0.9} y={y - 4} width={w * 1.8} height={9} rx={4.5} fill={rojo ? "#F48A8A" : "#CFE4F7"} />
                <rect x={540 - w / 2} y={y - 10} width={w} height={20} rx={8} fill={rojo ? "#FFD2D2" : "#FFFFFF"} />
                {i < 5 && <rect x={540 - w / 2 + 4} y={y + 10} width={w - 8} height={5} rx={2.5} fill={rojo ? C.rojo : C.celeste} />}
              </g>
            );
          })}
        </g>
        <ellipse cx={cuello[0]} cy={cuello[1]} rx={90} ry={50} fill="url(#ardorP)" opacity={dolor} style={{ mixBlendMode: "screen" }} />
        <g filter="url(#brilloP)" opacity={dolor}>
          <circle cx={cuello[0]} cy={cuello[1]} r={9} fill="none" stroke={C.blanco} strokeWidth={2.5} />
          <circle cx={cuello[0] - 3} cy={cuello[1] - 3} r={3} fill={C.blanco} />
        </g>

        {/* mangas por detrás de la cabeza */}
        <Manga d={dI} puno={punoI} />
        <Manga d={dD} puno={punoD} />

        {/* la cabeza */}
        <g transform={`rotate(${g} 540 990)`}>
          <ellipse cx={420} cy={846} rx={24} ry={34} fill={PIEL_S} />
          <ellipse cx={660} cy={846} rx={24} ry={34} fill={PIEL_S} />
          <path d="M540 688 C 626 688, 664 756, 662 840 C 660 920, 610 978, 540 978 C 470 978, 420 920, 418 840 C 416 756, 454 688, 540 688 Z" fill={PIEL} />
          <path d="M662 840 C 660 920, 610 978, 540 978 C 590 950, 628 900, 636 830 Z" fill={PIEL_S} opacity={0.55} />
          {/* pelo */}
          <path d="M418 830 C 404 730, 450 660, 540 656 C 636 652, 680 722, 662 828 C 652 780, 632 752, 606 744 C 570 760, 500 762, 470 748 C 446 760, 428 790, 418 830 Z" fill={PELO} />
          {/* cejas */}
          <path d="M464 796 C 484 792, 506 798, 524 812" stroke={PELO} strokeWidth={11} fill="none" strokeLinecap="round" />
          <path d="M616 796 C 596 792, 574 798, 556 812" stroke={PELO} strokeWidth={11} fill="none" strokeLinecap="round" />
          {/* ojos cerrados con fuerza */}
          <path d="M470 832 L 514 846 L 472 858" stroke="#2A1810" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M610 832 L 566 846 L 608 858" stroke="#2A1810" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          {/* nariz */}
          <path d="M540 856 C 552 880, 556 896, 540 902" stroke={PIEL_S} strokeWidth={9} fill="none" strokeLinecap="round" />
          {/* boca apretada */}
          <path d="M494 936 C 520 926, 560 926, 586 936 L 582 954 C 560 960, 520 960, 498 954 Z" fill="#7A2E22" />
          <rect x={504} y={934} width={72} height={18} rx={6} fill="#FFFFFF" />
          <line x1={504} y1={943} x2={576} y2={943} stroke="#C9B3AA" strokeWidth={2.5} />
          {/* mejillas */}
          <ellipse cx={474} cy={890} rx={26} ry={15} fill="#F28B82" opacity={0.45} />
          <ellipse cx={606} cy={890} rx={26} ry={15} fill="#F28B82" opacity={0.45} />
        </g>

        {/* manos: una sobre el pelo y la otra en la mandíbula */}
        <ManoPlana x={munI[0] + 62} y={munI[1] - 26} angulo={-24 + g} lado={1} escala={1.45} />
        <ManoPlana x={munD[0] - 12} y={munD[1] - 66} angulo={-100 + g} lado={-1} escala={1.45} />

        {pop > 0 && pop < 1 && (
          <g style={{ mixBlendMode: "screen" }}>
            <circle cx={cuello[0]} cy={cuello[1]} r={20 + pop * 150} fill="none" stroke={C.amarillo} strokeWidth={10 * (1 - pop)} opacity={1 - pop} />
            <circle cx={cuello[0]} cy={cuello[1]} r={10 + pop * 90} fill="none" stroke={C.blanco} strokeWidth={6 * (1 - pop)} opacity={1 - pop} />
            <circle cx={cuello[0]} cy={cuello[1]} r={50 * (1 - pop)} fill={C.blanco} opacity={(1 - pop) * 0.8} filter="url(#brilloP)" />
          </g>
        )}
      </g>
    </svg>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// movimiento

const suave = Easing.bezier(0.45, 0, 0.2, 1);
const tramo = (f: number, a: number, b: number, de = 0, a2 = 1, e = suave) =>
  interpolate(f, [a, b], [de, a2], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });

/** un título que entra con muelle y se va hacia arriba */
function Rotulo({ desde, hasta, children, top = 380 }: { desde: number; hasta: number; children: React.ReactNode; top?: number }) {
  const { f, fps } = useVoz();
  if (f < desde - 1 || f > hasta + 14) return null;
  const entra = desde <= 0 ? 1 : spring({ frame: f - desde, fps, config: { damping: 14, stiffness: 170, mass: 0.7 } });
  const sale = tramo(f, hasta, hasta + 12);
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, textAlign: "center", fontFamily: POPPINS, color: C.blanco, lineHeight: 1,
      opacity: Math.min(1, entra * 1.4) * (1 - sale), transform: `translateY(${(1 - entra) * 40 - sale * 60}px) scale(${0.9 + 0.1 * entra})`, filter: `blur(${sale * 8}px)` }}>
      {children}
    </div>
  );
}

const Linea = ({ t, s = 64, c = C.blanco, w = 700 }: { t: string; s?: number; c?: string; w?: number }) => (
  <div style={{ fontWeight: w, fontSize: s, color: c, letterSpacing: s > 120 ? -2 : 0 }}>{t}</div>
);
const Caja = ({ t, fondo = C.rojo, s = 52 }: { t: string; fondo?: string; s?: number }) => (
  <div style={{ display: "inline-block", marginTop: 14, padding: "10px 26px 12px", borderRadius: 14, background: fondo, fontWeight: 700, fontSize: s, boxShadow: `0 10px 30px ${fondo}59` }}>{t}</div>
);

/** el subtítulo de DiaTres: Poppins cursiva, 2-3 palabras, la palabra clave en amarillo */
const CLAVES = new Set(["neck", "tight", "sound", "bone", "tiny", "gas", "bubble", "twist", "quickly", "pressure", "drops", "again", "resets", "backfire", "ligaments", "muscles", "stiff", "relief", "specialists", "xrays", "guessing", "force", "share"]);
function Subtitulo({ top = 1290 }: { top?: number }) {
  const { f, palabras, fps } = useVoz();
  const tarjetas = React.useMemo(() => {
    const out: (typeof palabras)[] = [];
    let act: typeof palabras = [];
    for (const p of palabras) {
      act.push(p);
      if (act.length >= 3 || /[.,?!]$/.test(p.texto)) { out.push(act); act = []; }
    }
    if (act.length) out.push(act);
    return out;
  }, [palabras]);
  const i = tarjetas.findIndex((t, k) => f >= t[0].fs && (k === tarjetas.length - 1 || f < tarjetas[k + 1][0].fs));
  if (i < 0) return null;
  const t = tarjetas[i];
  const entra = spring({ frame: f - t[0].fs, fps, config: { damping: 16, stiffness: 220 } });
  return (
    <div style={{ position: "absolute", top, left: 60, right: 60, textAlign: "center", fontFamily: POPPINS, fontStyle: "italic", fontWeight: 600, fontSize: 66,
      textShadow: "0 4px 18px rgba(0,8,30,0.85), 0 0 3px rgba(0,8,30,0.9)", transform: `translateY(${(1 - entra) * 14}px)`, opacity: entra }}>
      {t.map((p, k) => {
        const dicha = f >= p.f;
        const clave = CLAVES.has(p.texto.toLowerCase().replace(/[^a-z]/g, ""));
        return (
          <span key={k} style={{ color: clave && dicha ? C.amarillo : C.blanco, opacity: dicha ? 1 : 0.35, marginRight: 18 }}>
            {p.texto.replace(/[.,]$/, "")}
          </span>
        );
      })}
    </div>
  );
}

/** dentro de la articulación: dos carillas de hueso, el líquido y la burbuja */
function Articulacion({ hueco = 0, burbuja = 0, popB = 0, presion = 1, aguja = 1 }: { hueco?: number; burbuja?: number; popB?: number; presion?: number; aguja?: number }) {
  const { f } = useVoz();
  const g = 46 + hueco * 70; // medio hueco entre las carillas
  const cy = 1010;
  const ondas = Math.sin(f / 9) * 6;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <defs>
        <linearGradient id="carilla" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#A9CCEB" />
        </linearGradient>
        <linearGradient id="carilla2" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#A9CCEB" />
        </linearGradient>
        <linearGradient id="liquido" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={C.cian} stopOpacity={0.15} />
          <stop offset="0.5" stopColor={C.celeste} stopOpacity={0.55} />
          <stop offset="1" stopColor={C.cian} stopOpacity={0.15} />
        </linearGradient>
        <radialGradient id="burbuja" cx="38%" cy="35%" r="70%">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.95} />
          <stop offset="0.35" stopColor={C.celeste} stopOpacity={0.35} />
          <stop offset="1" stopColor={C.celeste} stopOpacity={0.08} />
        </radialGradient>
        <filter id="brilloA" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="14" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <defs>
        <pattern id="trabecula" width="46" height="46" patternUnits="userSpaceOnUse">
          <circle cx="12" cy="14" r="7" fill="#7FA6CF" opacity="0.22" />
          <circle cx="34" cy="30" r="5" fill="#7FA6CF" opacity="0.18" />
          <circle cx="30" cy="8" r="3" fill="#7FA6CF" opacity="0.2" />
        </pattern>
        <radialGradient id="volArriba" cx="50%" cy="100%" r="80%">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="1" stopColor="#0A2A6A" stopOpacity="0.55" />
        </radialGradient>
        <linearGradient id="fundeArriba" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.55" stopColor="#fff" stopOpacity="1" />
        </linearGradient>
        <linearGradient id="fundeAbajo" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.55" stopColor="#fff" stopOpacity="1" />
        </linearGradient>
        <mask id="mArriba"><rect x={-500} y={cy - g - 300} width={2080} height={300} fill="url(#fundeArriba)" /></mask>
        <mask id="mAbajo"><rect x={-500} y={cy + g} width={2080} height={300} fill="url(#fundeAbajo)" /></mask>
      </defs>
      {/* cápsula */}
      {/* líquido */}
      <path d={`M-420 ${cy - g - 70} C -20 ${cy - g + 4}, 1100 ${cy - g + 4}, 1500 ${cy - g - 70} L 1500 ${cy + g + 70} C 1100 ${cy + g - 4}, -20 ${cy + g - 4}, -420 ${cy + g + 70} Z`} fill="url(#liquido)" />
      <path d={`M-300 ${cy + ondas} C 250 ${cy - 14 - ondas}, 830 ${cy + 14 + ondas}, 1380 ${cy - ondas}`} stroke={C.blanco} strokeWidth={2} opacity={0.25} fill="none" />
      {/* carillas: dos extremos de hueso, redondeados, que se funden con el fondo */}
      <g mask="url(#mArriba)">
        <path d={`M-420 ${cy - g - 300} L 1500 ${cy - g - 300} L 1500 ${cy - g - 70} C 1100 ${cy - g + 4}, -20 ${cy - g + 4}, -420 ${cy - g - 70} Z`} fill="url(#carilla)" />
        <path d={`M-420 ${cy - g - 300} L 1500 ${cy - g - 300} L 1500 ${cy - g - 70} C 1100 ${cy - g + 4}, -20 ${cy - g + 4}, -420 ${cy - g - 70} Z`} fill="url(#trabecula)" />
        <path d={`M-420 ${cy - g - 300} L 1500 ${cy - g - 300} L 1500 ${cy - g - 70} C 1100 ${cy - g + 4}, -20 ${cy - g + 4}, -420 ${cy - g - 70} Z`} fill="url(#volArriba)" />
      </g>
      <g mask="url(#mAbajo)">
        <path d={`M-420 ${cy + g + 300} L 1500 ${cy + g + 300} L 1500 ${cy + g + 70} C 1100 ${cy + g - 4}, -20 ${cy + g - 4}, -420 ${cy + g + 70} Z`} fill="url(#carilla2)" />
        <path d={`M-420 ${cy + g + 300} L 1500 ${cy + g + 300} L 1500 ${cy + g + 70} C 1100 ${cy + g - 4}, -20 ${cy + g - 4}, -420 ${cy + g + 70} Z`} fill="url(#trabecula)" />
      </g>
      {/* cartílago */}
      <path d={`M-420 ${cy - g - 70} C -20 ${cy - g + 4}, 1100 ${cy - g + 4}, 1500 ${cy - g - 70}`} stroke={C.celeste} strokeWidth={14} fill="none" opacity={0.9} filter="url(#brilloA)" />
      <path d={`M-420 ${cy + g + 70} C -20 ${cy + g - 4}, 1100 ${cy + g - 4}, 1500 ${cy + g + 70}`} stroke={C.celeste} strokeWidth={14} fill="none" opacity={0.9} filter="url(#brilloA)" />
      {/* burbuja */}
      {burbuja > 0.01 && (
        <g filter="url(#brilloA)">
          <circle cx={540} cy={cy} r={Math.min(g - 6, 12 + burbuja * 90)} fill="url(#burbuja)" stroke={C.blanco} strokeWidth={4} />
          <circle cx={520} cy={cy - 0.35 * Math.min(g - 6, 12 + burbuja * 90)} r={6 + burbuja * 10} fill={C.blanco} opacity={0.9} />
        </g>
      )}
      {popB > 0 && popB < 1 && (
        <circle cx={540} cy={cy} r={60 + popB * 260} fill="none" stroke={C.amarillo} strokeWidth={14 * (1 - popB)} opacity={1 - popB} />
      )}
      {/* rótulos pequeños, como los de DiaTres */}
      {[["BONE", cy - g - 150], ["JOINT FLUID", cy + 4], ["BONE", cy + g + 150]].map(([t, y], k) => (
        <g key={k} opacity={0.85}>
          <circle cx={92} cy={(y as number) - 8} r={6} fill={C.celeste} />
          <text x={108} y={y as number} fontFamily={POPPINS} fontWeight={600} fontSize={24} letterSpacing={1.5} fill={k === 1 ? C.celeste : "#0A2A6A"}>{t}</text>
        </g>
      ))}
      {/* el medidor de presión */}
      {presion > 0.01 && (
        <g transform={`translate(800 ${cy + 205}) scale(${presion * 0.85})`} opacity={presion}>
          <circle r={92} fill="#06163F" stroke={C.blanco} strokeWidth={6} />
          <path d="M-66 40 A 76 76 0 1 1 66 40" stroke={C.celeste} strokeWidth={10} fill="none" opacity={0.35} strokeLinecap="round" />
          <path d={`M-66 40 A 76 76 0 ${aguja > 0.5 ? 1 : 0} 1 ${Math.cos(Math.PI * (1.16 - 1.32 * aguja)) * 76} ${-Math.sin(Math.PI * (1.16 - 1.32 * aguja)) * 76}`} stroke={aguja > 0.5 ? C.amarillo : C.rojo} strokeWidth={10} fill="none" strokeLinecap="round" />
          <line x1={0} y1={0} x2={Math.cos(Math.PI * (1.16 - 1.32 * aguja)) * 62} y2={-Math.sin(Math.PI * (1.16 - 1.32 * aguja)) * 62} stroke={C.blanco} strokeWidth={8} strokeLinecap="round" />
          <circle r={12} fill={C.blanco} />
          <text y={70} textAnchor="middle" fontFamily={POPPINS} fontWeight={700} fontSize={22} fill={C.blanco} letterSpacing={1.5}>PRESSURE</text>
        </g>
      )}
    </svg>
  );
}

const Etiqueta2 = ({ texto, desde, hasta, color = C.celeste }: { texto: string; desde: number; hasta: number; color?: string }) => {
  const { f } = useVoz();
  const o = Math.min(tramo(f, desde, desde + 10), 1 - tramo(f, hasta, hasta + 10));
  const op = desde <= 0 ? 1 - tramo(f, hasta, hasta + 10) : o;
  if (op <= 0) return null;
  return <div style={{ opacity: op }}><Etiqueta texto={texto} color={color} /></div>;
};

export default function Video() {
  const { f, fps, cue, cueFin } = useVoz();
  // A: el personaje se tuerce el cuello y suena
  const tTight = cue("tight?");
  const torsion = tramo(f, 0, tTight - 4, 0, 1, Easing.in(Easing.quad));
  const chasquido = spring({ frame: f - tTight, fps, config: { damping: 9, stiffness: 260, mass: 0.6 } });
  const giro = f < tTight ? -12 - 10 * torsion : -22 + 32 * chasquido;
  const pop = f >= tTight ? tramo(f, tTight, tTight + 26, 0, 1, Easing.out(Easing.cubic)) : 0;
  const temblor = f >= tTight && f < tTight + 10 ? Math.sin(f * 2.6) * (10 - (f - tTight)) * 1.4 : 0;
  // B: la cámara entra en el cuello
  const zoom = tramo(f, cue("That"), cue("it's") + 8, 1, 4.2, Easing.inOut(Easing.cubic));
  const verPersonaje = 1 - tramo(f, cue("it's") - 10, cue("it's") + 8);
  // C: dentro de la articulación
  const verJunta = tramo(f, cue("it's") - 10, cue("it's") + 8);
  const juntaZoom = interpolate(verJunta, [0, 1], [0.55, 1]);
  const bur1 = spring({ frame: f - cue("bubble."), fps, config: { damping: 9, stiffness: 140 } }) * 0.45 + tramo(f, cue("tiny"), cue("bubble.")) * 0.15;
  // D: torcer rápido → baja la presión → se forma la burbuja
  const tWhen = cue("When");
  const reinicia = tramo(f, tWhen, tWhen + 14);
  const hueco = spring({ frame: f - cue("twist"), fps, config: { damping: 12, stiffness: 120 } });
  const presion = spring({ frame: f - cue("twist") - 4, fps, config: { damping: 13 } });
  const aguja = 1 - tramo(f, cue("drops"), cue("drops") + 22, 0, 1, Easing.inOut(Easing.cubic));
  const tB2 = cue("bubble.", 2);
  const bur2 = spring({ frame: f - cue("forms"), fps, config: { damping: 10, stiffness: 150 } });
  const popB = f >= tB2 ? tramo(f, tB2, tB2 + 24, 0, 1, Easing.out(Easing.cubic)) : 0;
  const burbuja = f < tWhen ? bur1 : Math.max(bur1 * (1 - reinicia), bur2);
  const respira = Math.sin(f / 22);

  return (
    <AbsoluteFill style={{ background: C.fondo }}>
      <Fondo tinte={verJunta > 0.5 ? C.marino : C.azul} />
      {verPersonaje > 0 && (
        <AbsoluteFill style={{ opacity: verPersonaje, transform: `translateX(${temblor}px) scale(${zoom})`, transformOrigin: "540px 1175px", filter: `blur(${(zoom - 1) * 1.2 * (1 - verPersonaje)}px)` }}>
          <PersonajePlano giro={giro * 0.5} dolor={1} pop={pop} respira={respira} />
        </AbsoluteFill>
      )}
      {verJunta > 0 && (
        <AbsoluteFill style={{ opacity: verJunta, transform: `scale(${juntaZoom + tramo(f, cue("it's"), cue("it's") + 8 * fps, 0, 0.14, Easing.linear)}) rotate(${(f < tWhen ? 0 : hueco) * -5}deg)`, transformOrigin: "540px 1010px" }}>
          <Articulacion hueco={f < tWhen ? 0 : hueco} burbuja={burbuja} popB={popB} presion={f < tWhen ? 0 : presion} aguja={aguja} />
        </AbsoluteFill>
      )}

      <Etiqueta2 texto="NECK CHECK · ORLANDO, FL" desde={0} hasta={cue("it's") - 6} />
      <Etiqueta2 texto="INSIDE THE JOINT · C4–C5" desde={cue("it's")} hasta={99999} />

      <Rotulo desde={0} hasta={cue("That")}>
        <Linea t="Popping your" />
        <Linea t="NECK?" s={196} c={C.amarillo} w={800} />
        <Caja t="it's not a bone" />
      </Rotulo>
      <Rotulo desde={cue("That")} hasta={cue("bone") + 20}>
        <Linea t="That sound?" />
        <Linea t="NOT A BONE" s={150} w={800} />
      </Rotulo>
      <Rotulo desde={cue("it's")} hasta={tWhen}>
        <Linea t="It's a tiny" />
        <Linea t="GAS BUBBLE" s={140} c={C.amarillo} w={800} />
      </Rotulo>
      <Rotulo desde={tWhen} hasta={99999}>
        <Linea t="Quick twist" />
        <Linea t="PRESSURE" s={140} c={C.amarillo} w={800} />
        <Caja t="drops" fondo={C.azul} />
      </Rotulo>

      <Subtitulo />
    </AbsoluteFill>
  );
}
