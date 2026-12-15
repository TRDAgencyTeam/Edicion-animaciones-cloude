// Pizarra limpia: una pizarra oscura y lisa (sin grano) que llena la pantalla, escrita a mano con tiza líquida
// blanca y oro mientras la voz habla. La cámara viaja por la pizarra en vez de cortar.
import React from "react";
import { AbsoluteFill, Easing, interpolate, staticFile, delayRender, continueRender } from "remotion";
import { useVoz } from "@motor";

// la letra a mano va en medios/ (Caveat, OFL): así no depende de la red al renderizar
const MANO = "Caveat";
if (typeof document !== "undefined" && !(window as any).__caveat) {
  (window as any).__caveat = true;
  const h = delayRender("Caveat");
  const ff = new FontFace(MANO, `url(${staticFile("caveat-700.woff2")}) format("woff2")`, { weight: "700" });
  ff.load().then((x) => { document.fonts.add(x); continueRender(h); }).catch(() => continueRender(h));
}

const ORO = "#F2C14E";
const BLANCO = "#F4F1EA";
const TENUE = "rgba(244,241,234,0.62)";
const CORAL = "#FF7A66";
const VERDE = "#7BE0A6";

// ── la pizarra ──────────────────────────────────────────────────────────────────────────────────────────────────────
const Pizarra: React.FC = () => (
  <div style={{ position: "absolute", left: -900, top: -900, width: 4000, height: 4400 }}>
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "linear-gradient(160deg, #1b2a25 0%, #14201c 45%, #101a17 100%)",
      }}
    />
    {/* manchas de borrador, suaves y sin grano */}
    {[
      [700, 1000, 900, 380, -8, 0.07],
      [1900, 1400, 1000, 420, 6, 0.06],
      [1200, 2300, 1200, 460, -4, 0.06],
      [2600, 2800, 900, 380, 10, 0.05],
      [900, 3300, 1100, 400, 3, 0.05],
    ].map(([x, y, w, h, r, o], i) => (
      <div
        key={i}
        style={{
          position: "absolute",
          left: x,
          top: y,
          width: w,
          height: h,
          borderRadius: "50%",
          background: `rgba(220,235,225,${o})`,
          filter: "blur(90px)",
          transform: `rotate(${r}deg)`,
        }}
      />
    ))}
  </div>
);

// ── el marcador ─────────────────────────────────────────────────────────────────────────────────────────────────────
const Marcador: React.FC<{ opacidad: number; dx: number; dy: number }> = ({ opacidad, dx, dy }) => (
  <svg
    width={120}
    height={460}
    viewBox="0 0 120 460"
    style={{
      position: "absolute",
      left: 0,
      top: 0,
      opacity: opacidad,
      transform: `translate(${dx - 8}px, ${dy - 8}px) rotate(-28deg)`,
      transformOrigin: "8px 8px",
      overflow: "visible",
      filter: "drop-shadow(18px 26px 22px rgba(0,0,0,0.55))",
      pointerEvents: "none",
    }}
  >
    <defs>
      <linearGradient id="cuerpo" x1="0" x2="1">
        <stop offset="0" stopColor="#0d1430" />
        <stop offset="0.45" stopColor="#2a3a7a" />
        <stop offset="0.7" stopColor="#141c42" />
        <stop offset="1" stopColor="#080c1e" />
      </linearGradient>
      <linearGradient id="oro" x1="0" x2="1">
        <stop offset="0" stopColor="#8a6418" />
        <stop offset="0.4" stopColor="#f7d47a" />
        <stop offset="0.7" stopColor="#c99631" />
        <stop offset="1" stopColor="#6e4e10" />
      </linearGradient>
    </defs>
    {/* punta en (8,8), el cuerpo hacia abajo y a la derecha */}
    <g transform="translate(8 8)">
      <path d="M0 0 L14 34 L-14 34 Z" fill={BLANCO} transform="translate(30 0)" opacity={0.95} />
      <path d="M16 34 L44 34 L52 96 L8 96 Z" fill="url(#oro)" />
      <rect x={6} y={96} width={48} height={330} rx={12} fill="url(#cuerpo)" />
      <rect x={6} y={150} width={48} height={14} fill="url(#oro)" opacity={0.9} />
    </g>
  </svg>
);

// ── lo que se escribe ───────────────────────────────────────────────────────────────────────────────────────────────
type Trazo = {
  id: string;
  texto: string;
  x: number;
  y: number;
  tam: number;
  color: string;
  palabra: [string, number?];
  alinear?: "centro" | "izq";
  peso?: number;
};

