// El cuerpo común de las tres versiones (A, B y C): de «En Colombia…» hasta «…tocando el botón».
// Mismo lenguaje que el gancho C: objetos que flotan en 3D sobre negro con luz cálida, y una cámara que da latigazos de
// un detalle a otro en cada palabra, ladeando el plano. Cada panel es un «objeto» de 960 × 960 en un mundo grande.
// Lo importante, siempre en la zona segura de IG (y 260–1250 para no chocar con el subtítulo en y 1300; x 70–970).
import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { useVoz } from "@motor";

const ORO = "#F2C14E";
const ORO2 = "#FFE3A0";
const ROJO = "#FF5A4E";
const VERDE = "#55D69B";
const BLANCO = "#F6F2E8";
const LETRA = "Figtree";

const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const sube = (f: number, a: number, d = 12) => interpolate(f, [a, a + d], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
const golpe = (f: number, en: number) => (f < en ? 0 : Math.exp(-(f - en) / 7) * Math.cos((f - en) / 2.2));
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
// entra «estampado»: grande y transparente → su sitio, con un rebote
const estampa = (f: number, a: number) => {
  const p = interpolate(f, [a, a + 9], [0, 1], { ...cl, easing: Easing.in(Easing.quad) });
  return { opacity: p, transform: `scale(${2.2 - 1.2 * p + 0.08 * Math.max(0, golpe(f, a + 9))})` };
};

// ── los paneles en el mundo ─────────────────────────────────────────────────────────────────────────────────────────
const PANEL = 960;
const POS = {
  portafolio: { x: 0, y: 0 },
  rendimiento: { x: 1500, y: 200 },
  dolares: { x: 0, y: 1500 },
  pilares: { x: 1500, y: 1650 },
  pensada: { x: 0, y: 3100 },
  evento: { x: 1500, y: 3200 },
  mesa: { x: 0, y: 4700 },
  plazo: { x: 1500, y: 4800 },
  boton: { x: 0, y: 6300 },
};
type Nombre = keyof typeof POS;
// un punto de un panel (coordenadas del panel, 0–960) en el mundo
const en = (p: Nombre, x: number, y: number) => ({ x: POS[p].x + x - PANEL / 2, y: POS[p].y + y - PANEL / 2 });

const Panel: React.FC<{ p: Nombre; f: number; fase: number; children: React.ReactNode; fondo?: string }> = ({ p, f, fase, children, fondo }) => {
  const rx = Math.sin(f / 40 + fase) * 6, ry = Math.cos(f / 55 + fase) * 7;
  const barre = (((f + fase * 40) % 160) / 160) * 2.4 - 0.7;
  return (
    <div style={{ position: "absolute", left: POS[p].x - PANEL / 2, top: POS[p].y - PANEL / 2, width: PANEL, height: PANEL, perspective: 2600 }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: 44,
          transform: `rotateX(${rx}deg) rotateY(${ry}deg)`,
          background: fondo ?? "linear-gradient(150deg,#1b1813 0%,#100e0b 55%,#0b0a08 100%)",
          boxShadow: "0 60px 120px rgba(0,0,0,0.8), inset 0 0 0 2px rgba(242,193,78,0.28)",
          overflow: "hidden",
          fontFamily: LETRA,
        }}
      >
        {children}
        <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `linear-gradient(110deg, rgba(255,255,255,0) ${barre * 100 - 12}%, rgba(255,255,255,0.1) ${barre * 100}%, rgba(255,255,255,0) ${barre * 100 + 12}%)` }} />
      </div>
    </div>
  );
};

// texto que se escribe de izquierda a derecha
const Escribe: React.FC<{ f: number; a: number; d?: number; style: React.CSSProperties; children: React.ReactNode }> = ({ f, a, d = 12, style, children }) => {
  if (f < a) return null;
  const p = sube(f, a, d);
  return <div style={{ position: "absolute", whiteSpace: "nowrap", clipPath: `inset(-30% ${(1 - p) * 100}% -30% -5%)`, ...style }}>{children}</div>;
};
// línea que se dibuja
const Traza: React.FC<{ f: number; a: number; d?: number; path: string; color: string; ancho?: number; w?: number; h?: number }> = ({ f, a, d = 14, path, color, ancho = 10, w = PANEL, h = PANEL }) => {
  if (f < a) return null;
  const p = sube(f, a, d);
  return (
    <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <path d={path} pathLength={1} fill="none" stroke={color} strokeWidth={ancho} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 1" strokeDashoffset={1 - p} style={{ filter: `drop-shadow(0 0 8px ${color}88)` }} />
    </svg>
  );
};
const Pildora: React.FC<{ color: string; fondo: string; style: React.CSSProperties; children: React.ReactNode }> = ({ color, fondo, style, children }) => (
  <div style={{ position: "absolute", padding: "10px 28px", borderRadius: 999, background: fondo, color, fontWeight: 800, letterSpacing: 4, whiteSpace: "nowrap", ...style }}>{children}</div>
);

// ── la cámara ───────────────────────────────────────────────────────────────────────────────────────────────────────
type Toma = { en: number; dura: number; x: number; y: number; z: number; r: number };
function camara(f: number, tomas: Toma[]) {
  const c = { ...tomas[0] };
  for (const k of tomas.slice(1)) {
    const p = interpolate(f, [k.en, k.en + k.dura], [0, 1], { ...cl, easing: Easing.bezier(0.6, 0, 0.25, 1) });
    c.x += (k.x - c.x) * p;
    c.y += (k.y - c.y) * p;
    c.z += (k.z - c.z) * p;
    c.r += (k.r - c.r) * p;
  }
  return c;
}

