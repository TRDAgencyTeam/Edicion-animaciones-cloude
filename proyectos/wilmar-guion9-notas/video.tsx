// Wilmar · Evento BOG enero · Guion 9 · notas adhesivas.
// Un tablero de corcho por el que se mueve la cámara. Cada experto es una nota adhesiva: aparecen al nombrarlos, se
// lían entre ellos con hilos rojos, se despegan y se juntan en un solo salón, y el tablero baja hasta el evento y el
// botón. Título del anuncio fijo arriba; subtítulo abajo, por encima de lo que tapa Instagram.
import React from "react";
import { AbsoluteFill, Easing, Img, continueRender, delayRender, interpolate, spring, staticFile } from "remotion";
import { useVoz, normal } from "@motor";

// la letra de rotulador va en medios/ (Permanent Marker, libre, OFL): se carga desde aquí, sin depender de la red
const MARKER = "Marker Local";
const MARCA = "Montserrat Local"; // la letra de Wilmar: palo seco gruesa, en mayúsculas
if (typeof document !== "undefined") {
  const espera = delayRender("letra de rotulador");
  Promise.all([
    new FontFace(MARKER, `url(${staticFile("PermanentMarker.woff2")})`).load(),
    new FontFace(MARCA, `url(${staticFile("Montserrat.woff2")})`, { weight: "100 900" }).load(),
  ]).then((ffs) => {
    ffs.forEach((ff) => document.fonts.add(ff));
    continueRender(espera);
  });
}

// el gancho: A (huecos con «?»), B (explosión de notas), C (golpe en Miami y zoom con 1-2-3-4)
const GANCHO: "A" | "B" | "C" = "C"; // elegido por Valentina (14-dic)

// los colores de Wilmar (sus anuncios): negro, amarillo oro y blanco. Las notas, en tonos de su amarillo y blanco
// para comparar fondos: si tiene nombre, todas las escenas del cuerpo usan medios/fondos/<nombre>.jpg
const FONDO_PRUEBA: string = "";

const AMARILLO = "#F6C21C";
const ROSA = "#FFFFFF";
const AZUL = "#FFE48A";
const VERDE = "#F4EBD6";
const NARANJA = "#E8AE10";
const NEGRO = "#111111";
const ORO = "linear-gradient(180deg, #FFE27A 0%, #F6C21C 45%, #C9940A 100%)";
const TINTA = "#1d1b1a";
const ROJO = "#E0362C";

// el centro del escenario en pantalla: entre el título (arriba) y el subtítulo (abajo)
const CX = 540;
const CY = 885;

const cl = (x: number) => Math.max(0, Math.min(1, x));
const suave = Easing.bezier(0.45, 0, 0.2, 1);

// ───────── iconos dibujados ─────────
const Icono: React.FC<{ tipo: string; size: number; color?: string }> = ({ tipo, size, color = TINTA }) => {
  const s = { width: size, height: size };
  const p = { fill: "none", stroke: color, strokeWidth: 6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (tipo) {
    case "banco":
      return (
        <svg viewBox="0 0 100 100" style={s}>
          <path d="M12 36 L50 14 L88 36 Z" {...p} />
          <path d="M22 44 V76 M40 44 V76 M60 44 V76 M78 44 V76 M12 86 H88" {...p} />
        </svg>
      );
    case "constructora":
      return (
        <svg viewBox="0 0 100 100" style={s}>
          <path d="M26 90 V14 M26 18 H88 M26 32 L42 18 M88 18 V40" {...p} />
          <rect x="80" y="40" width="16" height="12" {...p} />
          <path d="M50 90 V56 H74 V90 M14 90 H92" {...p} />
        </svg>
      );
    case "agente":
      return (
        <svg viewBox="0 0 100 100" style={s}>
          <path d="M14 50 L50 20 L86 50 M24 42 V86 H76 V42" {...p} />
          <circle cx="44" cy="62" r="9" {...p} />
          <path d="M52 62 H70 M64 62 V70" {...p} />
        </svg>
      );
    case "asesor":
      return (
        <svg viewBox="0 0 100 100" style={s}>
          <rect x="22" y="10" width="56" height="80" rx="8" {...p} />
          <rect x="32" y="20" width="36" height="16" {...p} />
          <path d="M34 52 h4 M50 52 h4 M66 52 h0 M34 66 h4 M50 66 h4 M34 80 h4 M50 80 h4" {...p} strokeWidth={8} />
          <path d="M62 62 L72 82 M72 62 L62 82" {...p} />
        </svg>
      );
    case "casa":
      return (
        <svg viewBox="0 0 100 100" style={s}>
          <path d="M8 56 L44 26 L80 56 M18 48 V88 H70 V48" {...p} />
          <path d="M36 88 V66 H52 V88" {...p} />
          <path d="M84 88 C84 64 82 46 78 30" {...p} />
          <path d="M78 30 C70 24 60 26 54 32 M78 30 C86 22 94 24 98 30 M78 30 C76 20 70 14 62 14 M78 30 C82 18 90 14 96 18" {...p} />
        </svg>
      );
    case "contador":
      return (
        <svg viewBox="0 0 100 100" style={s}>
          <circle cx="50" cy="32" r="16" {...p} />
          <path d="M18 92 C20 66 34 56 50 56 C66 56 80 66 82 92" {...p} />
          <path d="M38 30 h8 M54 30 h8 M46 30 h8" {...p} strokeWidth={4} />
        </svg>
      );
    case "tu":
      return (
        <svg viewBox="0 0 100 100" style={s}>
          <circle cx="50" cy="30" r="17" {...p} />
          <path d="M16 92 C18 64 34 54 50 54 C66 54 82 64 84 92" {...p} />
        </svg>
      );
    case "telefono":
      return (
        <svg viewBox="0 0 100 100" style={s}>
          <rect x="30" y="10" width="40" height="80" rx="9" {...p} />
          <path d="M44 78 h12" {...p} />
          <path d="M80 26 c8 8 8 22 0 30 M88 18 c13 13 13 33 0 46 M20 26 c-8 8 -8 22 0 30 M12 18 c-13 13 -13 33 0 46" {...p} strokeWidth={5} />
        </svg>
      );
    case "silla":
      return (
        <svg viewBox="0 0 100 100" style={s}>
          <path d="M30 12 V56 H74 M30 56 V90 M74 56 V90 M30 12 H64 V56" {...p} fill={color === TINTA ? "none" : color} />
        </svg>
      );
    default:
      return null;
  }
};

// ───────── una nota adhesiva ─────────
type NotaProps = {
  x: number;
  y: number;
  w?: number;
  h?: number;
  color: string;
  rot?: number;
  entra: number; // 0..1 (spring): se pega en el tablero
  levanta?: number; // 0..1: se despega (más sombra, más grande)
  sale?: number; // 0..1: se cae del tablero
  children?: React.ReactNode;
  cinta?: boolean;
  resalta?: number; // 0..1: brilla y se acerca
  z?: number;
};
const Nota: React.FC<NotaProps> = ({ x, y, w = 270, h = 270, color, rot = 0, entra, levanta = 0, sale = 0, children, cinta, resalta = 0, z }) => {
  if (entra <= 0.001 || sale >= 0.999) return null;
  const e = entra;
  const escala = interpolate(e, [0, 1], [1.45, 1]) * (1 + 0.08 * levanta + 0.07 * resalta);
  const giro = rot + (1 - e) * 9 + levanta * 3;
  const caida = sale * sale * 900;
  const sombra = 10 + 40 * levanta + 26 * (1 - e) + 20 * resalta;
  return (
    <div
      style={{
        position: "absolute",
        left: x - w / 2,
        top: y - h / 2 + caida,
        width: w,
        height: h,
        transform: `rotate(${giro + sale * 25}deg) scale(${escala})`,
        opacity: cl(e * 3) * (1 - sale),
        zIndex: z ?? Math.round(10 + levanta * 10 + resalta * 10),
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `linear-gradient(170deg, ${color} 0%, ${color} 72%, ${sombrear(color)} 100%)`,
          boxShadow: `0 ${sombra * 0.55}px ${sombra}px rgba(40,20,0,${0.38 + 0.12 * levanta}), 0 2px 3px rgba(0,0,0,0.25)`,
          borderRadius: 3,
          clipPath: "polygon(0 0, 100% 0, 100% 100%, 8% 100%, 0 93%)",
        }}
      />
      {/* la esquina doblada */}
      <div
        style={{
          position: "absolute",
          left: 0,
          bottom: 0,
          width: w * 0.08,
          height: h * 0.07,
          background: `linear-gradient(45deg, transparent 50%, ${sombrear(color, 0.75)} 50%)`,
        }}
      />
      {cinta ? (
        <div
          style={{
            position: "absolute",
            left: w / 2 - 55,
            top: -20,
            width: 110,
            height: 38,
            background: "rgba(255,255,255,0.55)",
            transform: "rotate(-4deg)",
            boxShadow: "0 1px 3px rgba(0,0,0,0.15)",
          }}
        />
      ) : (
        <div
          style={{
            position: "absolute",
            left: w / 2 - 15,
            top: 10,
            width: 30,
            height: 30,
            borderRadius: 15,
            background: `radial-gradient(circle at 35% 30%, #ff8a80, ${ROJO} 55%, #8e1a13)`,
            boxShadow: "2px 5px 6px rgba(0,0,0,0.4)",
            opacity: 1 - levanta,
          }}
        />
      )}
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 18 }}>
        {children}
      </div>
    </div>
  );
};