const T: Trazo[] = [
  // E1 · gancho
  { id: "herencia", texto: "Herencia", x: 540, y: 250, tam: 210, color: BLANCO, palabra: ["cuando"] },
  { id: "nadie", texto: "lo que casi nadie piensa…", x: 540, y: 430, tam: 70, color: ORO, palabra: ["casi"] },
  { id: "500", texto: "$500 millones", x: 540, y: 690, tam: 176, color: ORO, palabra: ["quinientos"] },
  { id: "cop", texto: "Colombia · portafolio conservador", x: 540, y: 830, tam: 58, color: TENUE, palabra: ["portafolio"] },
  { id: "9", texto: "9% anual", x: 330, y: 990, tam: 136, color: BLANCO, palabra: ["nueve"] },
  { id: "45", texto: "45 M", x: 830, y: 990, tam: 150, color: ORO, palabra: ["cuarenta"] },
  { id: "alano", texto: "al año", x: 830, y: 1100, tam: 56, color: TENUE, palabra: ["ano"] },
  { id: "suena", texto: "suena bien", x: 540, y: 1200, tam: 74, color: VERDE, palabra: ["suena"] },
  // E2
  { id: "inflacion", texto: "– inflación", x: 330, y: 1340, tam: 92, color: CORAL, palabra: ["inflacion"] },
  { id: "moneda", texto: "– la moneda se mueve", x: 540, y: 1470, tam: 92, color: CORAL, palabra: ["moneda"] },
  { id: "duda", texto: "¿?", x: 1010, y: 930, tam: 110, color: CORAL, palabra: ["igual"] },
  // E3 · al otro lado de la pizarra
  { id: "patrimonio", texto: "tu patrimonio", x: 1660, y: 230, tam: 96, color: BLANCO, palabra: ["patrimonio"] },
  { id: "usd", texto: "una parte en USD", x: 1660, y: 380, tam: 128, color: ORO, palabra: ["dolares"] },
  { id: "inversion", texto: "¿mejor inversión?", x: 1660, y: 530, tam: 74, color: TENUE, palabra: ["mejor"] },
  { id: "estab", texto: "estabilidad", x: 1420, y: 680, tam: 104, color: BLANCO, palabra: ["estabilidad"], alinear: "izq" },
  { id: "opc", texto: "opciones", x: 1420, y: 810, tam: 104, color: BLANCO, palabra: ["opciones"], alinear: "izq" },
  { id: "cont", texto: "continuidad", x: 1420, y: 940, tam: 104, color: BLANCO, palabra: ["continuidad"], alinear: "izq" },
  { id: "familia", texto: "para tu familia", x: 1660, y: 1060, tam: 70, color: ORO, palabra: ["familia"] },
  { id: "estructura", texto: "Herencia = mejor estructura", x: 1660, y: 1230, tam: 98, color: ORO, palabra: ["herencia", 2] },
  { id: "improvisada", texto: "improvisada", x: 1660, y: 1380, tam: 86, color: CORAL, palabra: ["improvisada"] },
  // E4 · evento
  { id: "fecha", texto: "29 y 30", x: 1660, y: 1720, tam: 230, color: ORO, palabra: ["veintinueve"] },
  { id: "enero", texto: "de enero · Bogotá", x: 1660, y: 1880, tam: 88, color: BLANCO, palabra: ["enero"] },
  { id: "hotel", texto: "Hotel La Fontana", x: 1660, y: 1985, tam: 74, color: TENUE, palabra: ["hotel"] },
  { id: "bancos", texto: "bancos + expertos", x: 1660, y: 2110, tam: 82, color: BLANCO, palabra: ["bancos"] },
  { id: "reales", texto: "números reales", x: 1660, y: 2215, tam: 82, color: ORO, palabra: ["numeros"] },
  { id: "plazo", texto: "patrimonio a largo plazo", x: 1660, y: 2320, tam: 70, color: TENUE, palabra: ["largo"] },
  { id: "registro", texto: "Regístrate", x: 1660, y: 2520, tam: 130, color: ORO, palabra: ["registrate"] },
];

const durTrazo = (t: Trazo) => (t.id === "herencia" ? 34 : Math.max(14, Math.round(t.texto.length * 1.9)));
const ADELANTO = 4; // se empieza a escribir un pelín antes de que suene la palabra

function useTrazos() {
  const { cue } = useVoz();
  return T.map((t) => {
    // «Herencia» ya se está escribiendo en el primer fotograma: es el gancho
    const s = t.id === "herencia" ? -14 : cue(t.palabra[0], t.palabra[1] ?? 1) - ADELANTO;
    return { ...t, s, d: durTrazo(t) };
  });
}

