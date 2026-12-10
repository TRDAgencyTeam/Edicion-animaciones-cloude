// Casa 55+: lo que se ve. De momento, el gancho: la casa enorme abierta como casa de muñecas,
// cinco habitaciones vacías y una pareja de 55+ sola en el salón.
import React from "react";
import { AbsoluteFill, interpolate, spring, Easing } from "remotion";
import { useVoz } from "@motor";

const ORO = "#E9B35A";
const W = 1080;

// proyección isométrica: x a la derecha-abajo, y a la izquierda-abajo, z arriba
const C = Math.cos(Math.PI / 6), S = Math.sin(Math.PI / 6);
type P3 = [number, number, number];
const mk = (s: number, ox: number, oy: number) => ([x, y, z]: P3) => [ox + (x - y) * C * s, oy + (x + y) * S * s - z * s] as const;
const poly = (pr: ReturnType<typeof mk>, pts: P3[]) => pts.map((p) => pr(p).map((n) => n.toFixed(1)).join(",")).join(" ");

const RW = 4.6, RD = 4.6; // habitación: ancho y fondo
const COLS = 3, FILAS = 2;
const ALTO = 2.6, BAJO = 0.9; // paredes del fondo enteras; tabiques bajos, como una maqueta abierta

const L = COLS * RW, D = FILAS * RD;
const PR = mk(50, W / 2 - ((L - D) * C * 50) / 2, 560);
const SALON = { c: 1, r: 1 };
const CAMINO_X = L + 1.8; // el camino dorado sale junto a la casa y se va hacia arriba, hacia lo que viene
const CAMINO_Y0 = D + 0.8;
const EDADES = [55, 60, 65, 70, 75, 80];
const edadY = (i: number) => CAMINO_Y0 - 1.6 - i * 5.2;

function Caja({ pr, x, y, z, w, d, h, top, left, right }: { pr: ReturnType<typeof mk>; x: number; y: number; z: number; w: number; d: number; h: number; top: string; left: string; right: string }) {
  return (
    <g>
      <polygon points={poly(pr, [[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]])} fill={left} />
      <polygon points={poly(pr, [[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]])} fill={right} />
      <polygon points={poly(pr, [[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]])} fill={top} />
    </g>
  );
}

function Persona({ x, y, alto, pelo, ropa, giro = 0 }: { x: number; y: number; alto: number; pelo: string; ropa: string; giro?: number }) {
  const u = alto / 10;
  return (
    <g transform={`translate(${x},${y}) rotate(${giro})`}>
      <ellipse cx={0} cy={0} rx={u * 2.2} ry={u * 0.6} fill="#000" opacity={0.35} />
      <rect x={-u * 1.1} y={-u * 4} width={u * 0.9} height={u * 4} rx={u * 0.4} fill="#2b2f38" />
      <rect x={u * 0.2} y={-u * 4} width={u * 0.9} height={u * 4} rx={u * 0.4} fill="#2b2f38" />
      <rect x={-u * 1.6} y={-u * 7.6} width={u * 3.2} height={u * 4.2} rx={u * 1.3} fill={ropa} />
      <circle cx={0} cy={-u * 8.7} r={u * 1.25} fill="#d9a27c" />
      <path d={`M ${-u * 1.3} ${-u * 8.7} a ${u * 1.3} ${u * 1.3} 0 0 1 ${u * 2.6} 0 q ${-u * 1.3} ${-u * 0.6} ${-u * 2.6} 0 z`} fill={pelo} />
    </g>
  );
}