function sombrear(hex: string, k = 0.86) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * k), g = Math.round(((n >> 8) & 255) * k), b = Math.round((n & 255) * k);
  return `rgb(${r},${g},${b})`;
}

const Rotulo: React.FC<{ t: string; size?: number; color?: string }> = ({ t, size = 44, color = TINTA }) => (
  <div style={{ fontFamily: MARKER, fontSize: size, lineHeight: 1.0, color, textAlign: "center" }}>{t}</div>
);

// ───────── un check verde dibujado ─────────
const Check: React.FC<{ p: number; size?: number; x: number; y: number }> = ({ p, size = 110, x, y }) => {
  if (p <= 0) return null;
  const largo = 140;
  return (
    <svg viewBox="0 0 100 100" style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, zIndex: 60, overflow: "visible" }}>
      <path d="M14 54 L40 78 L88 20" fill="none" stroke="#17a34a" strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={largo} strokeDashoffset={largo * (1 - p)} />
    </svg>
  );
};

// ───────── el título del anuncio, fijo arriba ─────────
const Titulo: React.FC<{ o: number }> = ({ o }) => (
  // estilo simple pedido por Valentina: cajas blancas por línea, letra negra en altas
  <div style={{ position: "absolute", left: 40, right: 40, top: 290 - 30 * (1 - o), opacity: o, zIndex: 100, display: "flex", flexDirection: "column", alignItems: "center", filter: "drop-shadow(0 6px 14px rgba(0,0,0,0.28))" }}>
    {["Para comprar propiedad en", "Miami necesitas 4 expertos.", "Los reunimos en Bogotá"].map((l, i) => (
      <div
        key={i}
        style={{
          background: "#FFFFFF",
          color: NEGRO,
          padding: "4px 16px 6px",
          fontFamily: MARCA,
          fontWeight: 800,
          fontSize: 54,
          lineHeight: 1.08,
          textTransform: "uppercase",
          letterSpacing: -0.5,
          whiteSpace: "nowrap",
          textAlign: "center",
        }}
      >
        {l}
      </div>
    ))}
  </div>
);

// ───────── los fondos: uno por escena ─────────
// Van detrás del tablero, a pantalla completa, y se mueven un poco con la cámara (paralaje) para que se note el viaje.
// Cada escena nueva entra abriéndose en círculo desde el centro.
const Ciudad: React.FC<{ f: number }> = ({ f }) => {
  const edificios = Array.from({ length: 16 }, (_, i) => {
    const w = 70 + ((i * 37) % 60), h = 380 + ((i * 113) % 520), x = i * 84 - 40;
    return { x, w, h };
  });
  return (
    <svg viewBox="0 0 1400 2400" preserveAspectRatio="xMidYMid slice" style={{ width: "100%", height: "100%" }}>
      <defs>
        <linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#06080f" />
          <stop offset="0.55" stopColor="#141a2a" />
          <stop offset="0.8" stopColor="#5a3d12" />
          <stop offset="1" stopColor="#0a0806" />
        </linearGradient>
      </defs>
      <rect width="1400" height="2400" fill="url(#cielo)" />
      {edificios.map((e, i) => (
        <g key={i}>
          <rect x={e.x} y={2050 - e.h} width={e.w} height={e.h + 400} fill="#07070a" />
          {Array.from({ length: Math.floor(e.h / 34) }, (_, r) =>
            Array.from({ length: Math.floor(e.w / 22) }, (_, c) => {
              const on = ((i * 7 + r * 13 + c * 5) % 9) < 4;
              const parpadea = ((i + r + c) % 23 === 0) ? 0.5 + 0.5 * Math.sin(f / 9 + r) : 1;
              return on ? <rect key={`${r}-${c}`} x={e.x + 6 + c * 22} y={2050 - e.h + 12 + r * 34} width={11} height={16} fill="#F6C21C" opacity={0.75 * parpadea} /> : null;
            }),
          )}
        </g>
      ))}
    </svg>
  );
};
const Atardecer: React.FC<{ f: number }> = ({ f }) => (
  <svg viewBox="0 0 1400 2400" preserveAspectRatio="xMidYMid slice" style={{ width: "100%", height: "100%" }}>
    <defs>
      <linearGradient id="tarde" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#120c04" />
        <stop offset="0.45" stopColor="#6b4306" />
        <stop offset="0.72" stopColor="#E8AE10" />
        <stop offset="0.8" stopColor="#FFE27A" />
        <stop offset="0.81" stopColor="#0b0b0b" />
        <stop offset="1" stopColor="#0b0b0b" />
      </linearGradient>
    </defs>
    <rect width="1400" height="2400" fill="url(#tarde)" />
    <circle cx="700" cy={1900 + 6 * Math.sin(f / 40)} r="230" fill="#FFF1B8" opacity="0.85" />
    {[[180, 1940, 1], [1220, 1950, -1], [420, 1960, 1]].map(([x, y, d], i) => (
      <g key={i} transform={`translate(${x} ${y}) scale(${d} 1) rotate(${2 * Math.sin(f / 30 + i)})`} fill="#0b0b0b">
        <path d="M0 0 C 10 -200 30 -380 60 -520 L 76 -516 C 50 -380 30 -200 22 0 Z" />
        <path d="M66 -520 C 0 -560 -90 -540 -150 -480 C -70 -520 0 -510 66 -505 Z M66 -520 C 140 -580 230 -560 280 -500 C 200 -530 130 -520 66 -505 Z M66 -520 C 40 -600 -20 -650 -90 -660 C -20 -620 30 -580 60 -515 Z M66 -520 C 110 -610 180 -640 240 -630 C 170 -600 110 -570 70 -515 Z" />
      </g>
    ))}
  </svg>
);
const Rayos: React.FC<{ f: number }> = ({ f }) => (
  <div style={{ position: "absolute", inset: -600, background: `repeating-conic-gradient(from ${f * 0.35}deg at 50% 50%, #111 0deg 9deg, #1d1606 9deg 18deg)` }}>
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 50%, rgba(246,194,28,0.35) 0%, transparent 40%)" }} />
  </div>
);

