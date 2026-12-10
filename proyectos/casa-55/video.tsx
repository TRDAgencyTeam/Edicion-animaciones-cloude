// Casa 55+: lo que se ve. De momento, el gancho: la casa enorme abierta como casa de muñecas,
// cinco habitaciones vacías y una pareja de 55+ sola en el salón.
import React from "react";
import { AbsoluteFill, interpolate, spring, Easing, staticFile } from "remotion";

// la foto de perfil de Yosmar para el cierre: pon el archivo en medios/ y su nombre aquí (null = el icono de casa)
const FOTO: string | null = "yosmar.jpg";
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

function Escena1({ f, fps, cue }: { f: number; fps: number; cue: (p: string, v?: number) => number }) {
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
      <g>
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
      </g>
  );
}

// ───────────────────────── Florida Central en el mapa ─────────────────────────
const FL: [number, number][] = [
  [-87.6, 31.0], [-85.0, 31.0], [-85.1, 30.7], [-84.9, 30.7], [-82.2, 30.57], [-81.45, 30.71], [-81.3, 29.9], [-81.0, 29.2],
  [-80.6, 28.6], [-80.55, 28.1], [-80.2, 27.2], [-80.05, 26.5], [-80.1, 25.8], [-80.4, 25.2], [-80.9, 25.1], [-81.2, 25.3],
  [-81.7, 25.9], [-81.9, 26.5], [-82.2, 26.9], [-82.6, 27.4], [-82.7, 27.9], [-82.8, 28.2], [-82.7, 28.7], [-83.1, 29.1],
  [-83.6, 29.9], [-84.1, 30.1], [-84.4, 29.9], [-85.0, 29.6], [-85.4, 29.7], [-85.4, 30.0], [-86.2, 30.4], [-87.0, 30.3], [-87.5, 30.3],
];
const KM = 290;
const geo = (lon: number, lat: number) => [640 + (lon + 81.5) * KM * 0.88, 860 - (lat - 28.45) * KM] as const;
const PINES: [number, number][] = [[-81.38, 28.54], [-81.77, 28.56], [-81.42, 28.29], [-81.62, 28.16], [-81.95, 28.9], [-81.2, 28.78]];

function Mapa({ f, fps, fFlorida, fDisenadas, f55 }: { f: number; fps: number; fFlorida: number; fDisenadas: number; f55: number }) {
  const brilla = spring({ frame: f - fFlorida, fps, config: { damping: 18 } });
  const [ox, oy] = geo(-81.5, 28.5);
  const sello = spring({ frame: f - f55, fps, config: { damping: 10, mass: 0.8 } });
  const [cx, cy] = geo(PINES[0][0], PINES[0][1]);
  return (
    <g>
      <polygon points={FL.map(([a, b]) => geo(a, b).join(",")).join(" ")} fill="#1c2026" stroke="#3b414c" strokeWidth={4} strokeLinejoin="round" />
      {/* la zona central se enciende en «Florida Central» */}
      <circle cx={ox} cy={oy} r={300 * brilla} fill="url(#zonaCentral)" />
      <circle cx={ox} cy={oy} r={300 * brilla} fill="none" stroke={ORO} strokeWidth={3} strokeDasharray="12 10" opacity={0.7 * brilla} />
      <text x={ox - 40} y={oy + 380} textAnchor="middle" fontFamily="Figtree" fontWeight={800} fontSize={54} letterSpacing={6} fill={ORO} opacity={brilla}>FLORIDA CENTRAL</text>
      {PINES.map(([lo, la], i) => {
        const [x, y] = geo(lo, la);
        const e = spring({ frame: f - fDisenadas - i * 5, fps, config: { damping: 11 } });
        return (
          <g key={i} transform={`translate(${x},${y}) scale(${e * 1.5})`}>
            <ellipse cx={0} cy={4} rx={14} ry={5} fill="#000" opacity={0.5} />
            <path d="M0 0 C -26 -34 -26 -70 0 -70 C 26 -70 26 -34 0 0 Z" fill={ORO} />
            <circle cx={0} cy={-46} r={10} fill="#1a1408" />
          </g>
        );
      })}
      {/* «55+»: estas comunidades son para ti */}
      <g transform={`translate(${cx + 120},${cy - 170}) scale(${sello}) rotate(${(1 - sello) * -20})`}>
        <circle r={92} fill="#111" stroke={ORO} strokeWidth={8} />
        <text y={26} textAnchor="middle" fontFamily="Figtree" fontWeight={800} fontSize={78} fill={ORO}>55+</text>
      </g>
    </g>
  );
}