function Casa({ f, fps, pulso, apaga }: { f: number; fps: number; pulso: number; apaga: number }) {
  const pr = PR;
  const orden: { c: number; r: number }[] = [];
  for (let r = 0; r < FILAS; r++) for (let c = 0; c < COLS; c++) orden.push({ c, r });
  orden.sort((p, q) => p.c + p.r - (q.c + q.r) || p.r - q.r);
  let n = 0;
  const numero = new Map<string, number>();
  for (const o of [...orden].sort((p, q) => p.c + p.r - (q.c + q.r) || p.c - q.c)) if (!(o.c === SALON.c && o.r === SALON.r)) numero.set(`${o.c}${o.r}`, ++n);
  const piezas = orden.map(({ c, r }) => {
    const x0 = c * RW, y0 = r * RD;
    const salon = c === SALON.c && r === SALON.r;
    const T = 0.22;
    return (
      <g key={`${c}${r}`}>
        <polygon points={poly(pr, [[x0, y0, 0], [x0 + RW, y0, 0], [x0 + RW, y0 + RD, 0], [x0, y0 + RD, 0]])} fill={salon ? "url(#sueloSalon)" : "#262a31"} stroke="#14161a" strokeWidth={2} />
        {/* pared del fondo: entera si es fachada, baja si es tabique */}
        <Caja pr={pr} x={x0} y={y0} z={0} w={RW} d={T} h={r === 0 ? ALTO : BAJO} top="#5a606b" left={r === 0 ? (salon ? "#b98a4e" : "#323843") : "#3c424d"} right="#2a2f37" />
        <Caja pr={pr} x={x0} y={y0} z={0} w={T} d={RD} h={c === 0 ? ALTO : BAJO} top="#5a606b" left="#2a2f37" right={c === 0 ? "#3a404b" : "#454b57"} />
        {salon ? (
          <>
            <Caja pr={pr} x={x0 + 0.5} y={y0 + 0.6} z={0} w={0.9} d={3} h={0.55} top="#c99a62" left="#8d6a42" right="#a67c4e" />
            <Caja pr={pr} x={x0 + 0.5} y={y0 + 0.6} z={0} w={0.35} d={3} h={1.05} top="#b88c58" left="#7c5d3a" right="#946f45" />
            <Caja pr={pr} x={x0 + 2.3} y={y0 + 1.5} z={0} w={1.2} d={1.4} h={0.35} top="#d9b27a" left="#8d6a42" right="#a67c4e" />
          </>
        ) : (
          <>
            {/* la cama con la sábana puesta: nadie duerme ahí */}
            <Caja pr={pr} x={x0 + 1.1} y={y0 + 0.5} z={0} w={2.4} d={2.8} h={0.5} top="#d8d5ce" left="#9c988f" right="#b5b1a8" />
            <Caja pr={pr} x={x0 + 1.1} y={y0 + 0.3} z={0} w={2.4} d={0.22} h={1.0} top="#5a4b3c" left="#3f342a" right="#4c4033" />
          </>
        )}
      </g>
    );
  });
  // el bordillo de las dos fachadas que no se dibujan: la casa abierta como una maqueta
  const bordes = (
    <>
      <Caja pr={pr} x={0} y={D} z={0} w={L} d={0.22} h={0.35} top="#5a606b" left="#3a404b" right="#2a2f37" />
      <Caja pr={pr} x={L} y={0} z={0} w={0.22} d={D + 0.22} h={0.35} top="#5a606b" left="#3a404b" right="#454b57" />
    </>
  );
  const base = <polygon points={poly(pr, [[-0.9, -0.9, -0.02], [L + 0.9, -0.9, -0.02], [L + 0.9, D + 0.9, -0.02], [-0.9, D + 0.9, -0.02]])} fill="#17231b" />;
  const [px, py] = pr([SALON.c * RW + 2.9, SALON.r * RD + 3.2, 0]);
  const sombra = <polygon points={poly(pr, [[0, 0, 0.01], [L, 0, 0.01], [L, D, 0.01], [0, D, 0.01]])} fill="#000" opacity={0} />;
  return (
    <g>
      {base}
      {sombra}
      <g opacity={1 - 0.55 * apaga}>
        {piezas}
        {bordes}
      </g>
      {/* la luz cálida del salón, donde está la vida */}
      <ellipse cx={px - 10} cy={py - 60} rx={230} ry={140} fill="url(#halo)" opacity={1 - apaga} />
      {[...numero.entries()].map(([k, i]) => {
        const c = +k[0], r = +k[1];
        const [tx, ty] = pr([c * RW + 2.3, r * RD + 1.9, 1.9]);
        const e = spring({ frame: f + 14 - (i - 1) * 4, fps, config: { damping: 14 } });
        // en «habitaciones» laten uno detrás de otro: todas vacías
        const late = 1 + 0.28 * Math.max(0, Math.sin(Math.min(Math.PI, Math.max(0, pulso - (i - 1) * 3) / 9 * Math.PI)));
        return (
          <g key={k} transform={`translate(${tx},${ty}) scale(${e * late * (1 - apaga)})`}>
            <circle r={36} fill="#111" stroke={ORO} strokeWidth={4} />
            <text y={14} textAnchor="middle" fontFamily="Figtree" fontWeight={800} fontSize={42} fill={ORO}>{i}</text>
          </g>
        );
      })}
    </g>
  );
}

function Camino({ largo }: { largo: number }) {
  // el camino dorado de los próximos años: crece por delante de la pareja
  const y0 = CAMINO_Y0, y1 = y0 - largo, X = CAMINO_X;
  if (largo <= 0) return null;
  return (
    <g>
      <polygon points={poly(PR, [[X - 0.9, y0, 0], [X + 0.9, y0, 0], [X + 0.9, y1, 0], [X - 0.9, y1, 0]])} fill="url(#camino)" />
      <polygon points={poly(PR, [[X - 0.06, y0, 0.01], [X + 0.06, y0, 0.01], [X + 0.06, y1, 0.01], [X - 0.06, y1, 0.01]])} fill="#fff3d6" opacity={0.5} />
    </g>
  );
}

function Hito({ edad, y, e }: { edad: number; y: number; e: number }) {
  // la edad, de pie junto al camino, como un poste
  const [bx, by] = PR([CAMINO_X - 1.6, y, 0]);
  if (e <= 0.001) return null;
  return (
    <g transform={`translate(${bx},${by}) scale(${e})`}>
      <rect x={-3} y={-120} width={6} height={120} fill="#8b6a3a" />
      <circle cy={-150} r={46} fill="#111" stroke={ORO} strokeWidth={5} />
      <text y={-135} textAnchor="middle" fontFamily="Figtree" fontWeight={800} fontSize={44} fill={ORO}>{edad}</text>
    </g>
  );
}