// ───────── el subtítulo de este vídeo ─────────
// Pedido por Valentina: sin contorno, letra regular, lo importante en negrita, y la palabra que se está diciendo en
// amarillo. El bloque entero se ve; la palabra que suena se pinta de amarillo y las ya dichas vuelven a blanco.
// Para que se lea sobre cualquier fondo (también el cuaderno blanco), va sobre una caja oscura translúcida.
const NEGRITAS = new Set(
  "miami bancos banco constructoras constructora agentes inmobiliarios asesores tributarios colombia semanas llamadas reuniones contador sistema mismo salon todos dudas evento veintinueve treinta enero hotel fontana bogota americanos orlando florida completa gratis cupos limitados boton registrate"
    .split(" "),
);
const MOSTRAR: Record<string, string> = { veintinueve: "29", treinta: "30" };
const SubtituloPropio: React.FC = () => {
  const { f, fps, palabras, bloques } = useVoz();
  const b = bloques.find((x) => f >= x.desde && f < x.hasta);
  if (!b) return null;
  const entra = cl((f - b.desde) / (0.1 * fps));
  const ultimo = b.i === bloques.length - 1;
  const sale = ultimo ? 0 : cl((f - (b.hasta - 4)) / 4);
  // la palabra que suena: la última que ya empezó, mientras no haya terminado (más un respiro)
  let activa = -1;
  for (const i of b.palabras) if (f >= palabras[i].f) activa = i;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1252, display: "flex", justifyContent: "center", zIndex: 200, opacity: entra * (1 - sale), transform: `translateY(${(1 - entra) * 10}px)` }}>
      <div
        style={{
          maxWidth: 880,
          padding: "12px 26px 14px",
          background: "rgba(10,10,10,0.62)",
          borderRadius: 22,
          textAlign: "center",
          fontFamily: MARCA,
          fontSize: 58,
          lineHeight: 1.22,
          color: "#FFFFFF",
          boxShadow: "0 8px 24px rgba(0,0,0,0.25)",
        }}
      >
        {b.palabras.map((i, n) => {
          const w = palabras[i];
          const k = normal(w.texto);
          const txt = MOSTRAR[k] ? w.texto.replace(/[A-Za-zÁÉÍÓÚáéíóúñÑ]+/, MOSTRAR[k]) : w.texto;
          const suena = i === activa;
          return (
            <span key={i} style={{ fontWeight: NEGRITAS.has(k) ? 800 : 400, color: suena ? AMARILLO : "#FFFFFF" }}>
              {txt}
              {n < b.palabras.length - 1 ? " " : ""}
            </span>
          );
        })}
      </div>
    </div>
  );
};

// ───────── la cámara ─────────
type Cam = { x: number; y: number; s: number };
type Clave = [number, Cam, number?, ((t: number) => number)?];
function camara(f: number, claves: Clave[]): Cam {
  let c = claves[0][1];
  for (let i = 1; i < claves.length; i++) {
    const [ini, dest, dura = 42, curva = suave] = claves[i];
    if (f <= ini) break;
    const p = curva(cl((f - ini) / dura));
    c = { x: c.x + (dest.x - c.x) * p, y: c.y + (dest.y - c.y) * p, s: c.s + (dest.s - c.s) * p };
  }
  return c;
}