/** el fotograma en que empieza el cuerpo (justo antes de «En Colombia») */
export const useCorte = () => useVoz().palabras[14].f - 8;

export const Cuerpo: React.FC = () => {
  const { f, palabras } = useVoz();
  const P = (i: number) => palabras[i].f;

  // tomas: [palabra, duración, panel, x, y, zoom, giro]
  const T = (i: number, mas: number, dura: number, p: Nombre, x: number, y: number, z: number, r: number): Toma => ({ en: P(i) + mas, dura, ...en(p, x, y), z, r });
  const cam = camara(f, [
    { en: 0, dura: 1, ...en("portafolio", 160, 90), z: 2.3, r: -8 },
    T(18, -4, 14, "portafolio", 470, 170, 1.08, 4),
    T(20, 0, 18, "portafolio", 480, 470, 0.95, -2),
    T(24, -5, 12, "portafolio", 700, 380, 1.5, 5),
    T(27, 0, 16, "portafolio", 560, 430, 1.2, 0),
    T(28, -7, 15, "rendimiento", 480, 380, 1.0, 3),
    T(30, -3, 12, "rendimiento", 480, 260, 1.22, -3),
    T(34, -2, 14, "rendimiento", 480, 400, 1.05, 0),
    T(36, -5, 12, "rendimiento", 480, 640, 1.45, 4),
    T(38, -2, 14, "rendimiento", 480, 480, 1.0, -2),
    T(41, -5, 12, "rendimiento", 480, 520, 1.15, -5),
    T(49, -6, 14, "rendimiento", 640, 760, 1.4, 6),
    T(52, -5, 14, "rendimiento", 480, 270, 1.22, -3),
    T(58, -2, 14, "rendimiento", 480, 330, 1.12, 2),
    T(59, -6, 16, "dolares", 480, 320, 1.0, -4),
    T(63, -5, 12, "dolares", 700, 270, 1.5, 4),
    T(67, -5, 14, "dolares", 520, 440, 1.25, -3),
    T(71, -5, 12, "dolares", 480, 720, 1.22, 3),
    T(74, -6, 15, "pilares", 480, 330, 0.98, 2),
    T(76, -5, 11, "pilares", 180, 300, 1.75, -6),
    T(77, -4, 10, "pilares", 480, 300, 1.75, 5),
    T(79, -4, 10, "pilares", 780, 300, 1.75, -4),
    T(82, -6, 16, "pilares", 480, 700, 1.3, 3),
    T(86, -6, 15, "pensada", 480, 420, 1.0, -3),
    T(88, -2, 10, "pensada", 480, 380, 1.3, 4),
    T(91, -4, 12, "pensada", 480, 720, 1.4, -4),
    T(93, -6, 15, "evento", 480, 460, 1.0, 4),
    T(94, -2, 12, "evento", 400, 330, 1.5, -4),
    T(98, -4, 14, "evento", 480, 460, 1.2, 2),
    T(100, -4, 12, "evento", 320, 620, 1.55, -5),
    T(103, -4, 14, "evento", 480, 680, 1.22, 3),
    T(106, -6, 15, "mesa", 480, 440, 1.0, -3),
    T(110, -4, 12, "mesa", 210, 380, 1.65, 5),
    T(112, -4, 12, "mesa", 750, 380, 1.65, -5),
    T(116, -4, 14, "mesa", 480, 760, 1.2, 2),
    T(119, -2, 10, "mesa", 480, 760, 1.38, -2),
    T(120, -6, 15, "plazo", 480, 300, 1.05, 3),
    T(123, -4, 12, "plazo", 480, 160, 1.12, -4),
    T(125, -2, 14, "plazo", 260, 450, 1.35, 2),
    T(127, 0, 26, "plazo", 700, 430, 1.35, -2),
    T(131, -4, 14, "plazo", 600, 700, 1.3, 3),
    T(132, -6, 16, "boton", 480, 300, 1.08, -3),
    T(138, -4, 12, "boton", 480, 560, 1.25, 3),
    T(141, -2, 18, "boton", 480, 640, 1.08, 0),
  ]);
  const golpes = [P(24), P(36), P(88), P(94), P(119), P(138)];
  const z = cam.z * (1 + golpes.reduce((s, g) => s + 0.07 * Math.max(0, golpe(f, g)), 0));

  return (
    <AbsoluteFill style={{ background: "#080706", overflow: "hidden" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 45% at 50% 45%, rgba(255,214,150,0.16) 0%, rgba(0,0,0,0) 70%)" }} />
      {/* polvo dorado que flota en el aire */}
      {Array.from({ length: 30 }).map((_, i) => {
        const vida = 300 + rnd(i) * 200;
        const t = (f + rnd(i + 3) * vida) % vida;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: rnd(i + 5) * 1080 + Math.sin((f + i * 20) / 40) * 30,
              top: 1900 - (t / vida) * 2000,
              width: 3 + rnd(i + 7) * 5,
              height: 3 + rnd(i + 7) * 5,
              borderRadius: "50%",
              background: ORO2,
              boxShadow: `0 0 12px ${ORO}`,
              opacity: 0.25 + 0.35 * rnd(i + 9),
            }}
          />
        );
      })}
      <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transform: `translate(540px, 800px) scale(${z}) rotate(${cam.r}deg) translate(${-cam.x}px, ${-cam.y}px)` }}>
        <Portafolio f={f} P={P} />
        <Rendimiento f={f} P={P} />
        <Dolares f={f} P={P} />
        <Pilares f={f} P={P} />
        <Pensada f={f} P={P} />
        <Evento f={f} P={P} />
        <Mesa f={f} P={P} />
        <Plazo f={f} P={P} />
        <Boton f={f} P={P} />
      </div>
      {/* destellos en los golpes */}
      <AbsoluteFill style={{ background: "#FFF1D0", opacity: golpes.reduce((s, g) => s + interpolate(f, [g, g + 3, g + 12], [0, 0.22, 0], cl), 0) }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 62%, rgba(0,0,0,0.6) 68%, rgba(0,0,0,0.6) 78%, rgba(0,0,0,0) 84%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 120% 90% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.7) 100%)" }} />
    </AbsoluteFill>
  );
};