// ───────────────────────── La comunidad ─────────────────────────
const CS = 38;
const CP = mk(CS, 540, 596);
const LOTE = 16;
const CASAS: [number, number][] = [[9.3, 9.3], [12.6, 9.3], [9.3, 12.6], [12.6, 12.6]];
const MI_CASA = 3; // la de la pareja, la más cercana

function CasaChica({ pr, x, y, luz, e = 1 }: { pr: ReturnType<typeof mk>; x: number; y: number; luz: number; e?: number }) {
  const w = 2.5, h = 1.5 * e;
  if (e <= 0.01) return null;
  const top = h + 1.1 * e;
  return (
    <g>
      <Caja pr={pr} x={x} y={y} z={0} w={w} d={w} h={h} top="#e9e1d2" left={luz > 0 ? "#f3d29a" : "#cfc6b6"} right="#b7ae9e" />
      {/* tejado a cuatro aguas */}
      <polygon points={poly(pr, [[x - 0.15, y + w + 0.15, h], [x + w + 0.15, y + w + 0.15, h], [x + w / 2, y + w / 2, top]])} fill={luz > 0 ? "#d49a4a" : "#8a6f55"} />
      <polygon points={poly(pr, [[x + w + 0.15, y - 0.15, h], [x + w + 0.15, y + w + 0.15, h], [x + w / 2, y + w / 2, top]])} fill={luz > 0 ? "#b07a35" : "#6f5843"} />
      {/* puerta y ventana */}
      <polygon points={poly(pr, [[x + 0.9, y + w + 0.01, 0], [x + 1.4, y + w + 0.01, 0], [x + 1.4, y + w + 0.01, 0.95 * e], [x + 0.9, y + w + 0.01, 0.95 * e]])} fill="#5a4330" />
      <polygon points={poly(pr, [[x + w + 0.01, y + 0.6, 0.5 * e], [x + w + 0.01, y + 1.6, 0.5 * e], [x + w + 0.01, y + 1.6, 1.1 * e], [x + w + 0.01, y + 0.6, 1.1 * e]])} fill={luz > 0 ? "#ffe2a6" : "#3c434e"} />
    </g>
  );
}

function Etiqueta({ x, y, texto, e, gris = false }: { x: number; y: number; texto: string; e: number; gris?: boolean }) {
  if (e <= 0.01) return null;
  const w = texto.length * 24 + 70;
  return (
    <g transform={`translate(${x},${y}) scale(${e})`}>
      <rect x={-w / 2} y={-38} width={w} height={70} rx={35} fill="#111" stroke={gris ? "#6b7280" : ORO} strokeWidth={4} />
      <circle cx={-w / 2 + 34} cy={-3} r={9} fill={gris ? "#6b7280" : ORO} />
      <text x={14} y={10} textAnchor="middle" fontFamily="Figtree" fontWeight={700} fontSize={38} fill={gris ? "#c9cdd4" : "#fff"}>{texto}</text>
    </g>
  );
}

// la vuelta del camino para pasear, un cuadrado con las esquinas por dentro del lote
const RUTA: [number, number][] = [[0.9, 0.9], [LOTE - 0.9, 0.9], [LOTE - 0.9, LOTE - 0.9], [0.9, LOTE - 0.9]];
function enRuta(u: number): [number, number] {
  const lado = LOTE - 1.8, total = lado * 4;
  let d = ((u % total) + total) % total;
  for (let i = 0; i < 4; i++) {
    if (d <= lado) {
      const [a, b] = RUTA[i], [c, e] = RUTA[(i + 1) % 4];
      return [a + ((c - a) * d) / lado, b + ((e - b) * d) / lado];
    }
    d -= lado;
  }
  return RUTA[0];
}