export default function Video() {
  const { f, fps, cue, frames } = useVoz();
  const sp = (desde: number, damping = 13, mass = 0.7) => spring({ frame: f - desde, fps, config: { damping, mass, stiffness: 170 } });
  const rampa = (desde: number, dura: number) => cl((f - desde) / dura);
  const seg = (s: number) => Math.round(s * fps);

  // momentos (en fotogramas), todos en la palabra que los pide
  const T = {
    bancos: cue("bancos"),
    constructoras: cue("constructoras"),
    agentes: cue("agentes"),
    asesores: cue("asesores"),
    colombia: cue("Colombia"),
    semanas: cue("semanas"),
    llamadas: cue("llamadas"),
    reuniones: cue("reuniones"),
    elBanco: cue("banco"),
    unaCosa: cue("cosa"),
    laConstructora: cue("constructora"),
    otra: cue("otra"),
    contador: cue("contador"),
    sistema: cue("sistema"),
    ahora: cue("Ahora"),
    tenerlos: cue("tenerlos"),
    salon: cue("salon"),
    uno1: cue("uno", 1),
    uno2: cue("uno", 2),
    cada: cue("cada"),
    uno3: cue("uno", 3),
    resuelvan: cue("resuelvan"),
    dudas: cue("dudas"),
    evento: cue("evento"),
    fecha: cue("veintinueve"),
    hotel: cue("Hotel"),
    bogota: cue("Bogota"),
    bancosAm: cue("bancos", 2),
    constructoras2: cue("constructoras", 2),
    asesores2: cue("asesores", 2),
    agentes2: cue("agentes", 2),
    miami3: cue("Miami", 3),
    orlando: cue("Orlando"),
    paraTi: cue("ti"),
    florida: cue("Florida"),
    completa: cue("informacion"),
    gratis: cue("gratis"),
    cupos: cue("cupos"),
    limitados: cue("limitados"),
    toca: cue("Toca"),
    boton: cue("boton"),
  };

  // ── la cámara: dónde mira y cuánto se acerca ──
  const miami = cue("Miami");
  const vas = cue("vas");
  const hablar = cue("hablar");
  const inicio: Clave[] =
    GANCHO === "A"
      ? [[0, { x: 0, y: 60, s: 1.3 }], [6, { x: 0, y: 0, s: 1.02 }, miami - 6]]
      : GANCHO === "B"
        ? [[0, { x: 0, y: 0, s: 1.12 }], [12, { x: 0, y: 0, s: 1.02 }, 40]]
        : [
            [0, { x: 0, y: 10, s: 2.6 }],
            // mientras dice «para comprar una propiedad», la cámara se sigue acercando despacio: nada quieto
            [1, { x: 0, y: 4, s: 2.9 }, miami - 12, Easing.bezier(0.3, 0, 0.7, 1)],
            // en «Miami» sale hacia atrás: arranca rápida y se posa suave, sin frenazo
            [miami - 10, { x: 0, y: 0, s: 1.02 }, 44, Easing.bezier(0.55, 0, 0.1, 1)],
          ];
  const camEn = (g: number) => camara(g, [
    ...inicio,
    [T.colombia - 6, { x: 0, y: 250, s: 0.66 }, 48],
    [T.elBanco - 6, { x: -80, y: 50, s: 0.98 }, 36],
    [T.laConstructora - 8, { x: 80, y: 50, s: 0.98 }, 36],
    [T.contador - 10, { x: 0, y: 110, s: 0.8 }, 40],
    [T.ahora - 4, { x: 0, y: 30, s: 0.92 }, 50],
    [T.salon + 10, { x: 0, y: 40, s: 1.08 }, T.evento - T.salon - 30, Easing.bezier(0.4, 0, 0.6, 1)],
    [T.evento - 14, { x: 0, y: 1190, s: 0.92 }, 50],
    [T.bancosAm - 10, { x: 0, y: 1400, s: 0.8 }, 40],
    [T.paraTi - 18, { x: 0, y: 2400, s: 0.95 }, 52],
    [T.gratis - 14, { x: 0, y: 3250, s: 0.95 }, 50],
  ]);
  const cam = camEn(f);
  // estela de movimiento: cuanto más rápido va la cámara, más se emborrona (como una cámara de verdad)
  const antes = camEn(f - 1);
  const velocidad = Math.hypot((cam.x - antes.x) * cam.s, (cam.y - antes.y) * cam.s) + Math.abs(cam.s - antes.s) * 900;
  const estela = Math.min(3.5, Math.max(0, velocidad * 0.035 - 0.3));
  // sacudidas: un golpe hace temblar el tablero
  const golpes: [number, number][] = [
    ...(GANCHO === "B" ? [[10, 22]] : GANCHO === "C" ? [[0, 16]] : []) as [number, number][],
    // cada experto que se pega da un golpecito al tablero
    ...[T.bancos, T.constructoras, T.agentes, T.asesores].map((g) => [g + 2, 7] as [number, number]),
  ];
  let sx = 0, sy = 0;
  for (const [g, fuerza] of golpes) {
    const d = f - g;
    if (d < 0 || d > 22) continue;
    const a = fuerza * Math.exp(-d / 5);
    sx += a * Math.sin(d * 2.1);
    sy += a * Math.cos(d * 2.7);
  }
  // un respiro de la cámara, para que nada esté quieto
  const respira = 1 + 0.012 * Math.sin(f / 50);
  const mundo = `translate(${CX + sx}px, ${CY + sy}px) scale(${cam.s * respira}) translate(${-cam.x}px, ${-cam.y}px)`;

  // ── escena 1: los cuatro expertos alrededor de la casa en Miami ──
  const expertos = [
    { k: "banco", t: "Banco", c: AMARILLO, x: -262, y: -195, r: -4, en: T.bancos },
    { k: "constructora", t: "Constructora", c: ROSA, x: 262, y: -195, r: 3, en: T.constructoras },
    { k: "agente", t: "Agente", c: AZUL, x: -262, y: 205, r: 2.5, en: T.agentes },
    { k: "asesor", t: "Asesor\ntributario", c: VERDE, x: 262, y: 205, r: -3, en: T.asesores },
  ];
  // en el salón (escena 3), en fila dentro de la tarjeta
  const enSalon = [-306, -102, 102, 306];

  // los hilos rojos del lío (escena 2) y cuándo se van
  const lio = rampa(T.otra - 6, 70) * (1 - rampa(T.ahora, 18));
  const despega = (i: number) => rampa(T.tenerlos + i * 8, 26);
  const vuela = (i: number) => suave(rampa(T.tenerlos + 10 + i * 9, T.salon - T.tenerlos + 4));

  const notasExpertos = expertos.map((e, i) => {
    const entra = f < e.en ? 0 : sp(e.en);
    const v = vuela(i);
    const x = interpolate(v, [0, 1], [e.x, enSalon[i]]);
    const y = interpolate(v, [0, 1], [e.y, 60]) - 60 * Math.sin(v * Math.PI);
    const w = interpolate(v, [0, 1], [250, 190]);
    const lev = despega(i) * (1 - rampa(T.salon + i * 5, 14));
    // en la escena 2 se resaltan: el banco, la constructora
    const resalta =
      i === 0 ? rampa(T.elBanco, 10) * (1 - rampa(T.laConstructora - 6, 10)) : i === 1 ? rampa(T.laConstructora, 10) * (1 - rampa(T.contador - 6, 10)) : 0;
    // temblor de lío
    const tiembla = lio * 1.8 * Math.sin(f / 3 + i * 2);
    return (
      <Nota key={e.k} x={x} y={y} w={w} h={w} color={e.c} rot={interpolate(v, [0, 1], [e.r, (i % 2 ? 2 : -2)]) + tiembla} entra={entra} levanta={lev} resalta={resalta} sale={rampa(T.evento - 16 + i * 2, 20)}>
        <Icono tipo={e.k} size={w * 0.42} />
        <div style={{ height: w * 0.04 }} />
        <Rotulo t={e.t} size={(e.t.length > 9 ? 33 : 40) * (w / 250)} />
      </Nota>
    );
  });

  // la casa de Miami, el centro de todo; se va cuando se juntan
  const casa = (
    <Nota x={0} y={5} w={300} h={260} color="#FFFFFF" rot={-1} entra={GANCHO === "C" ? sp(-5, 14, 0.8) : sp(-30)} cinta sale={rampa(T.tenerlos, 30)} z={5}>
      <Icono tipo="casa" size={130} color={NEGRO} />
      <Rotulo t="Tu propiedad en Miami" size={30} color={NEGRO} />
    </Nota>
  );

  // huecos vacíos al principio: «vas a necesitar cuatro» (la promesa del primer fotograma)
  const huecoEntra = (i: number) =>
    GANCHO === "A" ? 1 : GANCHO === "B" ? (f < 26 + i * 7 ? 0 : sp(26 + i * 7, 10)) : f < vas + i * 6 ? 0 : sp(vas + i * 6, 10);
  const huecos = expertos.map((e, i) => {
    const op = 1 - (f < e.en ? 0 : rampa(e.en, 6));
    const en = huecoEntra(i);
    if (op <= 0 || en <= 0.001) return null;
    const salto = f < hablar + i * 4 ? 0 : Math.sin(cl((f - hablar - i * 4) / 12) * Math.PI);
    return (
      <div
        key={i}
        style={{
          position: "absolute",
          left: e.x - 125,
          top: e.y - 125,
          width: 250,
          height: 250,
          border: `6px dashed ${GANCHO === "C" ? AMARILLO : "rgba(255,250,235,0.85)"}`,
          borderRadius: 10,
          transform: `rotate(${e.r + salto * 8}deg) scale(${interpolate(en, [0, 1], [0.3, 1]) * (1 + 0.03 * Math.sin(f / 9 + i) + 0.14 * salto)})`,
          opacity: op * cl(en * 2),
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: MARKER,
          fontSize: 130,
          color: GANCHO === "C" ? AMARILLO : "rgba(255,250,235,0.9)",
          fontWeight: 900,
          textShadow: GANCHO === "C" ? "0 6px 12px rgba(0,0,0,0.35)" : undefined,
        }}
      >
        {GANCHO === "C" ? i + 1 : "?"}
      </div>
    );
  });

  // ── gancho B: el lío de papeles que salta por los aires ──
  const papeles = ["Banco", "Notaría", "Crédito", "Impuestos", "Visa", "Abogado", "Llamar", "Papeles", "Constructora", "Agente", "Contador", "¿Tasa?", "Escrituras", "¿Cuándo?", "Reunión", "Firma", "Avalúo", "¿Quién?", "Seguro", "Cierre", "Divisas", "Trámite", "Correo", "Cuota"];
  const colores = [AMARILLO, ROSA, AZUL, VERDE, NARANJA, "#FFFFFF"];
  const explota = GANCHO === "B" ? Math.max(0, (f - 10) / 26) : 0;
  const lioB =
    GANCHO === "B" && explota < 1.4
      ? papeles.map((t, i) => {
          // posiciones repartidas por todo lo que se ve, sin orden
          const col = i % 4, fila = Math.floor(i / 4);
          const x0 = -430 + col * 287 + ((i * 53) % 70) - 35;
          const y0 = -560 + fila * 210 + ((i * 37) % 60) - 30;
          const ang = Math.atan2(y0 + 1, x0 + 0.5);
          const p = Math.pow(Math.min(1.4, explota), 1.6);
          const d = p * (1300 + ((i * 97) % 500));
          const tiembla = f < 10 ? Math.sin(f * 1.7 + i) * 3 : 0;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: x0 + Math.cos(ang) * d - 120,
                top: y0 + Math.sin(ang) * d - 95,
                width: 240,
                height: 190,
                background: colores[i % colores.length],
                boxShadow: "0 10px 22px rgba(40,20,0,0.45)",
                transform: `rotate(${((i * 29) % 30) - 15 + tiembla + p * (i % 2 ? 300 : -300)}deg)`,
                zIndex: 90 + (i % 7),
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: MARKER,
                fontSize: 40,
                color: TINTA,
              }}
            >
              {t}
            </div>
          );
        })
      : null;

  // ── escena 1b: desde Colombia, semanas de llamadas y reuniones ──
  const fuera1b = rampa(T.elBanco - 4, 22);
  const colombia = (
    <Nota x={0} y={560} w={320} h={220} color="#FFFFFF" rot={2} entra={f < T.colombia ? 0 : sp(T.colombia)} sale={fuera1b} cinta>
      <div style={{ width: 200, height: 112, display: "flex", flexDirection: "column", boxShadow: "0 2px 4px rgba(0,0,0,0.2)" }}>
        <div style={{ flex: 2, background: "#FCD116" }} />
        <div style={{ flex: 1, background: "#003893" }} />
        <div style={{ flex: 1, background: "#CE1126" }} />
      </div>
      <div style={{ height: 8 }} />
      <Rotulo t="Desde Colombia" size={34} />
    </Nota>
  );
  // el avión punteado de Colombia a Miami
  const ruta = f < T.colombia ? 0 : rampa(T.colombia + 6, 30) * (1 - fuera1b);
  const calendarioDias = 15;
  const tachados = Math.floor(interpolate(f, [T.semanas, T.reuniones + 30], [0, calendarioDias], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const calendario = (
    <Nota x={-400} y={560} w={300} h={300} color={NARANJA} rot={-5} entra={f < T.semanas ? 0 : sp(T.semanas)} sale={fuera1b}>
      <Rotulo t="Semanas" size={38} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 40px)", gap: 6, marginTop: 10 }}>
        {Array.from({ length: calendarioDias }, (_, i) => (
          <div key={i} style={{ width: 40, height: 34, border: `3px solid ${TINTA}`, borderRadius: 4, position: "relative" }}>
            {i < tachados && <div style={{ position: "absolute", inset: -2, fontFamily: MARKER, color: ROJO, fontSize: 34, lineHeight: "32px", textAlign: "center" }}>×</div>}
          </div>
        ))}
      </div>
    </Nota>
  );
  const ring = f >= T.llamadas ? Math.sin((f - T.llamadas) / 1.6) * 7 * (1 - fuera1b) : 0;
  const telefono = (
    <Nota x={400} y={560} w={280} h={280} color={AZUL} rot={4 + ring} entra={f < T.llamadas ? 0 : sp(T.llamadas)} sale={fuera1b}>
      <Icono tipo="telefono" size={140} />
      <Rotulo t="Llamadas" size={38} />
    </Nota>
  );
  const reuniones = [
    { x: -170, y: 770, r: -12, c: ROSA },
    { x: 60, y: 800, r: 9, c: AMARILLO },
    { x: 290, y: 760, r: -6, c: VERDE },
  ].map((r, i) => (
    <Nota key={i} x={r.x} y={r.y} w={200} h={150} color={r.c} rot={r.r} entra={f < T.reuniones + i * 6 ? 0 : sp(T.reuniones + i * 6)} sale={fuera1b}>
      <Rotulo t={`Reunión ${i + 1}`} size={34} />
    </Nota>
  ));

  // ── escena 2: cada uno dice una cosa ──
  const bocadillo = (x: number, y: number, txt: string, desde: number, hasta: number, color = "#fff", rot = -4) => {
    const e = f < desde ? 0 : sp(desde, 11);
    const s = rampa(hasta, 10);
    if (e <= 0.01 || s >= 1) return null;
    return (
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${e * (1 - s)})`,
          background: color,
          border: `5px solid ${TINTA}`,
          borderRadius: 30,
          padding: "12px 26px",
          fontFamily: MARKER,
          fontSize: 44,
          color: TINTA,
          whiteSpace: "nowrap",
          zIndex: 70,
          boxShadow: "0 8px 18px rgba(0,0,0,0.3)",
        }}
      >
        {txt}
      </div>
    );
  };
  const fuera2 = rampa(T.ahora, 24);
  const contador = (
    <Nota x={0} y={420} w={280} h={280} color="#E7E2D8" rot={-3} entra={f < T.contador ? 0 : sp(T.contador)} sale={fuera2}>
      <Icono tipo="contador" size={120} />
      <Rotulo t="Tu contador" size={38} />
    </Nota>
  );
  const interroga = f < T.sistema ? 0 : sp(T.sistema, 9);
  const signo = interroga > 0.01 && fuera2 < 1 && (
    <div
      style={{
        position: "absolute",
        left: 140,
        top: 250,
        fontFamily: MARKER,
        fontSize: 190,
        color: ROJO,
        transform: `scale(${interroga * (1 - fuera2)}) rotate(${12 + 6 * Math.sin(f / 6)}deg)`,
        zIndex: 80,
        textShadow: "0 6px 12px rgba(0,0,0,0.35)",
      }}
    >
      ?
    </div>
  );
  // hilos rojos entre todos: el lío
  const puntos: [number, number][] = [[-262, -195], [262, -195], [-262, 205], [262, 205], [0, 420], [0, 5]];
  const pares: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 0], [0, 4], [1, 4], [2, 1], [3, 5], [4, 5], [0, 3]];
  const hilos = lio > 0 && (
    <svg style={{ position: "absolute", left: -600, top: -600, width: 1200, height: 1400, overflow: "visible", zIndex: 40 }} viewBox="-600 -600 1200 1400">
      {pares.map(([a, b], i) => {
        const p = cl(lio * pares.length - i);
        const [x1, y1] = puntos[a], [x2, y2] = puntos[b];
        const mx = (x1 + x2) / 2 + Math.sin(i * 7) * 60, my = (y1 + y2) / 2 + 70;
        const largo = 1500;
        return (
          <path key={i} d={`M${x1} ${y1 - 110} Q ${mx} ${my} ${x2} ${y2 - 110}`} fill="none" stroke={ROJO} strokeWidth={6} strokeDasharray={largo} strokeDashoffset={largo * (1 - p)} opacity={0.9} style={{ filter: "drop-shadow(0 4px 3px rgba(0,0,0,0.35))" }} />
        );
      })}
    </svg>
  );

  // ── escena 3: todos en el mismo salón ──
  const salonE = f < T.tenerlos ? 0 : sp(T.tenerlos + 6, 15);
  const salon = salonE > 0.01 && (
    <div
      style={{
        position: "absolute",
        left: -450,
        top: -250,
        width: 900,
        height: 560,
        background: "#FFFDF6",
        borderRadius: 6,
        boxShadow: "0 22px 40px rgba(40,20,0,0.4)",
        transform: `rotate(-1.2deg) scale(${interpolate(salonE, [0, 1], [0.85, 1])})`,
        opacity: cl(salonE * 2) * (1 - rampa(T.evento - 16, 20)),
        zIndex: 4,
        backgroundImage: "repeating-linear-gradient(transparent 0 58px, rgba(60,120,200,0.18) 58px 61px)",
      }}
    >
      <div style={{ position: "absolute", left: 0, right: 0, top: 28, textAlign: "center", fontFamily: MARKER, fontSize: 64, color: TINTA }}>
        Un solo salón
      </div>
      <svg viewBox="0 0 900 560" style={{ position: "absolute", inset: 0 }}>
        <path d="M60 470 Q 450 440 840 470" stroke={TINTA} strokeWidth={6} fill="none" strokeLinecap="round" />
      </svg>
    </div>
  );
  const checks = f > T.evento - 10 ? null : [T.uno1, T.uno2, T.cada, T.uno3].map((t, i) => <Check key={i} p={f < t ? 0 : suave(rampa(t, 12))} x={enSalon[i] + 60} y={150} size={110} />);
  // las dudas que se resuelven: interrogaciones que salen y estallan en «dudas»
  const dudas = [-360, -150, 60, 250, 380].map((x, i) => {
    const sale = f < T.resuelvan ? 0 : sp(T.resuelvan + i * 3, 10);
    const pop = rampa(T.dudas + i * 2, 9);
    if (sale <= 0.01 || pop >= 1) return null;
    return (
      <div key={i} style={{ position: "absolute", left: x - 30, top: -150 - (i % 2) * 40, fontFamily: MARKER, fontSize: 90, color: ROJO, transform: `scale(${sale * (1 + pop * 0.8)}) rotate(${i * 9 - 18}deg)`, opacity: 1 - pop, zIndex: 50 }}>
        ?
      </div>
    );
  });

  // ── escena 3b: el evento ──
  const ev = f < T.evento ? 0 : sp(T.evento, 13);
  const escribe = (desde: number, dura = 16) => suave(rampa(desde, dura));
  const evento = (
    <Nota x={0} y={1180} w={860} h={560} color={AMARILLO} rot={-1.5} entra={ev} cinta z={6} sale={rampa(T.paraTi - 20, 24)}>
      <div style={{ fontFamily: MARCA, fontWeight: 900, fontSize: 34, letterSpacing: 2, color: AMARILLO, background: NEGRO, padding: "8px 22px", borderRadius: 30, marginBottom: 18 }}>EVENTO INMOBILIARIO</div>
      <div style={{ fontFamily: MARCA, fontWeight: 900, fontSize: 80, color: NEGRO, lineHeight: 1, textTransform: "uppercase", whiteSpace: "nowrap", clipPath: `inset(0 ${100 - 100 * escribe(T.fecha, 30)}% 0 0)` }}>29 y 30 de enero</div>
      <div style={{ height: 22 }} />
      <div style={{ fontFamily: MARCA, fontWeight: 800, fontSize: 64, color: NEGRO, lineHeight: 1, clipPath: `inset(0 ${100 - 100 * escribe(T.hotel, 22)}% 0 0)` }}>Hotel La Fontana</div>
      <div style={{ height: 18 }} />
      <div style={{ fontFamily: MARCA, fontWeight: 800, fontSize: 64, color: NEGRO, lineHeight: 1, clipPath: `inset(0 ${100 - 100 * escribe(T.bogota, 14)}% 0 0)` }}>Bogotá</div>
    </Nota>
  );
  // ── el hotel de verdad: una polaroid con la foto que mandó Valentina, sobre la nota del evento ──
  const fotosHotel = [
    { img: "hotel/hotel-1.jpg", en: T.hotel, rot: -3, dx: 0 }, // la foto que mandó Valentina
  ];
  const vuelanFotos = cue("con", 1, T.bogota);
  const polaroids = fotosHotel.map((p, i) => {
    const e = f < p.en ? 0 : sp(p.en, 14);
    const fuera = suave(rampa(vuelanFotos + i * 3, 18));
    if (e <= 0.001 || fuera >= 1) return null;
    const zoom = 1.05 + 0.12 * cl((f - p.en) / (1.8 * fps)); // un acercamiento lento hacia la entrada del hotel
    return (
      <div
        key={i}
        style={{
          position: "absolute",
          left: -410 + p.dx,
          top: 1180 - 330 - fuera * 200,
          width: 820,
          height: 660,
          background: "#FFFDF6",
          padding: "22px 22px 90px",
          boxSizing: "border-box",
          boxShadow: "0 26px 50px rgba(0,0,0,0.55)",
          transform: `rotate(${p.rot + (1 - e) * 8 + fuera * (i % 2 ? 25 : -25)}deg) scale(${interpolate(e, [0, 1], [1.35, 1])}) translateX(${fuera * (i % 2 ? 900 : -900)}px)`,
          opacity: cl(e * 3),
          zIndex: 70 + i,
        }}
      >
        <div style={{ width: "100%", height: "100%", overflow: "hidden", background: "#222" }}>
          <Img src={staticFile(p.img)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom})`, transformOrigin: "75% 70%" }} />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 18, textAlign: "center", fontFamily: MARKER, fontSize: 44, color: TINTA }}>
          Hotel La Fontana · Bogotá
        </div>
        <div style={{ position: "absolute", left: 360, top: -18, width: 110, height: 40, background: "rgba(255,255,255,0.6)", transform: "rotate(-3deg)", boxShadow: "0 1px 3px rgba(0,0,0,0.15)" }} />
      </div>
    );
  });

  const quienes = [
    { k: "banco", t: "Bancos\namericanos", c: AMARILLO, en: T.bancosAm },
    { k: "constructora", t: "Constructoras", c: ROSA, en: T.constructoras2 },
    { k: "asesor", t: "Asesores\ntributarios", c: VERDE, en: T.asesores2 },
    { k: "agente", t: "Agentes", c: AZUL, en: T.agentes2 },
  ].map((q, i) => {
    const x = -345 + i * 230;
    return (
      <Nota key={i} x={x} y={1640} w={215} h={215} color={q.c === AMARILLO ? "#FFFFFF" : q.c} rot={[-3, 2, -2, 3][i]} entra={f < q.en ? 0 : sp(q.en)} sale={rampa(T.paraTi - 20 + i * 2, 24)}>
        <Icono tipo={q.k} size={80} />
        <div style={{ whiteSpace: "pre-line" }}>
          <Rotulo t={q.t} size={q.t.length > 9 ? 25 : 30} />
        </div>
      </Nota>
    );
  });
  const ciudades = [
    { t: "Miami", en: T.miami3, x: -150 },
    { t: "Orlando", en: T.orlando, x: 150 },
  ].map((c, i) => {
    const e = (f < c.en ? 0 : sp(c.en, 11)) * (1 - rampa(T.paraTi - 20, 14));
    if (e <= 0.01) return null;
    return (
      <div key={i} style={{ position: "absolute", left: c.x * 1.4, top: 1372, transform: `translate(-50%, 0) scale(${e}) rotate(${i ? 3 : -3}deg)`, background: TINTA, color: "#fff", fontFamily: MARKER, fontSize: 46, padding: "10px 28px", borderRadius: 40, zIndex: 30, boxShadow: "0 8px 16px rgba(0,0,0,0.35)" }}>
        <span style={{ display: "inline-block", width: 22, height: 22, borderRadius: 11, background: AMARILLO, marginRight: 12, verticalAlign: "middle" }} />{c.t}
      </div>
    );
  });

  // ── escena 4: es para ti ──
  const tu = (
    <Nota x={-220} y={2300} w={300} h={300} color={ROSA} rot={-4} entra={f < T.paraTi ? 0 : sp(T.paraTi)} sale={rampa(T.gratis - 16, 24)}>
      <Icono tipo="tu" size={130} />
      <Rotulo t="Tú" size={60} />
    </Nota>
  );
  const florida = (
    <Nota x={220} y={2300} w={300} h={300} color={VERDE} rot={4} entra={f < T.florida ? 0 : sp(T.florida)} sale={rampa(T.gratis - 14, 24)}>
      <svg viewBox="0 0 100 100" style={{ width: 130, height: 130 }}>
        {/* la península de Florida, a mano */}
        <path d="M10 20 L62 20 L66 30 C72 44 80 58 84 74 C86 84 80 92 74 86 C66 76 60 62 54 50 C50 40 44 34 34 32 L10 32 Z" fill={AMARILLO} stroke={TINTA} strokeWidth={4} strokeLinejoin="round" />
      </svg>
      <Rotulo t="Invertir en Florida" size={34} />
    </Nota>
  );
  const flecha1 = f < T.florida ? 0 : suave(rampa(T.florida + 4, 16));
  const info = (
    <Nota x={0} y={2620} w={620} h={190} color="#FFFFFF" rot={-1} entra={f < T.completa ? 0 : sp(T.completa)} cinta sale={rampa(T.gratis - 12, 24)}>
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <svg viewBox="0 0 100 100" style={{ width: 80, height: 80 }}>
          <path d="M14 54 L40 78 L88 20" fill="none" stroke="#17a34a" strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <Rotulo t="Con la información completa" size={44} />
      </div>
    </Nota>
  );

  // ── escena 4b: gratis, cupos limitados, regístrate ──
  const gratisE = f < T.gratis ? 0 : sp(T.gratis, 9, 0.6);
  const gratis = gratisE > 0.01 && (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 2985,
        transform: `translate(-50%, -50%) rotate(-8deg) scale(${interpolate(gratisE, [0, 1], [2.4, 1])})`,
        opacity: cl(gratisE * 2),
        border: `12px solid ${AMARILLO}`,
        borderRadius: 24,
        padding: "8px 50px",
        fontFamily: MARCA,
        fontWeight: 900,
        fontSize: 140,
        letterSpacing: 6,
        color: AMARILLO,
        zIndex: 50,
        background: NEGRO,
        boxShadow: "0 12px 30px rgba(0,0,0,0.35)",
      }}
    >
      GRATIS
    </div>
  );
  const sillas = 10;
  const ocupadas = Math.floor(interpolate(f, [T.cupos, T.limitados + seg(0.5)], [0, 8], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const cuposE = f < T.cupos ? 0 : sp(T.cupos);
  const cupos = (
    <Nota x={0} y={3215} w={860} h={250} color={AZUL} rot={1} entra={cuposE}>
      <Rotulo t="Cupos limitados" size={52} />
      <div style={{ display: "flex", gap: 4, marginTop: 8 }}>
        {Array.from({ length: sillas }, (_, i) => {
          const llena = i < ocupadas;
          const pop = llena ? cl((f - (T.cupos + (i * (T.limitados + seg(0.5) - T.cupos)) / 8)) / 6) : 0;
          return (
            <div key={i} style={{ transform: `scale(${1 + 0.25 * Math.sin(pop * Math.PI)})` }}>
              <Icono tipo="silla" size={70} color={llena ? NEGRO : TINTA} />
            </div>
          );
        })}
      </div>
    </Nota>
  );
  const tocaE = f < T.toca ? 0 : sp(T.toca, 12);
  const bota = Math.abs(Math.sin((f - T.toca) / 7)) * 26;
  // el cursor: cuándo llega y cuándo pulsa (el botón se hunde un poco con cada clic)
  const clics = [T.boton, cue("registrate")];
  const llega = suave(rampa(T.toca + 6, 22));
  const pulsa = clics.reduce((m, c) => Math.max(m, f >= c - 3 && f < c + 9 ? Math.sin(cl((f - c + 3) / 12) * Math.PI) : 0), 0);
  const registrate = tocaE > 0.01 && (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 3445,
        transform: `translate(-50%, -50%) scale(${interpolate(tocaE, [0, 1], [0.5, 1]) * (1 + 0.03 * Math.sin((f - T.toca) / 5)) * (1 - 0.06 * pulsa)})`,
        background: ORO,
        borderRadius: 26,
        padding: "30px 70px",
        boxShadow: "0 14px 34px rgba(0,0,0,0.6), inset 0 2px 0 rgba(255,255,255,0.6)",
        border: "3px solid #8a6400",
        fontFamily: MARCA,
        fontWeight: 900,
        fontSize: 70,
        color: NEGRO,
        whiteSpace: "nowrap",
        zIndex: 40,
        opacity: cl(tocaE * 2),
      }}
    >
      REGÍSTRATE GRATIS
    </div>
  );
  // el cursor que va al botón y lo pulsa en «botón» y en «regístrate» (pedido por Valentina en vez de las flechas)
  const cursor = tocaE > 0.01 && (
    <>
      {clics.map((c, k) => {
        const r = rampa(c, 22);
        if (f < c || r >= 1) return null;
        return (
          <div key={k} style={{ position: "absolute", left: 210 - 90 * (0.3 + r), top: 3505 - 90 * (0.3 + r), width: 180 * (0.3 + r), height: 180 * (0.3 + r), borderRadius: "50%", border: `8px solid rgba(255,255,255,${(1 - r) * 0.9})`, zIndex: 46 }} />
        );
      })}
      <svg
        viewBox="0 0 64 80"
        style={{
          position: "absolute",
          left: interpolate(llega, [0, 1], [440, 210]) - 8,
          top: interpolate(llega, [0, 1], [3820, 3505]) - 4,
          width: 110,
          height: 138,
          zIndex: 47,
          overflow: "visible",
          opacity: cl(llega * 3),
          transform: `scale(${1 - 0.16 * pulsa}) rotate(${-8 + 8 * llega}deg)`,
          transformOrigin: "8px 4px",
          filter: "drop-shadow(0 8px 10px rgba(0,0,0,0.55))",
        }}
      >
        <path d="M6 4 L6 62 L20 49 L30 72 L40 67 L30 45 L49 45 Z" fill="#FFFFFF" stroke="#111111" strokeWidth={4} strokeLinejoin="round" />
      </svg>
    </>
  );
  const marco = 1 - rampa(frames - 6, 6) * 0;

  // ── los fondos de cada escena ──
  const escenas: { desde: number; ancla: Cam; pinta: React.ReactNode; img?: string; tile?: number }[] = [
    { desde: 0, ancla: { x: 0, y: 0, s: 1 }, pinta: null, img: "corcho.jpg", tile: 700 }, // el tablero: corcho cálido (pedido por Valentina)
    { desde: T.elBanco - 8, ancla: { x: 0, y: -100, s: 1 }, pinta: null, img: "fondos/fieltro-foco.jpg" }, // el lío: fieltro negro con foco
    { desde: T.ahora - 6, ancla: { x: 0, y: 30, s: 1 }, pinta: null, img: "fondos/cuaderno.jpg" }, // el salón: todo claro, cuaderno
    { desde: T.evento - 16, ancla: { x: 0, y: 1300, s: 1 }, pinta: null, img: "fondos/rejilla-oro.jpg" }, // el evento: negro con rejilla oro
    { desde: T.paraTi - 20, ancla: { x: 0, y: 2400, s: 1 }, pinta: null, img: "fondos/cuaderno.jpg" }, // es para ti: cuaderno
    { desde: T.gratis - 16, ancla: { x: 0, y: 3250, s: 1 }, pinta: null, img: "fondos/fieltro-foco.jpg" }, // el cierre: fieltro con foco en el botón
  ];
  if (FONDO_PRUEBA) escenas.forEach((e, i) => i > 0 && Object.assign(e, { pinta: null, img: `fondos/${FONDO_PRUEBA}.jpg`, tile: undefined }));
  const corchoSale = suave(rampa(escenas[1].desde, 22));
  const actual = escenas.reduce((k, e, i) => (f >= e.desde ? i : k), 0);
  const fondos = escenas.map((e, i) => {
    if (i < actual - 1 || i > actual) return null;
    const abre = i === 0 ? 1 : suave(rampa(e.desde, 22));
    if (abre <= 0) return null;
    // paralaje: el fondo se mueve a un cuarto de la cámara, alrededor de su ancla
    const px = Math.max(-160, Math.min(160, -(cam.x - e.ancla.x) * 0.25 * cam.s));
    const py = Math.max(-260, Math.min(260, -(cam.y - e.ancla.y) * 0.25 * cam.s));
    const zoom = 1 + (cam.s - 1) * 0.12;
    const r = abre >= 1 ? null : `circle(${(abre * 130).toFixed(1)}% at 50% 50%)`;
    return (
      <AbsoluteFill key={i} style={{ clipPath: r ?? undefined, overflow: "hidden" }}>
        <div
          style={{
            position: "absolute",
            left: -200,
            top: -300,
            width: 1480,
            height: 2520,
            transform: e.tile ? undefined : `translate(${px}px, ${py}px) scale(${zoom})`,
            backgroundImage: e.img ? `url(${staticFile(e.img)})` : undefined,
            backgroundSize: e.tile ? `${e.tile * cam.s}px ${e.tile * cam.s}px` : "cover",
            backgroundPosition: e.tile ? `${740 - cam.x * cam.s + sx}px ${1200 - cam.y * cam.s + sy}px` : "center",
          }}
        >
          {e.pinta}
        </div>
      </AbsoluteFill>
    );
  });

  return (
    <AbsoluteFill style={{ background: "#b9864f", overflow: "hidden", opacity: marco }}>
      {fondos}
      <div style={{ position: "absolute", left: 0, top: 0, transform: mundo, transformOrigin: "0 0", filter: estela > 0.3 ? `blur(${estela.toFixed(1)}px)` : undefined }}>
        {huecos}
        {salon}
        {casa}
        {colombia}
        {ruta > 0 && (
          <svg style={{ position: "absolute", left: -600, top: -200, width: 1200, height: 1000, overflow: "visible", zIndex: 3 }} viewBox="-600 -200 1200 1000">
            <path d="M0 440 C 180 360, 180 200, 0 150" fill="none" stroke="#fff" strokeWidth={8} strokeDasharray="20 18" strokeLinecap="round" pathLength={1} style={{ strokeDasharray: `${ruta} 1` }} opacity={0.95} />
          </svg>
        )}
        {calendario}
        {telefono}
        {reuniones}
        {contador}
        {notasExpertos}
        {lioB}
        {hilos}
        {signo}
        {bocadillo(-262, 5, "¡Haz esto!", T.unaCosa - 6, T.laConstructora - 4, "#fff", -5)}
        {bocadillo(262, 5, "¡No, esto otro!", T.otra - 8, T.contador - 6, "#fff", 4)}
        {checks}
        {dudas}
        {evento}
        {polaroids}
        {quienes}
        {ciudades}
        {tu}
        {florida}
        {flecha1 > 0 && f < T.gratis - 10 && (
          <svg viewBox="0 0 200 100" style={{ position: "absolute", left: -70, top: 2240, width: 140, height: 70, zIndex: 30, overflow: "visible" }}>
            <path d="M10 50 Q 100 10 180 50 M150 28 L182 50 L150 72" fill="none" stroke={TINTA} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" pathLength={1} style={{ strokeDasharray: `${flecha1} 1` }} />
          </svg>
        )}
        {info}
        {gratis}
        {cupos}
        {registrate}
        {cursor}
      </div>
      {/* viñeta suave, como luz sobre el tablero */}
      {/* en el gancho, la viñeta marrón del corcho de la primera versión (tal cual la pidió Valentina); en el cuerpo, la oscura */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 48%, transparent 45%, rgba(30,12,0,0.45) 100%)", pointerEvents: "none", opacity: 1 - corchoSale }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(255,200,90,0.10) 0%, transparent 45%, rgba(0,0,0,0.55) 100%)", pointerEvents: "none", opacity: corchoSale }} />
      {/* el título solo los primeros 6 segundos (pedido por Valentina) */}
      {f < 6.5 * fps && <Titulo o={1 - suave(cl((f - 6 * fps) / (0.4 * fps)))} />}
      <SubtituloPropio />
    </AbsoluteFill>
  );
}