const Escrito: React.FC<{ t: Trazo & { s: number; d: number }; f: number; extra?: React.CSSProperties }> = ({ t, f, extra }) => {
  if (f < t.s) return null;
  const p = interpolate(f, [t.s, t.s + t.d], [0, 1], { extrapolateRight: "clamp", easing: Easing.bezier(0.3, 0.1, 0.4, 1) });
  const despues = f - (t.s + t.d);
  const marca = p < 1 ? 1 : interpolate(despues, [0, 10], [1, 0], { extrapolateRight: "clamp" });
  const entra = interpolate(f - t.s, [0, 6], [0, 1], { extrapolateRight: "clamp" });
  const temblor = Math.sin(f * 1.4) * t.tam * 0.07;
  return (
    <div
      style={{
        position: "absolute",
        left: t.x,
        top: t.y,
        transform: `translate(${t.alinear === "izq" ? 0 : -50}%, -50%)`,
        whiteSpace: "nowrap",
        ...extra,
      }}
    >
      <div
        style={{
          fontFamily: MANO,
          fontWeight: t.peso ?? 700,
          fontSize: t.tam,
          lineHeight: 1,
          color: t.color,
          textShadow: `0 0 ${t.tam * 0.12}px ${t.color}55`,
          clipPath: `inset(-30% ${(1 - p) * 100}% -30% -5%)`,
          padding: "0 0.06em",
        }}
      >
        {t.texto}
      </div>
      {marca > 0 && (
        <div style={{ position: "absolute", left: `${p * 100}%`, top: "62%" }}>
          <Marcador opacidad={marca * entra} dx={despues > 0 ? despues * 4 : 0} dy={(p < 1 ? temblor : 0) - (despues > 0 ? despues * 5 : 0)} />
        </div>
      )}
    </div>
  );
};

// ── líneas a mano: subrayados, tachones, flechas, círculos, ticks ──────────────────────────────────────────────────
const Linea: React.FC<{ d: string; s: number; dur: number; f: number; color: string; grosor?: number }> = ({ d, s, dur, f, color, grosor = 10 }) => {
  if (f < s) return null;
  const p = interpolate(f, [s, s + dur], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return (
    <path
      d={d}
      pathLength={1}
      fill="none"
      stroke={color}
      strokeWidth={grosor}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray="1 1"
      strokeDashoffset={1 - p}
      style={{ filter: `drop-shadow(0 0 6px ${color}55)` }}
    />
  );
};

// ── la cámara ───────────────────────────────────────────────────────────────────────────────────────────────────────
type Toma = { en: number; x: number; y: number; z: number };
const CENTRO = { x: 540, y: 875 };

function camara(f: number, tomas: Toma[]) {
  let { x, y, z } = tomas[0];
  for (let i = 1; i < tomas.length; i++) {
    const k = tomas[i];
    const p = interpolate(f, [k.en - 10, k.en + 34], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.65, 0, 0.35, 1),
    });
    x += (k.x - x) * p;
    y += (k.y - y) * p;
    z += (k.z - z) * p;
  }
  return { x, y, z };
}