function Comunidad({ f, fps, c, resalta, disponibles, rotulos, tuCasa, paseo, mudanza }: { f: number; fps: number; c: Record<string, number>; resalta: number; disponibles: number; rotulos: number; tuCasa: number; paseo: number; mudanza: number }) {
  const pr = CP;
  const sube = (fr: number) => spring({ frame: f - fr, fps, config: { damping: 13 } });
  const club = sube(c.sociales), pisc = sube(c.piscinas), act = sube(c.actividades), cam = interpolate(f, [c.caminar - 4, c.caminar + 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const L = LOTE;
  const tira = (a: [number, number], b: [number, number]) => {
    const [x0, y0] = a, [x1, y1] = b, w = 0.35;
    const dx = x1 - x0 ? 0 : w, dy = y1 - y0 ? 0 : w;
    return poly(pr, [[x0 - dx, y0 - dy, 0.02], [x1 - dx, y1 - dy, 0.02], [x1 + dx, y1 + dy, 0.02], [x0 + dx, y0 + dy, 0.02]]);
  };
  const arboles: [number, number][] = [[0.2, 4], [0.2, 8], [0.2, 12], [4, 15.8], [8, 15.8], [15.8, 4], [15.8, 7.5], [4, 0.2], [8, 0.2], [12, 0.2]];
  const arbol = ([x, y]: [number, number], i: number) => {
    const [tx, ty] = pr([x, y, 0]);
    return (
      <g key={`${x}-${y}`}>
        <rect x={tx - 4} y={ty - 40} width={8} height={40} fill="#4b3a2a" />
        <circle cx={tx} cy={ty - 58} r={26} fill="#2f6b45" />
        <circle cx={tx - 8} cy={ty - 66} r={12} fill="#3f8a59" />
      </g>
    );
  };
  const ruta = c.caminar + 6;
  const andando = Math.max(0, f - ruta) * 0.045;
  const [ax, ay] = enRuta(6 + andando);
  const parejaE = interpolate(f, [ruta - 10, ruta + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * paseo;
  const [qx, qy] = pr([ax, ay, 0]);
  const paso = Math.sin(f / 4.2);
  const [clx, cly] = pr([4.5, 4, 2.6]), [pix, piy] = pr([11.5, 4, 0.6]), [acx, acy] = pr([4.5, 11.5, 0.6]), [cax, cay] = pr([L - 0.9, 8, 0.4]);
  const brillo = spring({ frame: f - c.disfrutar, fps, config: { damping: 20 } });
  return (
    <g>
      <polygon points={poly(pr, [[0, 0, 0], [L, 0, 0], [L, L, 0], [0, L, 0]])} fill="#1b2a20" stroke="#2c3d31" strokeWidth={3} />
      <polygon points={poly(pr, [[0, L, 0], [L, L, 0], [L, L, -0.6], [0, L, -0.6]])} fill="#121a14" />
      <polygon points={poly(pr, [[L, 0, 0], [L, L, 0], [L, L, -0.6], [L, 0, -0.6]])} fill="#0e1510" />
      {/* el camino para pasear: se enciende en «caminar» */}
      {RUTA.map((p, i) => <polygon key={i} points={tira(p, RUTA[(i + 1) % 4])} fill={interpolate(cam, [0, 1], [0, 1]) > 0.5 ? ORO : "#3a3d34"} opacity={0.5 + 0.5 * cam} />)}
      {arboles.filter(([x, y]) => x < 15 && y < 15).map(arbol)}
      {/* club social */}
      {club > 0.01 && (
        <g>
          <Caja pr={pr} x={2} y={2} z={0} w={5} d={4} h={2.2 * club} top="#efe6d6" left="#f1cf93" right="#c8b89c" />
          <Caja pr={pr} x={1.8} y={1.8} z={2.2 * club} w={5.4} d={4.4} h={0.3 * club} top={ORO} left="#b5833e" right="#9a6d31" />
        </g>
      )}
      {/* piscina */}
      {pisc > 0.01 && (
        <g transform={`translate(${pix} ${piy}) scale(${pisc}) translate(${-pix} ${-piy})`}>
          <Caja pr={pr} x={9} y={2} z={0} w={5.2} d={4.2} h={0.18} top="#ddd3c2" left="#a89f90" right="#bfb6a6" />
          <polygon points={poly(pr, [[9.6, 2.6, 0.19], [13.6, 2.6, 0.19], [13.6, 5.6, 0.19], [9.6, 5.6, 0.19]])} fill="url(#agua)" />
          {[0, 1, 2].map((i) => {
            const o = ((f / 40 + i / 3) % 1);
            return <polygon key={i} points={poly(pr, [[9.9 + o * 3.4, 2.9, 0.2], [10.3 + o * 3.4, 2.9, 0.2], [10.3 + o * 3.4, 5.3, 0.2], [9.9 + o * 3.4, 5.3, 0.2]])} fill="#ffffff" opacity={0.12} />;
          })}
        </g>
      )}
      {/* actividades: una pista */}
      {act > 0.01 && (
        <g transform={`translate(${acx} ${acy}) scale(${act}) translate(${-acx} ${-acy})`}>
          <polygon points={poly(pr, [[2, 9, 0.03], [7, 9, 0.03], [7, 14, 0.03], [2, 14, 0.03]])} fill="#2f7d5a" />
          <polygon points={poly(pr, [[2.3, 9.3, 0.04], [6.7, 9.3, 0.04], [6.7, 13.7, 0.04], [2.3, 13.7, 0.04]])} fill="none" stroke="#e8f2ea" strokeWidth={3} />
          <Caja pr={pr} x={2.1} y={11.45} z={0} w={4.8} d={0.1} h={0.6} top="#f4f4f4" left="#cfd4d6" right="#aab0b3" />
        </g>
      )}
      {/* los árboles de las orillas de delante van por encima de la piscina y la pista */}
      {arboles.filter(([x, y]) => x >= 15 || y >= 15).map(arbol)}
      {CASAS.map(([x, y], i) => (
        <CasaChica key={i} pr={pr} x={x} y={y} luz={i === MI_CASA ? resalta : 0} />
      ))}
      {/* «mudanza»: las cajas llegan a la puerta de su casa */}
      {[[14.9, 13.1, 0], [14.9, 14.0, 0], [14.9, 13.5, 0.75]].map(([x, y, z], i) => {
        const e = spring({ frame: f - mudanza - i * 5, fps, config: { damping: 11 } });
        if (mudanza <= 0 || e < 0.01) return null;
        return <Caja key={i} pr={pr} x={x} y={y} z={z + (1 - e) * 3} w={0.8} d={0.8} h={0.75} top="#d6a86a" left="#a77a44" right="#bd8d52" />;
      })}
      {/* el brillo en «disfrutar» */}
      {brillo > 0.01 && [0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i / 6) * Math.PI * 2 + f / 50;
        return <circle key={i} cx={pix + Math.cos(a) * 140 * brillo} cy={piy - 40 + Math.sin(a) * 70 * brillo} r={7} fill={ORO} opacity={1 - Math.max(0, (f - c.disfrutar - 30) / 30)} />;
      })}
      {parejaE > 0 && (
        <g opacity={parejaE}>
          <g transform={`translate(0 ${-Math.abs(paso) * 4})`}><Persona x={qx - 22} y={qy} alto={96} pelo="#cfcfd2" ropa="#5b7a9a" /></g>
          <g transform={`translate(0 ${-Math.abs(Math.sin(f / 4.2 + 1.6)) * 4})`}><Persona x={qx + 20} y={qy + 8} alto={90} pelo="#e7e3dd" ropa="#b0645a" /></g>
        </g>
      )}
      {/* «disponible» en las casas que quedan */}
      {CASAS.map(([x, y], i) => {
        if (i === MI_CASA) return null;
        const [tx, ty] = pr([x + 1.25, y + 1.25, 3.2]);
        const e = spring({ frame: f - disponibles - i * 6, fps, config: { damping: 12 } });
        if (disponibles <= 0 || e < 0.01) return null;
        return (
          <g key={i} transform={`translate(${tx},${ty}) scale(${e})`}>
            <path d="M0 0 C -30 -38 -30 -84 0 -84 C 30 -84 30 -38 0 0 Z" fill="#43d17a" />
            <path d="M -13 -56 L -3 -46 L 14 -66" stroke="#0c1a10" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );
      })}
      <Etiqueta x={clx} y={cly - 70} texto="Áreas sociales" e={club * rotulos} />
      <Etiqueta x={pix + 30} y={piy - 120} texto="Piscinas" e={pisc * rotulos} />
      <Etiqueta x={acx + 60} y={acy - 110} texto="Actividades" e={act * rotulos} />
      <Etiqueta x={cax + 10} y={cay - 120} texto="Caminar" e={spring({ frame: f - c.caminar, fps, config: { damping: 13 } }) * rotulos} />
      {(() => {
        const [hx, hy] = pr([CASAS[MI_CASA][0] + 4.6, CASAS[MI_CASA][1] + 0.6, 2.2]);
        return <Etiqueta x={hx} y={hy - 30} texto="Tu casa" e={spring({ frame: f - tuCasa, fps, config: { damping: 11 } }) * interpolate(f, [disponibles - 12, disponibles], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />;
      })()}
    </g>
  );
}

// ───────────────────────── La llave: incentivos y financiamiento ─────────────────────────
function Llave({ f, fps, c }: { f: number; fps: number; c: Record<string, number> }) {
  const entra = spring({ frame: f - c.ademas, fps, config: { damping: 15 } });
  const etiqueta = spring({ frame: f - c.incentivos, fps, config: { damping: 7, stiffness: 120 } });
  const tarjeta = spring({ frame: f - c.financiamiento, fps, config: { damping: 15 } });
  const check = spring({ frame: f - c.principal, fps, config: { damping: 10 } });
  const giro = interpolate(entra, [0, 1], [-40, -18]) + Math.sin(f / 22) * 3;
  return (
    <g>
      <g transform={`translate(${interpolate(entra, [0, 1], [1300, 470])} 860) rotate(${giro})`}>
        <circle cx={-170} cy={0} r={95} fill="none" stroke="url(#oroLlave)" strokeWidth={42} />
        <rect x={-80} y={-22} width={360} height={44} rx={8} fill="url(#oroLlave)" />
        <rect x={190} y={18} width={34} height={60} rx={4} fill="url(#oroLlave)" />
        <rect x={240} y={18} width={30} height={42} rx={4} fill="url(#oroLlave)" />
        <rect x={-80} y={-22} width={360} height={10} fill="#fff6d8" opacity={0.35} />
        {/* la etiqueta colgada del aro */}
        {etiqueta > 0.01 && (
          <g transform={`translate(-170 60) rotate(${18 + (1 - etiqueta) * 40})`}>
            <line x1={0} y1={0} x2={0} y2={120} stroke="#e8dcc0" strokeWidth={5} />
            <g transform={`translate(0 120) scale(${Math.min(1, etiqueta * 1.2)})`}>
              <path d="M -150 0 L 150 0 L 150 120 L -150 120 Z" fill="#111" stroke={ORO} strokeWidth={5} />
              <circle cx={0} cy={22} r={9} fill={ORO} />
              <text y={88} textAnchor="middle" fontFamily="Figtree" fontWeight={800} fontSize={46} fill={ORO}>Incentivos</text>
            </g>
          </g>
        )}
      </g>
      {/* la letra pequeña, dicha en voz alta */}
      {[["Según la comunidad", c.dependiendo], ["y la constructora", c.constructora]].map(([t, fr], i) => {
        const e = spring({ frame: f - (fr as number), fps, config: { damping: 14 } });
        return <Etiqueta key={i} x={540} y={630 + i * 88} texto={t as string} e={e} gris />;
      })}
      {tarjeta > 0.01 && (
        <g transform={`translate(540 ${interpolate(tarjeta, [0, 1], [1700, 1240])})`}>
          <rect x={-380} y={-110} width={760} height={220} rx={34} fill="#14161b" stroke="#2c3038" strokeWidth={3} />
          <text x={-330} y={-28} fontFamily="Figtree" fontWeight={800} fontSize={54} fill="#fff">Financiamiento</text>
          <text x={-330} y={52} fontFamily="Figtree" fontWeight={600} fontSize={42} fill="#b9bec7">Vivienda principal</text>
          <g transform={`translate(270 10) scale(${check})`}>
            <circle r={58} fill={ORO} />
            <path d="M -26 2 L -6 22 L 28 -20" stroke="#111" strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>
      )}
    </g>
  );
}

// ───────────────────────── El cierre: agenda una asesoría ─────────────────────────
function Cierre({ f, fps, c }: { f: number; fps: number; c: Record<string, number> }) {
  const sube = spring({ frame: f - c.si, fps, config: { damping: 16 } });
  const boton = spring({ frame: f - c.si - 10, fps, config: { damping: 12 } });
  const toque = interpolate(f, [c.agenda + 8, c.agenda + 14, c.agenda + 22], [1, 0.93, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <g transform={`translate(540 ${interpolate(sube, [0, 1], [1900, 1262])})`}>
      <rect x={-420} y={-160} width={840} height={335} rx={44} fill="#121418" stroke="#2c3038" strokeWidth={3} />
      {FOTO ? (
        <>
          <clipPath id="fotoYosmar"><circle cx={-330} cy={-82} r={44} /></clipPath>
          <image href={staticFile(FOTO)} x={-374} y={-126} width={88} height={88} preserveAspectRatio="xMidYMid slice" clipPath="url(#fotoYosmar)" />
          <circle cx={-330} cy={-82} r={44} fill="none" stroke={ORO} strokeWidth={4} />
        </>
      ) : (
        <>
          <circle cx={-330} cy={-82} r={44} fill="#1d2027" stroke={ORO} strokeWidth={4} />
          <path d="M -352 -70 L -330 -100 L -308 -70 L -308 -58 L -352 -58 Z" fill={ORO} />
        </>
      )}
      <text x={-264} y={-68} fontFamily="Figtree" fontWeight={800} fontSize={46} fill="#fff">@yosmarrealtor</text>
      <g transform={`translate(0 ${70}) scale(${boton * toque})`}>
        <rect x={-360} y={-62} width={720} height={124} rx={62} fill={ORO} />
        <text y={18} textAnchor="middle" fontFamily="Figtree" fontWeight={800} fontSize={52} fill="#17120a">Agenda una asesoría</text>
      </g>
    </g>
  );
}

export default function Video() {
  const { f, fps, cue } = useVoz();
  const k = (a: number, b: number, e = Easing.inOut(Easing.cubic)) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
  const c = {
    existen: cue("existen"), comunidades: cue("comunidades"), florida: cue("Florida"), disenadas: cue("diseñadas"), c55: cue("cincuenta", 2),
    comunidades2: cue("comunidades", 2), sociales: cue("sociales"), piscinas: cue("piscinas"), actividades: cue("actividades"), caminar: cue("caminar"),
    disfrutar: cue("disfrutar"), mantener: cue("mantener"), enorme: cue("enorme"), ademas: cue("Además"), dependiendo: cue("dependiendo"),
    constructora: cue("constructora"), incentivos: cue("incentivos"), financiamiento: cue("financiamiento"), principal: cue("principal"),
    objetivo: cue("objetivo"), masCasa: cue("casa", 2), es2: cue("es", 2), sentido: cue("sentido"), si: cue("Si"), agenda: cue("agenda"),
    comunidades3: cue("comunidades", 3), mudanza: cue("mudanza"),
  };
  // tramos: cuánto se ve cada escena
  const e1 = 1 - k(c.existen - 4, c.comunidades + 6);
  const mapaIn = k(c.existen - 4, c.comunidades + 6, Easing.out(Easing.cubic));
  const mapaOut = k(c.comunidades2 - 12, c.comunidades2 + 10, Easing.in(Easing.cubic));
  const comIn = k(c.comunidades2 - 4, c.comunidades2 + 14, Easing.out(Easing.cubic));
  const divide = k(c.mantener - 6, c.mantener + 18);
  const llaveIn = k(c.ademas - 6, c.ademas + 10), llaveOut = k(c.objetivo - 10, c.objetivo + 4);
  const grande = c.objetivo - 6; // vuelve la casa grande, sola
  const encoge = k(c.es2 - 4, c.es2 + 26, Easing.inOut(Easing.cubic));
  const cierre = k(c.si - 4, c.si + 18);

  const [pinX, pinY] = geo(PINES[0][0], PINES[0][1]);
  const mapaZoom = interpolate(mapaIn, [0, 1], [1.4, 1]) * interpolate(mapaOut, [0, 1], [1, 5]) * interpolate(f, [c.comunidades, c.comunidades2], [1, 1.1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const comZoom = interpolate(comIn, [0, 1], [0.7, 1]);
  // la cámara visita cada cosa en su palabra: el club, la piscina, la pista; en «caminar» vuelve a verlo todo
  const visitas: [number, P3, number][] = [
    [c.comunidades2, [8, 8, 0], 1.2], [c.sociales - 4, [5, 5, 1.5], 1.38], [c.piscinas - 4, [11, 4.6, 0], 1.38],
    [c.actividades - 4, [5, 11, 0], 1.38], [c.caminar - 4, [8, 8, 0], 1.2],
  ];
  const ent: number[] = [], vx: number[] = [], vy: number[] = [], vz: number[] = [];
  visitas.forEach(([t, p, z]) => { const [px, py] = CP(p); ent.push(t, t + 16); vx.push(px, px); vy.push(py, py); vz.push(z, z); });
  vx.shift(); vy.shift(); vz.shift(); ent.shift();
  const ease = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const, easing: Easing.inOut(Easing.cubic) };
  const camX = interpolate(f, ent.slice(0, -1), vx.slice(0, -1), ease), camY = interpolate(f, ent.slice(0, -1), vy.slice(0, -1), ease);
  const camZ = interpolate(f, ent.slice(0, -1), vz.slice(0, -1), ease);
  // la comunidad: entera; en «mantener» baja a la mitad de abajo; al final, a la casa de la pareja
  const [mx, my] = CP([CASAS[MI_CASA][0] + 1.25, CASAS[MI_CASA][1] + 1.25, 0]);
  const vuelta = f >= grande ? encoge : 0;
  const comTx = `translate(540 ${1010 + 170 * divide * (1 - vuelta) - 170 * cierre}) scale(${(1 - 0.12 * cierre) * comZoom * interpolate(divide, [0, 1], [camZ, 0.66]) * (1 - vuelta) + vuelta * 1.32 * comZoom * (1 + 0 * divide) * (1 + 0.1 * vuelta) * interpolate(f, [c.si, c.si + 480], [1, 1.1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}) translate(${-interpolate(vuelta, [0, 1], [interpolate(divide, [0, 1], [camX, 540]), mx - 60])} ${-interpolate(vuelta, [0, 1], [interpolate(divide, [0, 1], [camY, 900]), my - 60])})`;
  const comOp = comIn * (f >= grande ? encoge : 1 - 0.75 * llaveIn);
  // la casa grande: arriba en «mantener»; sola y entera en «el objetivo»; se encoge en «Es comprar una casa»
  const casaArriba = `translate(540 640) scale(0.7) translate(-540 -820)`;
  const casaSola = `translate(540 ${880 - 200 * encoge}) scale(${1.05 * (1 - 0.85 * encoge)}) translate(-540 -820)`;
  const casaOp = f >= grande ? (1 - encoge) * k(grande, grande + 10) : divide * (1 - 0.75 * llaveIn);

  const golpes = [cue("habitaciones"), c.florida, c.c55, c.sociales, c.piscinas, c.actividades, c.caminar, c.enorme, c.incentivos, c.principal, c.es2 + 26, c.sentido, c.mudanza, c.agenda, c.comunidades3];
  const golpe = golpes.reduce((acc, g) => {
    const d = f - g;
    return acc + (d < 0 ? 0 : d < 3 ? (d / 3) * 0.04 : 0.04 * Math.exp(-(d - 3) / 9));
  }, 0);
  const entrada = interpolate(f, [0, 14], [1.14, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const kick = (1 + golpe) * entrada;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, #2a2116 0%, #0d0e11 55%, #08090b 100%)" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <g transform={`translate(540 960) scale(${kick}) translate(-540 -960)`}>
        <defs>
          <linearGradient id="parLuz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2c3340" /><stop offset="1" stopColor="#1d222b" /></linearGradient>
          <radialGradient id="halo"><stop offset="0" stopColor="#f3c27a" stopOpacity="0.35" /><stop offset="1" stopColor="#f3c27a" stopOpacity="0" /></radialGradient>
          <linearGradient id="sueloSalon" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#8a6338" /><stop offset="1" stopColor="#5e4226" /></linearGradient>
          <linearGradient id="camino" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#c98f3c" /><stop offset="0.85" stopColor="#E9B35A" /><stop offset="1" stopColor="#E9B35A" stopOpacity="0" /></linearGradient>
          <linearGradient id="piso" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#08090b" stopOpacity="0" /><stop offset="0.45" stopColor="#08090b" stopOpacity="0.92" /><stop offset="1" stopColor="#08090b" /></linearGradient>
          <linearGradient id="sombraArriba" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#090a0d" stopOpacity="0.95" /><stop offset="0.5" stopColor="#090a0d" stopOpacity="0.8" /><stop offset="1" stopColor="#090a0d" stopOpacity="0" /></linearGradient>
          <radialGradient id="zonaCentral"><stop offset="0" stopColor="#E9B35A" stopOpacity="0.45" /><stop offset="1" stopColor="#E9B35A" stopOpacity="0.05" /></radialGradient>
          <linearGradient id="agua" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#5fd0ee" /><stop offset="1" stopColor="#1f8fb8" /></linearGradient>
          <linearGradient id="oroLlave" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffe3a3" /><stop offset="0.5" stopColor="#E9B35A" /><stop offset="1" stopColor="#a8742c" /></linearGradient>
        </defs>
        {e1 > 0.001 && (
          <g opacity={e1} transform={`translate(540 960) scale(${1 - 0.3 * (1 - e1)}) translate(-540 -960)`}>
            <Escena1 f={f} fps={fps} cue={cue} />
          </g>
        )}
        {mapaIn > 0.001 && mapaOut < 0.999 && (
          <g opacity={mapaIn * (1 - mapaOut)} transform={`translate(${pinX} ${pinY}) scale(${mapaZoom}) translate(${-pinX} ${-pinY})`}>
            <Mapa f={f} fps={fps} fFlorida={c.florida} fDisenadas={c.disenadas} f55={c.c55} />
          </g>
        )}
        {casaOp > 0.001 && (
          <g opacity={casaOp} transform={f >= grande ? casaSola : casaArriba}>
            <Casa f={f + 1000} fps={fps} pulso={f - c.masCasa} apaga={f >= grande ? 0 : 0.98} />
          </g>
        )}
        {f < grande && divide > 0.01 && ["Jardín", "Techo", "Reparaciones"].map((t, i) => (
          <Etiqueta key={t} x={[230, 850, 850][i]} y={[560, 600, 820][i]} texto={t} e={spring({ frame: f - c.mantener - 4 - i * 6, fps, config: { damping: 13 } }) * (1 - llaveIn)} gris />
        ))}
        {comOp > 0.001 && (
          <g opacity={comOp} transform={comTx}>
            <Comunidad f={f} fps={fps} c={c} resalta={f >= grande ? encoge : 0} disponibles={c.comunidades3} rotulos={(1 - (f >= grande ? encoge : 0)) * (f >= grande ? 1 : 1 - llaveIn)} tuCasa={c.sentido} paseo={f >= grande ? 0 : 1} mudanza={c.mudanza} />
            {f >= grande && encoge > 0.3 && (
              <g>
                <Persona x={mx - 120} y={my + 70} alto={96} pelo="#cfcfd2" ropa="#5b7a9a" />
                <Persona x={mx - 78} y={my + 80} alto={90} pelo="#e7e3dd" ropa="#b0645a" />
              </g>
            )}
          </g>
        )}
        {llaveIn > 0.001 && llaveOut < 0.999 && (
          <g opacity={llaveIn * (1 - llaveOut)}>
            <Llave f={f} fps={fps} c={c} />
          </g>
        )}
        </g>
        {/* una sombra suave detrás del subtítulo, para que nunca se lea encima de algo */}
        <rect x={0} y={0} width={1080} height={600} fill="url(#sombraArriba)" />
        {cierre > 0.001 && <Cierre f={f} fps={fps} c={c} />}
      </svg>
    </AbsoluteFill>
  );
}