type Props = { f: number; P: (i: number) => number };

// ── 1 · Portafolio conservador en Colombia, 9 % anual ──────────────────────────────────────────────────────────────
const Portafolio: React.FC<Props> = ({ f, P }) => {
  const linea = "M70 610 C 200 590, 260 560, 360 540 S 560 470, 640 430 S 820 330, 890 300";
  return (
    <Panel p="portafolio" f={f} fase={0}>
      <div style={{ position: "absolute", left: 60, top: 60, width: 210, height: 64, borderRadius: 8, overflow: "hidden", transform: `scaleX(${sube(f, P(15) - 6, 10)})`, transformOrigin: "left" }}>
        <div style={{ height: 32, background: "#FCD116" }} />
        <div style={{ height: 16, background: "#003893" }} />
        <div style={{ height: 16, background: "#CE1126" }} />
      </div>
      <Escribe f={f} a={P(15)} style={{ left: 300, top: 66, fontSize: 50, fontWeight: 800, letterSpacing: 6, color: BLANCO }}>COLOMBIA</Escribe>
      <Escribe f={f} a={P(18)} d={16} style={{ left: 60, top: 160, fontSize: 52, fontWeight: 800, letterSpacing: 3, color: ORO }}>PORTAFOLIO CONSERVADOR</Escribe>
      {/* la gráfica */}
      {f >= P(20) - 4 && (
        <svg width={PANEL} height={PANEL} style={{ position: "absolute", left: 0, top: 0 }}>
          {[300, 400, 500, 600].map((y, i) => (
            <line key={i} x1={70} x2={890} y1={y} y2={y} stroke="rgba(255,255,255,0.08)" strokeWidth={2} />
          ))}
          <defs>
            <linearGradient id="area" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor={ORO} stopOpacity={0.35} />
              <stop offset="1" stopColor={ORO} stopOpacity={0} />
            </linearGradient>
          </defs>
          <path d={`${linea} L 890 680 L 70 680 Z`} fill="url(#area)" opacity={sube(f, P(22), 30)} />
        </svg>
      )}
      <Traza f={f} a={P(20) - 4} d={P(26) - P(20)} path={linea} color={ORO} ancho={9} />
      <div style={{ position: "absolute", left: 540, top: 300, fontSize: 250, fontWeight: 800, color: ORO, letterSpacing: -8, textShadow: `0 0 60px ${ORO}88`, transformOrigin: "center", ...estampa(f, P(24) - 6) }}>9%</div>
      {f >= P(27) - 4 && (
        <Pildora color="#1a1406" fondo={ORO} style={{ left: 600, top: 600, fontSize: 46, transform: `scale(${sube(f, P(27) - 4, 8) + 0.1 * Math.max(0, golpe(f, P(27) + 4))})` }}>
          ANUAL
        </Pildora>
      )}
      <Escribe f={f} a={P(20)} style={{ left: 64, top: 236, fontSize: 30, fontWeight: 700, letterSpacing: 3, color: "rgba(246,242,232,0.55)" }}>
        RENDIMIENTO ESTIMADO
      </Escribe>
    </Panel>
  );
};