export default function Video() {
  const { f, fps, cue } = useVoz();
  const k = (a: number, b: number, e = Easing.inOut(Easing.cubic)) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
  const fHab = cue("habitaciones"), fSe = cue("Se"), fComo = cue("cómo"), fVivir = cue("vivir"), fAnos = cue("años"), fY = cue("existen");

  // la pareja: en el salón, sale al camino y echa a andar por los próximos años
  const [sx, sy] = [SALON.c * RW + 2.9, SALON.r * RD + 3.2];
  const sale = k(fSe, fComo + 6);
  const anda = interpolate(f, [fComo + 6, fY + 30], [0, 16], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.sin) });
  const px = interpolate(sale, [0, 1], [sx, CAMINO_X - 0.3]);
  const py = interpolate(sale, [0, 1], [sy, CAMINO_Y0 - 0.4]) - anda;
  const paso = sale > 0 && sale < 1 || (anda > 0 && anda < 16) ? Math.sin(f / 4.2) : 0;
  const [cx, cy] = PR([px, py, 0]);

  // el camino crece desde «vivir» y llega lejos en «años»
  const largo = interpolate(f, [fComo - 4, fAnos + 20], [0, 34], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });

  // la cámara: la casa entera, y en «Se trata» baja a la pareja y la sigue por el camino
  const casa: [number, number] = [540, 800];
  const baja = k(fSe - 4, fComo + 10);
  const delante = PR([px, py - 4, 0]);
  const fx = interpolate(baja, [0, 1], [casa[0], delante[0]]);
  const fy = interpolate(baja, [0, 1], [casa[1], delante[1] + 20]);
  const zoom = interpolate(f, [0, fSe - 4], [1.04, 1.1], { extrapolateRight: "clamp" }) * interpolate(baja, [0, 1], [1, 1.45]);

  const textoFuera = k(fSe - 8, fSe + 6);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, #2a2116 0%, #0d0e11 55%, #08090b 100%)" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <defs>
          <linearGradient id="parLuz" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2c3340" />
            <stop offset="1" stopColor="#1d222b" />
          </linearGradient>
          <radialGradient id="salonPared" cx="0.5" cy="0.3" r="0.9">
            <stop offset="0" stopColor="#f2c27a" />
            <stop offset="1" stopColor="#8d6435" />
          </radialGradient>
          <radialGradient id="halo">
            <stop offset="0" stopColor="#f3c27a" stopOpacity="0.35" />
            <stop offset="1" stopColor="#f3c27a" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="sueloSalon" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#8a6338" />
            <stop offset="1" stopColor="#5e4226" />
          </linearGradient>
          <linearGradient id="camino" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#c98f3c" />
            <stop offset="0.85" stopColor="#E9B35A" />
            <stop offset="1" stopColor="#E9B35A" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="piso" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#08090b" stopOpacity="0" />
            <stop offset="0.45" stopColor="#08090b" stopOpacity="0.92" />
            <stop offset="1" stopColor="#08090b" />
          </linearGradient>
          <linearGradient id="fachada" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#3d414a" />
            <stop offset="1" stopColor="#262930" />
          </linearGradient>
        </defs>
        <g transform={`translate(540 ${interpolate(baja, [0, 1], [860, 960])}) scale(${zoom}) translate(${-fx} ${-fy})`}>
          <Camino largo={largo} />
          <Casa f={f} fps={fps} pulso={f - fHab} apaga={k(fSe, fComo + 10)} />
          {EDADES.map((edad, i) => {
            const y = edadY(i);
            const llega = fComo - 4 + ((CAMINO_Y0 - y) / 34) * (fAnos + 20 - fComo + 4) * 0.55;
            return <Hito key={edad} edad={edad} y={y} e={spring({ frame: f - llega, fps, config: { damping: 12 } })} />;
          })}
          <g transform={`translate(0 ${-Math.abs(paso) * 5})`}>
            <Persona x={cx - 34} y={cy} alto={130} pelo="#cfcfd2" ropa="#5b7a9a" giro={paso * 2} />
          </g>
          <g transform={`translate(0 ${-Math.abs(Math.sin(f / 4.2 + 1.6)) * 5 * (paso !== 0 ? 1 : 0)})`}>
            <Persona x={cx + 30} y={cy + 10} alto={122} pelo="#e7e3dd" ropa="#b0645a" giro={-paso * 2} />
          </g>
        </g>
        {/* el contraste, grande: 5 habitaciones, 2 personas */}
        <g opacity={1 - textoFuera}>
        <rect x={0} y={1180} width={1080} height={340} fill="url(#piso)" />
        <g fontFamily="Figtree" textAnchor="middle">
          <text x={540} y={1330} fontSize={78} fontWeight={800} fill={ORO}>5 habitaciones</text>
          <text x={540} y={1420} fontSize={66} fontWeight={700} fill="#fff">2 personas</text>
        </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
}