// ── el vídeo ────────────────────────────────────────────────────────────────────────────────────────────────────────
export default function Video() {
  const { f, cue } = useVoz();
  const tr = useTrazos();
  const by = Object.fromEntries(tr.map((t) => [t.id, t]));
  const fin = (id: string) => by[id].s + by[id].d;

  const tomas: Toma[] = [
    { en: 0, x: 540, y: 300, z: 1.32 },
    { en: cue("casi") - 8, x: 540, y: 340, z: 1.18 },
    { en: cue("quinientos") - 6, x: 540, y: 740, z: 1.0 },
    { en: cue("nueve") - 4, x: 560, y: 960, z: 1.0 },
    { en: cue("inflacion") - 6, x: 560, y: 1200, z: 0.96 },
    { en: cue("estructuras"), x: 1660, y: 420, z: 1.0 },
    { en: cue("estabilidad") - 4, x: 1640, y: 780, z: 1.0 },
    { en: cue("herencia", 2) - 6, x: 1660, y: 1220, z: 1.02 },
    { en: cue("veintinueve") - 8, x: 1660, y: 1840, z: 1.0 },
    { en: cue("bancos") - 6, x: 1660, y: 2170, z: 1.0 },
    { en: cue("pensar") - 6, x: 1660, y: 2470, z: 0.94 },
  ];
  const c = camara(f, tomas);
  const respira = 1 + 0.012 * Math.sin(f / 70);
  const z = c.z * respira * 1.1;

  // el 45 M se apaga cuando «ya no se ve igual»
  const apaga = interpolate(f, [cue("igual") - 4, cue("igual") + 20], [1, 0.38], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // el botón late al final
  const late = f > cue("boton") ? 1 + 0.04 * Math.sin((f - cue("boton")) / 6) : 1;

  const tick = (id: string, x: number, y: number) => (
    <Linea d={`M${x} ${y} l22 26 l46 -62`} s={by[id].s - 6} dur={10} f={f} color={VERDE} grosor={12} />
  );

  return (
    <AbsoluteFill style={{ background: "#0f1815", overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          transformOrigin: "0 0",
          transform: `translate(${CENTRO.x}px, ${CENTRO.y}px) scale(${z}) translate(${-c.x}px, ${-c.y}px)`,
        }}
      >
        <Pizarra />
        <svg width={2400} height={2900} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          {/* subrayado de «Herencia» */}
          <Linea d="M250 360 C 420 376, 680 340, 840 356" s={fin("herencia") - 2} dur={14} f={f} color={ORO} grosor={10} />
          {/* flecha 9% → 45 M */}
          <Linea d="M560 990 C 600 975, 640 975, 690 990 M665 968 L692 990 L664 1012" s={cue("eso") - 4} dur={14} f={f} color={BLANCO} grosor={8} />
          {/* círculo al 45 M */}
          <Linea
            d="M830 905 C 960 905, 990 960, 985 1000 C 980 1060, 900 1080, 820 1078 C 720 1075, 670 1035, 675 990 C 680 935, 750 902, 850 900"
            s={cue("ano") + 4}
            dur={18}
            f={f}
            color={ORO}
            grosor={7}
          />
          {/* tick de «suena bien» */}
          {tick("suena", 745, 1195)}
          {/* tachón del 45 M */}
          <Linea d="M705 1030 L 960 950" s={cue("numero") - 2} dur={12} f={f} color={CORAL} grosor={12} />
          <Linea d="M705 955 L 960 1035" s={cue("numero") + 6} dur={12} f={f} color={CORAL} grosor={12} />
          {/* flecha de un lado de la pizarra al otro */}
          <Linea d="M1660 285 L1660 322 M1642 306 L1660 324 L1678 306" s={cue("dolares") - 10} dur={8} f={f} color={TENUE} grosor={6} />
          {/* tachón de «¿mejor inversión?» */}
          <Linea d="M1420 535 L 1905 528" s={cue("buscando", 2) - 2} dur={12} f={f} color={CORAL} grosor={9} />
          {tick("estab", 1325, 690)}
          {tick("opc", 1325, 820)}
          {tick("cont", 1325, 950)}
          {/* subrayado doble de la conclusión */}
          <Linea d="M1150 1305 C 1400 1320, 1900 1290, 2170 1302" s={fin("estructura") - 2} dur={16} f={f} color={ORO} grosor={9} />
          <Linea d="M1220 1330 C 1450 1342, 1880 1318, 2110 1328" s={fin("estructura") + 6} dur={14} f={f} color={ORO} grosor={6} />
          {/* tachón de «improvisada» */}
          <Linea d="M1460 1388 C 1560 1370, 1760 1395, 1860 1372" s={fin("improvisada") + 2} dur={10} f={f} color={BLANCO} grosor={10} />
          {/* recuadro del botón y flecha hacia abajo */}
          <g style={{ transformOrigin: "1660px 2520px", transform: `scale(${late})` }}>
            <Linea d="M1400 2440 L1920 2440 L1920 2600 L1400 2600 Z" s={fin("registro") - 4} dur={22} f={f} color={ORO} grosor={9} />
          </g>
          <Linea d="M1660 2640 L1660 2800 M1610 2750 L1660 2805 L1710 2750" s={cue("boton") - 6} dur={14} f={f} color={BLANCO} grosor={11} />
        </svg>
        {tr.map((t) =>
          t.id === "45" ? <Escrito key={t.id} t={t} f={f} extra={{ opacity: apaga }} /> : <Escrito key={t.id} t={t} f={f} />,
        )}
      </div>

      {/* luz suave desde arriba y viñeta, para dar volumen a la pizarra */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 90% 55% at 50% 42%, rgba(255,240,210,0.07) 0%, rgba(0,0,0,0) 60%), radial-gradient(ellipse 120% 90% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* título fijo arriba */}
      <AbsoluteFill
        style={{
          background: "linear-gradient(180deg, rgba(8,12,11,0.96) 0%, rgba(8,12,11,0.9) 24%, rgba(8,12,11,0) 31%)",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 296,
          left: 90,
          right: 90,
          textAlign: "center",
          fontFamily: "Figtree",
          fontWeight: 800,
          fontSize: 56,
          lineHeight: 1.18,
          color: "#fff",
          letterSpacing: -0.5,
        }}
      >
        La cuenta que casi nadie hace con una herencia de <span style={{ color: ORO }}>500 millones</span>
      </div>
    </AbsoluteFill>
  );
}