// ── 2 · 45 millones al año · suena bien · inflación · la moneda se mueve · ya no se ve igual ────────────────────────
const Rendimiento: React.FC<Props> = ({ f, P }) => {
  const v = interpolate(f, [P(30) - 4, P(33) + 6], [0, 45], { ...cl, easing: Easing.out(Easing.cubic) });
  const inflacion = interpolate(f, [P(41) - 4, P(42)], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
  const moneda = interpolate(f, [P(49) - 4, P(51) + 10], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
  const barra = 760 * (1 - 0.32 * inflacion - 0.22 * moneda);
  const tiembla = f >= P(53) - 2 && f < P(58) + 10 ? (rnd(Math.floor(f)) - 0.5) * 14 : 0;
  const apaga = interpolate(f, [P(58) - 6, P(58) + 10], [0, 1], cl);
  const check = f >= P(36) - 4 && f < P(38) + 6;
  const giraMoneda = (f - P(49)) * 9;
  return (
    <Panel p="rendimiento" f={f} fase={1.3}>
      <Escribe f={f} a={P(28) - 4} style={{ left: 60, top: 60, fontSize: 40, fontWeight: 800, letterSpacing: 6, color: "rgba(246,242,232,0.65)" }}>
        CADA AÑO RECIBES
      </Escribe>
      <div
        style={{
          position: "absolute",
          left: 0,
          width: PANEL,
          top: 165,
          textAlign: "center",
          fontSize: 124,
          fontWeight: 800,
          letterSpacing: -4,
          color: apaga > 0 ? `rgba(${242 - 100 * apaga},${193 - 60 * apaga},${78 + 40 * apaga},1)` : ORO,
          textShadow: f >= P(53) - 2 ? `${tiembla}px 0 0 ${ROJO}88, ${-tiembla}px 0 0 #4cc9ff88` : `0 0 50px ${ORO}66`,
          filter: `blur(${apaga * 3}px)`,
          transform: `translateX(${tiembla}px) scale(${1 + 0.08 * Math.max(0, golpe(f, P(33) + 6))})`,
          opacity: f >= P(30) - 4 ? 1 : 0,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        ${Math.round(v)}.000.000
      </div>
      {/* tachón de «ya no se ve igual» */}
      <Traza f={f} a={P(58) - 4} d={10} path="M150 330 L 810 190" color={ROJO} ancho={14} />
      <Traza f={f} a={P(58) + 4} d={10} path="M150 190 L 810 330" color={ROJO} ancho={14} />
      {f >= P(34) - 4 && (
        <Pildora color="#1a1406" fondo={ORO} style={{ left: 360, top: 330, fontSize: 42, transform: `scale(${sube(f, P(34) - 4, 8)})` }}>
          AL AÑO
        </Pildora>
      )}
      {/* la barra del rendimiento: el rojo se la come */}
      {f >= P(30) - 4 && (
        <div style={{ position: "absolute", left: 100, top: 450, width: 760, height: 54, borderRadius: 27, background: "rgba(255,255,255,0.07)", overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: (760 * v) / 45, background: `linear-gradient(90deg,#a87a1c,${ORO},${ORO2})` }} />
          <div style={{ position: "absolute", left: barra, top: 0, bottom: 0, right: 0, background: `repeating-linear-gradient(135deg, ${ROJO} 0 14px, #b8322a 14px 28px)`, opacity: inflacion > 0 ? 1 : 0 }} />
        </div>
      )}
      {/* suena bien */}
      {check && (
        <div style={{ position: "absolute", left: 230, top: 560, display: "flex", alignItems: "center", gap: 26, ...estampa(f, P(36) - 4) }}>
          <svg width={130} height={130}>
            <circle cx={65} cy={65} r={58} fill={VERDE} />
            <path d="M36 68 L 57 89 L 96 44" fill="none" stroke="#06160f" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div style={{ fontSize: 76, fontWeight: 800, color: VERDE }}>Suena bien</div>
        </div>
      )}
      {/* inflación */}
      {f >= P(41) - 4 && (
        <div style={{ position: "absolute", left: 90, top: 560, fontSize: 84, fontWeight: 800, color: ROJO, letterSpacing: 2, ...estampa(f, P(41) - 4) }}>
          – INFLACIÓN
        </div>
      )}
      {/* la moneda se mueve */}
      {f >= P(49) - 6 && (
        <>
          <div style={{ position: "absolute", left: 610, top: 640, width: 230, height: 230, perspective: 800, opacity: sube(f, P(49) - 6, 8) }}>
            <div
              style={{
                width: 230,
                height: 230,
                borderRadius: "50%",
                background: "radial-gradient(circle at 35% 30%, #fff6d8 0%, #e3b955 40%, #9b7420 100%)",
                boxShadow: "inset 0 0 0 10px rgba(120,80,10,0.5), 0 30px 50px rgba(0,0,0,0.6)",
                transform: `rotateY(${giraMoneda}deg) rotateZ(${Math.sin(f / 4) * 10}deg)`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 90,
                fontWeight: 800,
                color: "#6b4a0c",
              }}
            >
              COP
            </div>
          </div>
          <Traza f={f} a={P(49) - 2} d={20} path="M90 870 L 170 790 L 230 860 L 300 760 L 370 870 L 440 770 L 520 850" color={ROJO} ancho={9} />
          <Escribe f={f} a={P(50)} d={14} style={{ left: 90, top: 690, fontSize: 40, fontWeight: 800, letterSpacing: 3, color: "rgba(255,90,78,0.85)" }}>
            LA MONEDA SE MUEVE
          </Escribe>
        </>
      )}
    </Panel>
  );
};

// ── 3 · una parte del patrimonio en dólares · no es una mejor inversión ─────────────────────────────────────────────
const Dolares: React.FC<Props> = ({ f, P }) => {
  const corta = sube(f, P(63) - 4, 10);
  const verde = sube(f, P(67) - 4, 12);
  const baja = interpolate(f, [P(67) - 2, P(67) + 16], [0, 1], { ...cl, easing: Easing.out(Easing.back(1.6)) });
  return (
    <Panel p="dolares" f={f} fase={2.1}>
      <Escribe f={f} a={P(59) - 4} style={{ left: 60, top: 60, fontSize: 44, fontWeight: 800, letterSpacing: 6, color: "rgba(246,242,232,0.7)" }}>
        TU PATRIMONIO
      </Escribe>
      {/* la barra del patrimonio */}
      <div style={{ position: "absolute", left: 60, top: 160, width: 840 * sube(f, P(59) - 4, 16), height: 140, borderRadius: 24, background: `linear-gradient(90deg,#a87a1c,${ORO},${ORO2})`, boxShadow: `0 0 50px ${ORO}55` }} />
      {/* la parte que se corta y se vuelve dólares */}
      {f >= P(63) - 4 && (
        <div
          style={{
            position: "absolute",
            left: 600 - 480 * baja,
            top: 160 + 270 * baja,
            width: 300,
            height: 140 + 60 * baja,
            borderRadius: 24,
            border: `6px dashed ${corta < 1 ? "#1a1406" : "transparent"}`,
            background: verde > 0 ? `linear-gradient(135deg, #1f6e4a ${0}%, ${VERDE} 60%, #9af0c6 100%)` : "transparent",
            transform: `rotate(${-6 * baja}deg) translateY(${-24 * corta * (1 - baja)}px)`,
            boxShadow: verde > 0 ? `0 30px 60px rgba(0,0,0,0.5), 0 0 40px ${VERDE}66` : "none",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 14,
            color: "#06160f",
            fontSize: 72,
            fontWeight: 800,
            opacity: corta,
          }}
        >
          {verde > 0 && (
            <span style={{ opacity: verde }}>
              $ USD
            </span>
          )}
        </div>
      )}
      <Escribe f={f} a={P(67)} style={{ left: 470, top: 500, fontSize: 58, fontWeight: 800, color: VERDE }}>
        EN DÓLARES
      </Escribe>
      {/* ¿mejor inversión? tachado */}
      <Escribe f={f} a={P(71) - 4} d={12} style={{ left: 140, top: 680, fontSize: 76, fontWeight: 800, color: BLANCO }}>
        ¿Mejor inversión?
      </Escribe>
      <Traza f={f} a={P(73) - 2} d={10} path="M120 730 C 360 740, 620 716, 850 726" color={ROJO} ancho={14} />
      {f >= P(73) + 4 && (
        <div style={{ position: "absolute", left: 340, top: 800, fontSize: 64, fontWeight: 800, color: ROJO, ...estampa(f, P(73) + 4) }}>NO</div>
      )}
    </Panel>
  );
};

// ── 4 · estabilidad, opciones y continuidad para el futuro de tu familia ───────────────────────────────────────────
const Pilar: React.FC<{ f: number; a: number; x: number; titulo: string; icono: React.ReactNode }> = ({ f, a, x, titulo, icono }) => {
  if (f < a - 4) return null;
  const p = sube(f, a - 4, 10);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: 130,
        width: 270,
        height: 340,
        borderRadius: 30,
        background: "linear-gradient(160deg,#2a2213,#15110a)",
        boxShadow: `inset 0 0 0 3px ${ORO}88, 0 0 ${40 * p}px ${ORO}44`,
        transform: `translateY(${(1 - p) * 120}px) scale(${0.7 + 0.3 * p + 0.06 * Math.max(0, golpe(f, a + 6))})`,
        opacity: p,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 26,
      }}
    >
      {icono}
      <div style={{ fontSize: 38, fontWeight: 800, letterSpacing: 2, color: ORO }}>{titulo}</div>
    </div>
  );
};
const Pilares: React.FC<Props> = ({ f, P }) => {
  const t = (f - P(76)) / 10;
  return (
    <Panel p="pilares" f={f} fase={3.4}>
      <Escribe f={f} a={P(74)} style={{ left: 60, top: 50, fontSize: 40, fontWeight: 800, letterSpacing: 6, color: "rgba(246,242,232,0.7)" }}>
        LO QUE DE VERDAD BUSCAS
      </Escribe>
      <Pilar
        f={f}
        a={P(76)}
        x={45}
        titulo="ESTABILIDAD"
        icono={
          <svg width={170} height={120}>
            <rect x={10} y={40} width={150} height={44} rx={22} fill="none" stroke={ORO2} strokeWidth={6} />
            <circle cx={85 + Math.sin(t) * 30 * Math.exp(-Math.max(0, t) / 3)} cy={62} r={14} fill={VERDE} />
            <line x1={85} x2={85} y1={34} y2={90} stroke={ORO2} strokeWidth={4} />
          </svg>
        }
      />
      <Pilar
        f={f}
        a={P(77)}
        x={345}
        titulo="OPCIONES"
        icono={
          <svg width={170} height={120}>
            <path d="M20 100 L 85 60 M85 60 L 150 20 M85 60 L 150 60 M85 60 L 150 100" stroke={ORO2} strokeWidth={8} strokeLinecap="round" fill="none" />
            {[20, 60, 100].map((y) => (
              <circle key={y} cx={150} cy={y} r={10} fill={VERDE} />
            ))}
          </svg>
        }
      />
      <Pilar
        f={f}
        a={P(79)}
        x={645}
        titulo="CONTINUIDAD"
        icono={
          <svg width={170} height={120}>
            <path
              d="M85 60 C 60 20, 15 20, 15 60 C 15 100, 60 100, 85 60 C 110 20, 155 20, 155 60 C 155 100, 110 100, 85 60"
              pathLength={1}
              stroke={ORO2}
              strokeWidth={9}
              fill="none"
              strokeDasharray="1 1"
              strokeDashoffset={1 - sube(f, P(79), 20)}
            />
          </svg>
        }
      />
      {/* la familia bajo un techo */}
      {f >= P(82) - 6 && (
        <div style={{ position: "absolute", left: 230, top: 490, width: 500, height: 380 }}>
          <Traza f={f} a={P(82) - 6} d={14} path="M20 150 L 250 20 L 480 150" color={ORO} ancho={12} w={500} h={380} />
          {[
            { x: 110, s: 1, a: P(84) - 4 },
            { x: 210, s: 1.05, a: P(84) - 1 },
            { x: 305, s: 0.72, a: P(85) - 4 },
            { x: 380, s: 0.62, a: P(85) - 1 },
          ].map((m, i) => {
            const p = sube(f, m.a, 8);
            return (
              <div key={i} style={{ position: "absolute", left: m.x - 40 * m.s, top: 360 - 210 * m.s, transform: `translateY(${(1 - p) * 60}px) scale(${p})`, transformOrigin: "bottom center", opacity: p }}>
                <div style={{ width: 70 * m.s, height: 70 * m.s, borderRadius: "50%", background: ORO2, margin: "0 auto", boxShadow: `0 0 20px ${ORO}88` }} />
                <div style={{ width: 96 * m.s, height: 120 * m.s, borderRadius: `${48 * m.s}px ${48 * m.s}px 14px 14px`, background: ORO, marginTop: 8 }} />
              </div>
            );
          })}
        </div>
      )}
      <Escribe f={f} a={P(84)} style={{ left: 240, top: 880, fontSize: 52, fontWeight: 800, color: BLANCO }}>
        el futuro de tu familia
      </Escribe>
    </Panel>
  );
};

// ── 5 · herencia bien pensada, no improvisada ──────────────────────────────────────────────────────────────────────
const Pensada: React.FC<Props> = ({ f, P }) => (
  <Panel p="pensada" f={f} fase={4.2}>
    <Escribe f={f} a={P(86) - 4} style={{ left: 60, top: 60, fontSize: 44, fontWeight: 800, letterSpacing: 6, color: "rgba(246,242,232,0.7)" }}>
      ESO ES
    </Escribe>
    {f >= P(88) - 6 && (
      <div
        style={{
          position: "absolute",
          left: 110,
          top: 190,
          width: 740,
          padding: "40px 0",
          borderRadius: 30,
          border: `10px solid ${ORO}`,
          textAlign: "center",
          color: ORO,
          fontSize: 92,
          fontWeight: 800,
          lineHeight: 1.05,
          letterSpacing: 2,
          textShadow: `0 0 40px ${ORO}66`,
          boxShadow: `0 0 60px ${ORO}33, inset 0 0 60px ${ORO}22`,
          rotate: "-5deg",
          ...estampa(f, P(88) - 6),
        }}
      >
        HERENCIA
        <br />
        BIEN PENSADA
      </div>
    )}
    <Escribe f={f} a={P(92) - 4} d={10} style={{ left: 320, top: 660, fontSize: 96, fontWeight: 800, color: "rgba(255,90,78,0.9)" }}>
      improvisada
    </Escribe>
    <Traza f={f} a={P(92) + 6} d={10} path="M300 720 C 480 700, 680 735, 850 705" color={BLANCO} ancho={14} />
    {f >= P(91) - 4 && <div style={{ position: "absolute", left: 120, top: 666, fontSize: 96, fontWeight: 800, color: ROJO, ...estampa(f, P(91) - 4) }}>NO</div>}
  </Panel>
);

// ── 6 · el evento: 29 y 30 de enero, Bogotá, Hotel La Fontana ──────────────────────────────────────────────────────
const Evento: React.FC<Props> = ({ f, P }) => {
  const pin = interpolate(f, [P(100) - 6, P(100) + 4], [-220, 0], { ...cl, easing: Easing.in(Easing.quad) });
  return (
    <Panel p="evento" f={f} fase={5.1} fondo="linear-gradient(150deg,#f6efdc 0%,#ece1c5 100%)">
      <div style={{ position: "absolute", left: 0, top: 0, right: 0, height: 120, background: ORO, display: "flex", alignItems: "center", paddingLeft: 60, fontSize: 44, fontWeight: 800, letterSpacing: 8, color: "#2b210c" }}>
        EVENTO PRESENCIAL
      </div>
      {/* muescas de entrada */}
      <div style={{ position: "absolute", left: -40, top: 440, width: 80, height: 80, borderRadius: "50%", background: "#080706" }} />
      <div style={{ position: "absolute", right: -40, top: 440, width: 80, height: 80, borderRadius: "50%", background: "#080706" }} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 480, borderTop: "5px dashed rgba(43,33,12,0.3)" }} />
      <div style={{ position: "absolute", left: 60, top: 170, display: "flex", alignItems: "baseline", gap: 26, color: "#1d2a5c", fontWeight: 800 }}>
        {f >= P(94) - 4 && <div style={{ fontSize: 240, letterSpacing: -8, lineHeight: 1, ...estampa(f, P(94) - 4) }}>29</div>}
        {f >= P(95) - 2 && <div style={{ fontSize: 120, opacity: sube(f, P(95) - 2, 6) }}>y</div>}
        {f >= P(96) - 4 && <div style={{ fontSize: 240, letterSpacing: -8, lineHeight: 1, ...estampa(f, P(96) - 4) }}>30</div>}
      </div>
      <Escribe f={f} a={P(98) - 2} style={{ left: 66, top: 400, fontSize: 64, fontWeight: 800, letterSpacing: 8, color: "#b0472f" }}>
        DE ENERO
      </Escribe>
      {/* Bogotá con su pin */}
      {f >= P(100) - 6 && (
        <svg width={120} height={150} style={{ position: "absolute", left: 70, top: 540 + pin }}>
          <path d="M60 140 C 20 90, 6 66, 6 50 A 54 54 0 0 1 114 50 C 114 66, 100 90, 60 140 Z" fill={ROJO} />
          <circle cx={60} cy={50} r={20} fill="#f6efdc" />
        </svg>
      )}
      <Escribe f={f} a={P(100)} style={{ left: 210, top: 580, fontSize: 96, fontWeight: 800, color: "#1d2a5c" }}>
        Bogotá
      </Escribe>
      <Escribe f={f} a={P(103) - 2} d={14} style={{ left: 210, top: 720, fontSize: 64, fontWeight: 700, color: "#3b3426" }}>
        Hotel La Fontana
      </Escribe>
    </Panel>
  );
};

// ── 7 · nos sentamos con bancos y expertos · escenarios con números reales ─────────────────────────────────────────
const Mesa: React.FC<Props> = ({ f, P }) => {
  const sillas = 8;
  return (
    <Panel p="mesa" f={f} fase={6.3}>
      {/* la mesa desde arriba */}
      <div style={{ position: "absolute", left: 480 - 180, top: 380 - 180, width: 360, height: 360, borderRadius: "50%", background: "radial-gradient(circle at 40% 35%, #3a2e18, #1c160c)", boxShadow: `inset 0 0 0 6px ${ORO}88, 0 0 50px ${ORO}33`, transform: `scale(${sube(f, P(106) - 4, 12)})` }} />
      {Array.from({ length: sillas }).map((_, i) => {
        const ang = (i / sillas) * Math.PI * 2 - Math.PI / 2;
        const p = sube(f, P(108) - 6 + i * 2, 8);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 480 + Math.cos(ang) * 250 - 34,
              top: 380 + Math.sin(ang) * 250 - 34,
              width: 68,
              height: 68,
              borderRadius: 20,
              background: ORO,
              transform: `scale(${p}) rotate(${(ang * 180) / Math.PI}deg)`,
              opacity: p,
            }}
          />
        );
      })}
      {/* bancos y expertos */}
      {f >= P(110) - 4 && (
        <div style={{ position: "absolute", left: 60, top: 300, textAlign: "center", ...estampa(f, P(110) - 4) }}>
          <svg width={170} height={150}>
            <path d="M10 50 L 85 10 L 160 50 Z" fill={ORO2} />
            {[25, 60, 95, 130].map((x) => (
              <rect key={x} x={x} y={60} width={18} height={60} fill={ORO2} />
            ))}
            <rect x={10} y={124} width={150} height={16} fill={ORO2} />
          </svg>
          <div style={{ fontSize: 40, fontWeight: 800, color: ORO2, letterSpacing: 2 }}>BANCOS</div>
        </div>
      )}
      {f >= P(112) - 4 && (
        <div style={{ position: "absolute", left: 700, top: 300, textAlign: "center", ...estampa(f, P(112) - 4) }}>
          <svg width={180} height={150}>
            {[40, 90, 140].map((x, i) => (
              <g key={x}>
                <circle cx={x} cy={50 + (i === 1 ? -10 : 0)} r={24} fill={ORO2} />
                <rect x={x - 30} y={82 + (i === 1 ? -10 : 0)} width={60} height={60} rx={26} fill={ORO2} />
              </g>
            ))}
          </svg>
          <div style={{ fontSize: 40, fontWeight: 800, color: ORO2, letterSpacing: 2 }}>EXPERTOS</div>
        </div>
      )}
      {/* escenarios: tres pantallas con barras vivas */}
      {[0, 1, 2].map((k) => {
        const p = sube(f, P(116) - 4 + k * 4, 10);
        return (
          <div key={k} style={{ position: "absolute", left: 70 + k * 285, top: 640, width: 250, height: 190, borderRadius: 18, background: "#0d1a22", boxShadow: `inset 0 0 0 3px #4cc9ff66`, opacity: p, transform: `translateY(${(1 - p) * 80}px)` }}>
            {Array.from({ length: 6 }).map((_, j) => {
              const h = 30 + 110 * (0.5 + 0.5 * Math.sin(f / (8 + j) + k * 2 + j));
              return <div key={j} style={{ position: "absolute", left: 22 + j * 36, bottom: 20, width: 24, height: h * p, borderRadius: 6, background: j % 2 ? "#4cc9ff" : ORO }} />;
            })}
          </div>
        );
      })}
      {f >= P(119) - 4 && (
        <Pildora color="#1a1406" fondo={ORO} style={{ left: 250, top: 860, fontSize: 48, ...estampa(f, P(119) - 4) }}>
          NÚMEROS REALES
        </Pildora>
      )}
    </Panel>
  );
};

// ── 8 · estructurar patrimonio a largo plazo para que puedas invertir ─────────────────────────────────────────────
const Plazo: React.FC<Props> = ({ f, P }) => {
  const largo = interpolate(f, [P(121), P(124), P(125) - 4, P(128) + 6], [0, 0.35, 0.35, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  return (
    <Panel p="plazo" f={f} fase={7.2}>
      <Escribe f={f} a={P(120) - 4} d={18} style={{ left: 60, top: 110, fontSize: 64, fontWeight: 800, color: BLANCO }}>
        Estructurar patrimonio
      </Escribe>
      {/* la línea del tiempo */}
      <div style={{ position: "absolute", left: 80, top: 440, width: 780 * largo, height: 12, borderRadius: 6, background: `linear-gradient(90deg,#a87a1c,${ORO})` }} />
      {largo > 0.98 && <div style={{ position: "absolute", left: 846, top: 420, width: 0, height: 0, borderTop: "26px solid transparent", borderBottom: "26px solid transparent", borderLeft: `44px solid ${ORO}` }} />}
      {Array.from({ length: 8 }).map((_, i) => {
        const x = 80 + i * 105;
        const visible = largo * 780 > x - 80;
        const p = visible ? sube(f, P(125) + i * 3, 10) : 0;
        const h = (i + 1) * 30;
        return (
          <React.Fragment key={i}>
            <div style={{ position: "absolute", left: x, top: 430, width: 4, height: 32, background: ORO2, opacity: p }} />
            <div style={{ position: "absolute", left: x - 26, top: 420 - h * p, width: 56, height: h * p, borderRadius: "10px 10px 0 0", background: `linear-gradient(180deg,${ORO2},${ORO})`, opacity: 0.9 }} />
          </React.Fragment>
        );
      })}
      {f >= P(126) - 4 && (
        <Pildora color="#1a1406" fondo={ORO} style={{ left: 280, top: 510, fontSize: 48, ...estampa(f, P(126) - 4) }}>
          A LARGO PLAZO
        </Pildora>
      )}
      {f >= P(131) - 4 && (
        <div style={{ position: "absolute", left: 430, top: 650, display: "flex", alignItems: "center", gap: 20, ...estampa(f, P(131) - 4) }}>
          <svg width={110} height={110}>
            <circle cx={55} cy={55} r={52} fill={VERDE} />
            <path d="M55 82 L 55 30 M32 50 L 55 28 L 78 50" stroke="#06160f" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </svg>
          <div style={{ fontSize: 84, fontWeight: 800, color: VERDE }}>INVERTIR</div>
        </div>
      )}
    </Panel>
  );
};

// ── 9 · si esto te hizo pensar distinto, regístrate tocando el botón ──────────────────────────────────────────────
const Boton: React.FC<Props> = ({ f, P }) => {
  const toca = P(139);
  const aprieta = interpolate(f, [toca - 4, toca, toca + 8], [0, 1, 0], cl);
  const dedo = interpolate(f, [P(138) + 2, toca - 2], [1, 0], { ...cl, easing: Easing.out(Easing.cubic) });
  const late = f > toca + 8 ? 1 + 0.04 * Math.sin((f - toca) / 5) : 1;
  const flecha = f >= P(141) - 6 ? Math.abs(Math.sin((f - P(141)) / 6)) * 30 : 0;
  return (
    <Panel p="boton" f={f} fase={8.1}>
      <Escribe f={f} a={P(132) - 4} d={14} style={{ left: 0, width: PANEL, textAlign: "center", top: 110, fontSize: 92, fontWeight: 800, color: BLANCO }}>
        ¿Te hizo pensar
      </Escribe>
      <Escribe f={f} a={P(137) - 4} d={10} style={{ left: 0, width: PANEL, textAlign: "center", top: 220, fontSize: 104, fontWeight: 800, color: ORO, textShadow: `0 0 40px ${ORO}88` }}>
        distinto?
      </Escribe>
      {f >= P(138) - 6 && (
        <div
          style={{
            position: "absolute",
            left: 110,
            top: 440,
            width: 740,
            height: 200,
            borderRadius: 100,
            background: `linear-gradient(180deg,${ORO2},${ORO} 55%,#c99631)`,
            boxShadow: `0 ${20 - 14 * aprieta}px 50px rgba(0,0,0,0.6), 0 0 ${70 + 40 * Math.max(0, golpe(f, toca))}px ${ORO}88`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 100,
            fontWeight: 800,
            color: "#1a1406",
            letterSpacing: 2,
            transform: `scale(${late * (1 - 0.05 * aprieta)})`,
            ...(f < P(138) + 4 ? estampa(f, P(138) - 6) : {}),
          }}
        >
          REGÍSTRATE
        </div>
      )}
      {/* onda del toque */}
      {f >= toca && f < toca + 30 && (
        <div style={{ position: "absolute", left: 480 - 120, top: 540 - 120, width: 240, height: 240, borderRadius: "50%", border: `8px solid ${ORO2}`, transform: `scale(${1 + (f - toca) / 10})`, opacity: 1 - (f - toca) / 30 }} />
      )}
      {/* el dedo */}
      {f >= P(138) && f < P(141) && (
        <div style={{ position: "absolute", left: 560 + dedo * 300, top: 530 + dedo * 500 + aprieta * 12, width: 170, height: 600, borderRadius: "85px 85px 40px 40px", background: "linear-gradient(90deg,#b77b5c 0%,#e2a988 35%,#eab496 55%,#c48868 100%)", transform: "rotate(-18deg)", boxShadow: "-20px 30px 50px rgba(0,0,0,0.6)" }}>
          <div style={{ position: "absolute", left: 30, top: 20, width: 110, height: 140, borderRadius: "55px 55px 30px 30px", background: "linear-gradient(180deg,#f6d2c0,#e7b59c)", opacity: 0.9 }} />
        </div>
      )}
      {/* la flecha hacia el botón del anuncio */}
      {f >= P(141) - 6 && (
        <svg width={200} height={240} style={{ position: "absolute", left: 380, top: 680 + flecha, opacity: sube(f, P(141) - 6, 6) }}>
          <path d="M100 10 L 100 190 M40 130 L 100 195 L 160 130" stroke={ORO2} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" fill="none" style={{ filter: `drop-shadow(0 0 14px ${ORO})` }} />
        </svg>
      )}
    </Panel>
  );
};

// ── el título fijo de arriba: una caja blanca por renglón, letra negra gruesa en mayúsculas ─────────────────────────
const RENGLONES = ["LA CUENTA QUE CASI NADIE", "HACE CON UNA HERENCIA", "DE 500 MILLONES"];
export const ALTO_TITULO = 245; // de y 272 a ~ y 515: lo que el vídeo deja libre arriba
export const Titulo: React.FC = () => {
  const { f } = useVoz();
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 272, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
      {RENGLONES.map((r, i) => {
        const p = interpolate(f, [i * 3, i * 3 + 8], [0, 1], { ...cl, easing: Easing.out(Easing.back(2)) });
        return (
          <div
            key={i}
            style={{
              background: "#fff",
              color: "#0a0a0a",
              fontFamily: LETRA,
              fontWeight: 800,
              fontSize: 54,
              lineHeight: 1,
              letterSpacing: -0.5,
              padding: "10px 22px 12px",
              borderRadius: 14,
              boxShadow: "0 8px 24px rgba(0,0,0,0.45)",
              transform: `scale(${i === 0 && f === 0 ? 1 : 0.6 + 0.4 * p})`,
              opacity: i === 0 && f === 0 ? 1 : p,
              whiteSpace: "nowrap",
            }}
          >
            {r}
          </div>
        );
      })}
    </div>
  );
};
