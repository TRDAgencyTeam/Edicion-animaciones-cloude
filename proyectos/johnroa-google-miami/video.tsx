// John Roa — Los fundadores de Google acaban de comprar en Miami (v2).
// Capas, de atrás adelante: la toma de John → los gráficos que van DETRÁS de él → John recortado → las escenas a
// pantalla completa (B-roll, mapas, portada) → el subtítulo del motor. Cámara (golpes de zoom y temblor) sobre todo.
// Marca: rojo #B91E23, granate #720E10, gris #7E9297, azul noche #042B3F; Poppins + Playfair Display.
// Zona segura IG: lo importante entre y 285 y y 1440, x < 950 desde y 1050 (la portada se recorta a 4:5 en el perfil).
import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, interpolate, spring, Easing, delayRender, continueRender } from "remotion";
import { useVoz } from "@motor";
import MAPA from "./mapa-eeuu.json";

const SANS = "Poppins";
const SERIF = "Playfair Display";
if (typeof document !== "undefined") {
  const h = delayRender("letras de la marca");
  const caras = [
    new FontFace(SANS, `url(${staticFile("letras/poppins-500.woff2")})`, { weight: "500" }),
    new FontFace(SANS, `url(${staticFile("letras/poppins-700.woff2")})`, { weight: "700" }),
    new FontFace(SANS, `url(${staticFile("letras/poppins-800.woff2")})`, { weight: "800" }),
    new FontFace(SERIF, `url(${staticFile("letras/playfair-italic.woff2")})`, { style: "italic", weight: "400 900" }),
  ];
  Promise.all(caras.map((c) => c.load())).then((cs) => { cs.forEach((c) => document.fonts.add(c)); continueRender(h); });
}

const ROJO = "#B91E23";
const GRANATE = "#720E10";
const GRIS = "#7E9297";
const NOCHE = "#042B3F";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const sombra = "0 8px 30px rgba(0,0,0,0.55)";

type Estado = { id: string; nombre: string; d: string; c: [number, number] };
const ESTADOS = MAPA as unknown as Estado[];
const CA = ESTADOS.find((e) => e.id === "06")!;
const FL = ESTADOS.find((e) => e.id === "12")!;
const DENVER: [number, number] = [318, 292];
const MIAMI: [number, number] = [806, 578];

function useMuelle(desde: number, damping = 13, mass = 0.6) {
  const { f, fps } = useVoz();
  return spring({ frame: f - desde, fps, config: { damping, mass } });
}

// ───────────────────────── piezas ─────────────────────────

/** escena a pantalla completa: entra con un golpe de zoom y un destello */
const Escena: React.FC<{ desde: number; hasta: number; children: React.ReactNode }> = ({ desde, hasta, children }) => {
  const { f } = useVoz();
  if (f < desde || f >= hasta) return null;
  const e = interpolate(f, [desde, desde + 7], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const s = desde <= 0 ? 1 : interpolate(e, [0, 1], [1.25, 1]);
  const blanco = desde > 0 ? interpolate(f, [desde, desde + 5], [0.55, 0], clamp) : 0;
  return (
    <AbsoluteFill style={{ transform: `scale(${s})` }}>
      {children}
      <AbsoluteFill style={{ background: "#fff", opacity: blanco }} />
    </AbsoluteFill>
  );
};

/** vídeo de fondo que se va acercando */
const Fondo: React.FC<{ src: string; desde: number; hasta: number; zoom?: [number, number]; oscuro?: number }> = ({ src, desde, hasta, zoom = [1.2, 1.0], oscuro = 0.35 }) => {
  const { f } = useVoz();
  const s = interpolate(f, [desde, hasta], zoom, clamp);
  return (
    <AbsoluteFill>
      <Sequence from={desde} durationInFrames={Math.max(1, hasta - desde)} layout="none">
        <AbsoluteFill style={{ transform: `scale(${s})` }}>
          <OffthreadVideo src={staticFile(src)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </AbsoluteFill>
      </Sequence>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(4,43,63,${oscuro + 0.3}) 0%, rgba(4,43,63,${oscuro * 0.4}) 40%, rgba(4,43,63,${oscuro * 0.4}) 55%, rgba(0,0,0,${oscuro + 0.3}) 85%)` }} />
    </AbsoluteFill>
  );
};

/** texto que entra de golpe (escala grande → 1) */
const Golpe: React.FC<{ desde: number; children: React.ReactNode; style?: React.CSSProperties; desdeEscala?: number }> = ({ desde, children, style, desdeEscala = 2.2 }) => {
  const { f } = useVoz();
  const e = useMuelle(desde, 12, 0.5);
  if (f < desde) return null;
  return <div style={{ position: "absolute", transform: `scale(${interpolate(e, [0, 1], [desdeEscala, 1])})`, opacity: Math.min(1, e * 3), ...style }}>{children}</div>;
};

/** foto recortada tipo pegatina, con nombre */
const Pegatina: React.FC<{ src: string; desde: number; x: number; y: number; alto: number; giro: number; nombre?: string; detalle?: string; lado?: "izq" | "der" }> = ({ src, desde, x, y, alto, giro, nombre, detalle, lado = "izq" }) => {
  const { f, fps } = useVoz();
  const e = useMuelle(desde, 11, 0.55);
  if (f < desde) return null;
  const flota = Math.sin(((f - desde) / fps) * 2.2) * 6;
  return (
    <div style={{ position: "absolute", left: x, top: y + flota, transform: `translateY(${(1 - e) * 500}px) rotate(${giro * e}deg) scale(${0.7 + 0.3 * e})`, transformOrigin: "50% 100%" }}>
      <Img src={staticFile(src)} style={{ height: alto, filter: "drop-shadow(0 18px 30px rgba(0,0,0,0.55))" }} />
      {nombre && (
        <div style={{ position: "absolute", bottom: 40, [lado === "izq" ? "left" : "right"]: 10, background: "#fff", padding: "10px 22px", borderLeft: `10px solid ${ROJO}`, boxShadow: sombra, whiteSpace: "nowrap", transform: `rotate(${-giro * 0.6}deg)` }}>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 44, color: NOCHE, lineHeight: 1.05 }}>{nombre}</div>
          {detalle && <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 30, color: GRANATE }}>{detalle}</div>}
        </div>
      )}
    </div>
  );
};

/** pin de mapa que cae */
const Pin: React.FC<{ desde: number; x: number; y: number; texto: string }> = ({ desde, x, y, texto }) => {
  const { f } = useVoz();
  const e = useMuelle(desde, 10, 0.5);
  if (f < desde) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translateY(${(1 - e) * -160}px) scale(${0.5 + 0.5 * e})`, opacity: Math.min(1, e * 2), transformOrigin: "left bottom" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, background: "rgba(4,43,63,0.92)", border: `4px solid ${ROJO}`, borderRadius: 70, padding: "16px 34px 16px 20px", boxShadow: sombra }}>
        <svg width="54" height="68" viewBox="0 0 24 30"><path d="M12 0C5.4 0 0 5.2 0 11.7 0 20.5 12 30 12 30s12-9.5 12-18.3C24 5.2 18.6 0 12 0z" fill={ROJO} /><circle cx="12" cy="11.5" r="4.6" fill="#fff" /></svg>
        <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 60, color: "#fff" }}>{texto}</span>
      </div>
    </div>
  );
};

/** número que cuenta */
const Cuenta: React.FC<{ desde: number; hasta: number; de: number; a: number; dec?: number; sufijo?: string; style?: React.CSSProperties }> = ({ desde, hasta, de, a, dec = 0, sufijo = "", style }) => {
  const { f } = useVoz();
  const v = interpolate(f, [desde, hasta], [de, a], { ...clamp, easing: Easing.out(Easing.cubic) });
  return <span style={style}>{v.toFixed(dec).replace(".", ",")}{sufijo}</span>;
};

/** mapa de EE. UU. con cámara: centro (cx, cy) en coordenadas del mapa y zoom */
const Mapa: React.FC<{ cx: number; cy: number; zoom: number; color: (id: string) => string; children?: React.ReactNode }> = ({ cx, cy, zoom, color, children }) => {
  const W = 1080, H = 1920, base = 1.35;
  const k = base * zoom;
  const tx = W / 2 - cx * k, ty = 880 - cy * k;
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <g transform={`translate(${tx},${ty}) scale(${k})`}>
        {ESTADOS.map((e) => <path key={e.id} d={e.d} fill={color(e.id)} stroke={NOCHE} strokeWidth={1.4 / k} />)}
        {children}
      </g>
    </svg>
  );
};

// ───────────────────────── el vídeo ─────────────────────────

export default function Video() {
  const { f, fps, cue, cueFin, frames } = useVoz();
  const F = (s: number) => Math.round(s * fps);

  const google1 = cue("Google");
  const miami1 = cue("Miami");
  const al = cue("al");
  const cuadruplico = cue("cuadruplicó");
  const oficinas = cue("oficinas");
  const yEsQue = cue("Y", 1, cue("Brickell"));
  const coincidencia = cue("coincidencia");
  const senal = cue("señal");
  const larry = cue("Larry");
  const sergey = cue("Sergey");
  const millones = cue("millones");
  const coconut = cue("Coconut");
  const beach = cue("Beach");
  const yJusto = cue("Y", 1, beach);
  const compania = cue("compañía");
  const cuatro = cue("cuatro");
  const financiero = cue("financiero");
  const yEsto = cue("Y", 1, financiero);
  const palantir = cue("Palantir");
  const miamiPal = cue("Miami", 1, palantir);
  const ken = cue("Ken");
  const torre = cue("torre");
  const finBrickell = cueFin("Brickell", 1, ken);
  const quiere = cue("Quiere");
  const capital1 = cue("capital");
  const reacciona = cue("reacciona");
  const alto = cue("alto");
  const porQue = cue("Por", 1, alto);
  const mientras = cue("Mientras");
  const california = cue("California");
  const impuestos = cue("impuestos");
  const florida = cue("Florida");
  const cero = cue("cero");
  const proteger = cue("proteger");
  const asi = cue("Así");
  const estilo = cue("estilo");
  const esUna = cue("es", 1, cue("vida"));
  const decision2 = cue("decisión", 1, esUna);
  const financiera = cue("financiera");
  const comenta = cue("Comenta");
  const brickellCta = cue("Brickell", 1, comenta);
  const oportunidades = cue("oportunidades");

  // escenas a pantalla completa (tapan a John)
  const portada = [0, al - 1] as const;
  const oficinas1 = [al - 1, yEsQue - 1] as const;
  const fundadores = [larry - 2, coconut - 2] as const;
  const zonas = [coconut - 2, yJusto - 1] as const;
  const oficinas2 = [yJusto - 1, yEsto - 1] as const;
  const palantirE = [palantir - 2, ken - 1] as const;
  const citadel = [ken - 1, quiere - 1] as const;
  const fiscal = [mientras - 1, asi - 1] as const;
  const llenas = [portada, oficinas1, fundadores, zonas, oficinas2, palantirE, citadel, fiscal];
  const johnSeVe = !llenas.some(([a, b]) => f >= a && f < b);

  // cámara: golpes de zoom y temblor en las palabras fuertes
  const golpes = [google1, miami1, cuadruplico, senal, millones, cuatro, palantir, alto, cero, decision2, financiera, brickellCta];
  let zoom = 1, tx = 0, ty = 0;
  for (const g of golpes) {
    const d = f - g;
    if (d >= 0 && d < 14) {
      const k = Math.exp(-d / 4);
      zoom += 0.06 * k;
      tx += Math.sin(d * 2.9) * 14 * k;
      ty += Math.cos(d * 3.7) * 10 * k;
    }
  }
  // «es una decisión financiera»: la cámara se acerca a John y se queda hasta el cierre
  const johnZoom = interpolate(f, [decision2 - 4, financiera + 6], [1, 1.22], { ...clamp, easing: Easing.out(Easing.cubic) }) * interpolate(f, [comenta - 6, comenta + 4], [1, 1 / 1.22], clamp);
  // la cámara respira siempre: nunca hay un segundo quieto
  zoom *= 1.03 + 0.025 * Math.sin(f / 40);
  tx += Math.sin(f / 55) * 10;
  const rojoGrande = interpolate(f, [decision2 - 3, decision2 + 3, comenta - 4, comenta + 2], [0, 1, 1, 0], clamp);

  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${tx}px, ${ty}px) scale(${zoom})`, transformOrigin: "50% 42%" }}>
        {/* 1. John */}
        <AbsoluteFill style={{ transform: `scale(${johnZoom})`, transformOrigin: "50% 100%" }}>
          <OffthreadVideo src={staticFile("john.mp4")} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </AbsoluteFill>

        {/* 2. lo que va DETRÁS de John */}
        <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 40%, ${ROJO} 0%, ${GRANATE} 60%, #1a0204 100%)`, opacity: rojoGrande * 0.62 }} />
        <Detras {...{ yEsQue, coincidencia, senal, larry, yEsto, quiere, capital1, reacciona, alto, porQue, mientras, asi, estilo, esUna, decision2, financiera, comenta, brickellCta, oportunidades }} />

        {/* 3. John recortado, encima de lo de detrás */}
        <AbsoluteFill style={{ opacity: johnSeVe ? 1 : 0, transform: `scale(${johnZoom})`, transformOrigin: "50% 100%" }}>
          <OffthreadVideo src={staticFile("john_recorte.webm")} transparent muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </AbsoluteFill>

        {/* 4. escenas a pantalla completa */}
        <Escena desde={portada[0]} hasta={portada[1]}>
          <Portada fund={cue("fundadores")} google={google1} comprar={cue("comprar")} prop={cue("propiedades")} miami={miami1} />
        </Escena>

        <Escena desde={oficinas1[0]} hasta={oficinas1[1]}>
          <Fondo src="brickell_rise.mp4" desde={oficinas1[0]} hasta={oficinas1[1]} zoom={[1.35, 1.05]} />
          <Golpe desde={al} style={{ left: 80, top: 330 }}>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 92, color: "#fff", lineHeight: 1, textShadow: sombra }}>GOOGLE</div>
          </Golpe>
          <Golpe desde={cuadruplico} style={{ left: 80, top: 430 }} desdeEscala={3.5}>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 330, color: "#fff", lineHeight: 0.9, textShadow: sombra }}>×4</div>
          </Golpe>
          <Golpe desde={oficinas} style={{ left: 80, top: 760 }}>
            <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 70, color: "#fff", background: ROJO, padding: "4px 24px" }}>sus oficinas en Brickell</div>
          </Golpe>
        </Escena>

        <Escena desde={fundadores[0]} hasta={fundadores[1]}>
          <Fondo src="venetian.mp4" desde={fundadores[0]} hasta={fundadores[1]} zoom={[1.3, 1.05]} oscuro={0.45} />
          <Pegatina src="page.png" desde={larry} x={10} y={300} alto={680} giro={-5} nombre="Larry Page" detalle="cofundador de Google" />
          <Pegatina src="brin.png" desde={sergey} x={440} y={320} alto={680} giro={5} nombre="Sergey Brin" detalle="cofundador de Google" lado="der" />
          <Golpe desde={millones} style={{ left: 0, right: 0, top: 1010, display: "flex", justifyContent: "center" }} desdeEscala={3}>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 80, color: "#fff", background: ROJO, padding: "6px 30px", boxShadow: sombra, transform: "rotate(-2deg)" }}>$ CIENTOS DE MILLONES</div>
          </Golpe>
        </Escena>

        <Escena desde={zonas[0]} hasta={zonas[1]}>
          <Fondo src="mb_canal.mp4" desde={zonas[0]} hasta={zonas[1]} zoom={[1.4, 1.1]} />
          <Pin desde={coconut} x={80} y={380} texto="Coconut Grove" />
          <Pin desde={beach - 3} x={80} y={560} texto="Miami Beach" />
        </Escena>

        <Escena desde={oficinas2[0]} hasta={oficinas2[1]}>
          <Fondo src="brickell_bldg.mp4" desde={oficinas2[0]} hasta={oficinas2[1]} zoom={[1.45, 1.0]} oscuro={0.5} />
          <Oficinas compania={compania} cuatro={cuatro} financiero={financiero} />
        </Escena>

        <Escena desde={palantirE[0]} hasta={palantirE[1]}>
          <Palantir desde={palantirE[0]} palantir={palantir} miami={miamiPal} />
        </Escena>

        <Escena desde={citadel[0]} hasta={citadel[1]}>
          <Fondo src="cranes.mp4" desde={citadel[0]} hasta={citadel[1]} zoom={[1.3, 1.05]} oscuro={0.55} />
          <Citadel desde={citadel[0]} torre={torre} fin={finBrickell} />
        </Escena>

        <Escena desde={fiscal[0]} hasta={fiscal[1]}>
          <Fiscal desde={fiscal[0]} california={california} impuestos={impuestos} florida={florida} cero={cero} proteger={proteger} />
        </Escena>
      </AbsoluteFill>

      {/* música: entra fuerte con la portada, baja bajo la voz, se corta antes del gran momento y vuelve */}
      <Audio
        src={staticFile("sonidos/musica_hiphop1.mp3")}
        startFrom={F(20)}
        volume={(fr) => {
          const base = interpolate(fr, [0, 6, F(1.2)], [0, 0.3, 0.12], clamp);
          const corte = interpolate(fr, [decision2 - 8, decision2 - 2, financiera + 10, financiera + 22], [1, 0, 0, 1], clamp);
          const fin = interpolate(fr, [frames - F(1.2), frames - 1], [1, 0], clamp);
          return base * corte * fin;
        }}
      />
    </AbsoluteFill>
  );
}

// ───────────────────────── escenas ─────────────────────────

/** fotograma 0 = portada de IG: John, los dos fundadores y la promesa, todo ya montado */
const Portada: React.FC<{ fund: number; google: number; comprar: number; prop: number; miami: number }> = ({ fund, google, comprar, prop, miami }) => {
  const { f, fps } = useVoz();
  const portada = f === 0; // el fotograma 0 es la portada de IG: quieto y compuesto; desde el 1, todo se mueve
  const t = f / fps;
  const golpe = (d: number, k = 0.08) => (!portada && f >= d ? 1 + k * Math.exp(-(f - d) / 4) : 1);
  const entrada = portada ? 1 : interpolate(f, [1, 10], [1.3, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const camara = entrada * (portada ? 1 : 1 + t * 0.05) * golpe(google, 0.06) * golpe(miami, 0.08);
  const muelle = (d: number) => (portada ? 1 : spring({ frame: f - d, fps, config: { damping: 11, mass: 0.55 } }));
  const ePage = muelle(Math.min(fund, 8)), eBrin = muelle(Math.min(google, 13));
  const flota = (fase: number) => (portada ? 0 : Math.sin(t * 2.4 + fase) * 10);
  const linea = (d: number) => {
    const e = muelle(d);
    return { transform: `scale(${interpolate(e, [0, 1], [1.8, 1])})`, opacity: Math.min(1, e * 3) };
  };
  const desliza = portada ? 0 : (f * 9) % 1000;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${camara})`, transformOrigin: "50% 55%" }}>
        <AbsoluteFill style={{ transform: `scale(${1.15 + t * 0.04}) translateX(${portada ? 0 : -t * 12}px)` }}>
          <OffthreadVideo src={staticFile("brickell_open.mp4")} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </AbsoluteFill>
        <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(4,43,63,0.85) 0%, rgba(4,43,63,0.35) 38%, rgba(114,14,16,0.45) 75%, rgba(20,2,4,0.9) 100%)` }} />
        <div style={{ position: "absolute", left: -1000 + desliza, top: 640, whiteSpace: "nowrap", fontFamily: SANS, fontWeight: 800, fontSize: 280, letterSpacing: -8, color: "rgba(255,255,255,0.08)", WebkitTextStroke: "3px rgba(255,255,255,0.42)", transform: `scale(${golpe(google, 0.1)})` }}>
          {portada ? <span style={{ display: "inline-block", width: 3080, textAlign: "center" }}>GOOGLE</span> : "GOOGLE GOOGLE GOOGLE GOOGLE"}
        </div>
        {/* Larry y Sergey: en la portada, quietos; en el gancho, entran volando */}
        <Img src={staticFile("page.png")} style={{ position: "absolute", left: -40, top: 700 + flota(0), height: 620, transform: `translateX(${(1 - ePage) * -700}px) rotate(${-7 * ePage - 20 * (1 - ePage)}deg) scale(${golpe(prop, 0.06)})`, filter: "drop-shadow(0 16px 30px rgba(0,0,0,0.6))" }} />
        <Img src={staticFile("brin.png")} style={{ position: "absolute", right: -60, top: 710 + flota(2), height: 620, transform: `translateX(${(1 - eBrin) * 700}px) rotate(${7 * eBrin + 20 * (1 - eBrin)}deg) scale(${golpe(prop, 0.06)})`, filter: "drop-shadow(0 16px 30px rgba(0,0,0,0.6))" }} />
        {portada ? (
          <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: "translate(-20px, -830px) scale(1.6)", transformOrigin: "0 0" }}>
            <Img src={staticFile("john_portada.png")} style={{ width: 1080, height: 1920, filter: "drop-shadow(0 20px 40px rgba(0,0,0,0.6))" }} />
          </div>
        ) : (
          <AbsoluteFill style={{ transform: "scale(0.78)", transformOrigin: "50% 100%", filter: "drop-shadow(0 20px 40px rgba(0,0,0,0.6))" }}>
            <OffthreadVideo src={staticFile("john_recorte.webm")} transparent muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </AbsoluteFill>
        )}
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 60, right: 60, top: 300, textAlign: "center" }}>
        <div style={{ display: "inline-block", fontFamily: SANS, fontWeight: 800, fontSize: 40, letterSpacing: 4, color: "#fff", background: ROJO, padding: "6px 22px", marginBottom: 16, ...linea(1) }}>MIAMI · REAL ESTATE</div>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 84, lineHeight: 1, color: "#fff", textShadow: sombra, ...linea(3) }}>LOS FUNDADORES</div>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 84, lineHeight: 1, color: "#fff", textShadow: sombra, ...linea(6), transform: `${linea(6).transform} scale(${golpe(google, 0.1)})` }}>DE GOOGLE</div>
        <div style={{ display: "inline-block", marginTop: 14, fontFamily: SERIF, fontStyle: "italic", fontWeight: 800, fontSize: 80, color: "#fff", background: ROJO, padding: "0 28px 8px", boxShadow: sombra, opacity: linea(9).opacity, transform: `${linea(9).transform} rotate(-2deg) scale(${golpe(comprar, 0.1) * golpe(miami, 0.12)})` }}>compraron en Miami</div>
      </div>
    </AbsoluteFill>
  );
};

/** ×1 → ×4: cuatro plantas de oficina que caen una tras otra */
const Oficinas: React.FC<{ compania: number; cuatro: number; financiero: number }> = ({ compania, cuatro, financiero }) => {
  const { f, fps } = useVoz();
  const caidas = [compania, cuatro - 6, cuatro - 3, cuatro];
  const n = caidas.filter((c) => f >= c).length;
  return (
    <>
      <div style={{ position: "absolute", left: 80, top: 320, display: "flex", flexDirection: "column-reverse", gap: 14, height: 540 }}>
        {caidas.map((c, i) => {
          const s = spring({ frame: f - c, fps, config: { damping: 11, mass: 0.5 } });
          if (f < c) return <div key={i} style={{ height: 120 }} />;
          return (
            <div key={i} style={{ width: 420, height: 120, background: i === 0 ? GRIS : ROJO, borderRadius: 10, boxShadow: sombra, transform: `translateY(${(1 - s) * -700}px)`, display: "flex", alignItems: "center", paddingLeft: 26, gap: 14 }}>
              {Array.from({ length: 6 }).map((_, k) => <div key={k} style={{ width: 44, height: 64, background: "rgba(255,255,255,0.75)", borderRadius: 4 }} />)}
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 560, top: 340, fontFamily: SANS, fontWeight: 800, fontSize: 280, color: "#fff", lineHeight: 0.9, textShadow: sombra, transform: `scale(${f >= cuatro ? 1 + 0.25 * Math.exp(-(f - cuatro) / 5) : 1})`, transformOrigin: "left center" }}>×{Math.max(1, n)}</div>
      <Golpe desde={cuatro + 4} style={{ left: 80, top: 920 }}>
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 66, color: "#fff", background: ROJO, padding: "4px 24px", boxShadow: sombra }}>más espacio en Brickell</div>
      </Golpe>
    </>
  );
};

/** Palantir: la sede vuela de Denver a Miami */
const Palantir: React.FC<{ desde: number; palantir: number; miami: number }> = ({ desde, palantir, miami }) => {
  const { f } = useVoz();
  const p = interpolate(f, [palantir + 4, miami + 4], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const cx = interpolate(p, [0, 1], [DENVER[0], MIAMI[0] - 60]);
  const cy = interpolate(p, [0, 1], [DENVER[1], MIAMI[1] - 80]);
  const zoom = interpolate(f, [desde, palantir + 4, (palantir + miami) / 2, miami + 10], [1.7, 1.7, 1.05, 1.9], clamp);
  const ctrl: [number, number] = [(DENVER[0] + MIAMI[0]) / 2, Math.min(DENVER[1], MIAMI[1]) - 200];
  const b = (t: number) => [
    (1 - t) ** 2 * DENVER[0] + 2 * (1 - t) * t * ctrl[0] + t * t * MIAMI[0],
    (1 - t) ** 2 * DENVER[1] + 2 * (1 - t) * t * ctrl[1] + t * t * MIAMI[1],
  ];
  const [ax, ay] = b(p);
  const llega = f >= miami + 4;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 40%, #0a4a6a 0%, ${NOCHE} 70%)` }}>
      <Mapa cx={cx} cy={cy} zoom={zoom} color={(id) => (id === "08" ? GRIS : id === "12" && llega ? ROJO : "#0d5a80")}>
        <path d={`M${DENVER[0]},${DENVER[1]} Q${ctrl[0]},${ctrl[1]} ${MIAMI[0]},${MIAMI[1]}`} fill="none" stroke="#fff" strokeWidth={3} strokeDasharray="10 8" opacity={0.35} />
        <circle cx={DENVER[0]} cy={DENVER[1]} r={9} fill={GRIS} />
        <circle cx={ax} cy={ay} r={14} fill={ROJO} stroke="#fff" strokeWidth={4} />
        {llega && <circle cx={MIAMI[0]} cy={MIAMI[1]} r={14 + (f - miami - 4) * 2.2} fill="none" stroke={ROJO} strokeWidth={4} opacity={Math.max(0, 1 - (f - miami - 4) / 20)} />}
      </Mapa>
      <Golpe desde={palantir} style={{ left: 80, top: 310 }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 110, color: "#fff", letterSpacing: 2, textShadow: sombra }}>PALANTIR</div>
      </Golpe>
      <Golpe desde={palantir + 6} style={{ left: 80, top: 450 }}>
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 60, color: "#fff", background: ROJO, padding: "2px 22px" }}>mudó su sede global</div>
      </Golpe>
      <div style={{ position: "absolute", left: 80, top: 560, display: "flex", gap: 20, alignItems: "center", fontFamily: SANS, fontWeight: 800, fontSize: 58, color: "#fff", textShadow: sombra }}>
        <span style={{ color: GRIS, textDecoration: f > miami ? `line-through ${ROJO} 6px` : "none" }}>DENVER</span>
        <span>→</span>
        <span style={{ opacity: llega ? 1 : 0.25 }}>MIAMI</span>
      </div>
      <div style={{ position: "absolute", left: 80, top: 650, fontFamily: SANS, fontWeight: 500, fontSize: 34, color: GRIS }}>Febrero 2026 · Aventura, Miami-Dade</div>
    </AbsoluteFill>
  );
};

/** Citadel: la torre de Ken Griffin sube planta a planta */
const Citadel: React.FC<{ desde: number; torre: number; fin: number }> = ({ desde, torre, fin }) => {
  const { f } = useVoz();
  const pisos = 54;
  const p = interpolate(f, [desde + 4, fin], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) });
  const hechos = Math.round(p * pisos);
  const altoPiso = 15, ancho = 260, x0 = 640, base = 1400;
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: hechos }).map((_, i) => {
          const w = ancho * (1 - 0.28 * (i / pisos));
          const y = base - (i + 1) * altoPiso;
          return <rect key={i} x={x0 + (ancho - w) / 2} y={y} width={w} height={altoPiso - 3} fill={i === hechos - 1 ? "#fff" : i % 10 === 9 ? ROJO : "rgba(220,235,245,0.92)"} />;
        })}
        {hechos >= pisos && <rect x={x0 + ancho / 2 - 3} y={base - pisos * altoPiso - 70} width={6} height={70} fill="#fff" />}
      </svg>
      <Golpe desde={desde + 2} style={{ left: 70, top: 310 }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 96, color: "#fff", textShadow: sombra, lineHeight: 1 }}>CITADEL</div>
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 48, color: "#fff" }}>de Ken Griffin</div>
      </Golpe>
      <Golpe desde={torre} style={{ left: 70, top: 500 }}>
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 52, color: "#fff", background: ROJO, padding: "2px 20px", boxShadow: sombra }}>su torre global</div>
      </Golpe>
      <div style={{ position: "absolute", left: 70, top: 620, fontFamily: SANS, fontWeight: 800, color: "#fff", textShadow: sombra }}>
        <Cuenta desde={desde + 4} hasta={fin} de={0} a={314} sufijo=" m" style={{ fontSize: 150, lineHeight: 1 }} />
        <div style={{ fontSize: 40, fontWeight: 700 }}>{hechos} plantas</div>
      </div>
      <div style={{ position: "absolute", left: 70, top: 900, fontFamily: SANS, fontWeight: 500, fontSize: 34, color: "#fff", lineHeight: 1.35, textShadow: sombra }}>
        1201 Brickell Bay Drive<br />Foster + Partners
      </div>
    </>
  );
};

/** California → Florida: la cámara vuela por el mapa y el dinero cruza el país */
const Fiscal: React.FC<{ desde: number; california: number; impuestos: number; florida: number; cero: number; proteger: number }> = ({ desde, california, impuestos, florida, cero, proteger }) => {
  const { f, fps } = useVoz();
  const viaje = interpolate(f, [florida - 10, florida + 8], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const cx = interpolate(viaje, [0, 1], [CA.c[0] + 40, FL.c[0] + 10]);
  const cy = interpolate(viaje, [0, 1], [CA.c[1] - 10, FL.c[1] - 10]);
  const zoom = interpolate(viaje, [0, 0.5, 1], [2.6, 1.1, 2.8]) * (1 + 0.02 * ((f - desde) / fps));
  const caLatido = f >= california ? 0.5 + 0.5 * Math.sin((f - california) / 3) : 0;
  const flOn = f >= cero;
  const ctrl: [number, number] = [(CA.c[0] + FL.c[0]) / 2, 120];
  const billetes = f < impuestos ? null : Array.from({ length: 16 }).map((_, i) => {
    const t = ((f - impuestos) / 26 + i / 16) % 1;
    const x = (1 - t) ** 2 * CA.c[0] + 2 * (1 - t) * t * ctrl[0] + t * t * FL.c[0];
    const y = (1 - t) ** 2 * CA.c[1] + 2 * (1 - t) * t * ctrl[1] + t * t * FL.c[1];
    return <text key={i} x={x} y={y} fontSize={22} fontFamily={SANS} fontWeight={800} fill="#7CFC9A" opacity={Math.sin(t * Math.PI)} textAnchor="middle">$</text>;
  });
  const sacude = (d: number, a: number) => (f >= d && f < d + 12 ? Math.sin((f - d) * 3) * a * Math.exp(-(f - d) / 4) : 0);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 40%, #0a4a6a 0%, ${NOCHE} 75%)` }}>
      <AbsoluteFill style={{ transform: `translate(${sacude(cero, 18)}px, ${sacude(cero, 12)}px)` }}>
        <Mapa cx={cx} cy={cy} zoom={zoom} color={(id) => (id === "06" ? `rgba(185,30,35,${0.55 + 0.45 * caLatido})` : id === "12" ? (flOn ? "#1fbf6a" : "#2a7aa0") : "#0d5a80")}>
          {billetes}
        </Mapa>
      </AbsoluteFill>
      <div style={{ opacity: interpolate(viaje, [0, 0.35], [1, 0], clamp) }}>
        <Golpe desde={california} style={{ left: 70, top: 300 }}>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 110, color: "#fff", textShadow: sombra }}>CALIFORNIA</div>
        </Golpe>
        <Golpe desde={california + 8} style={{ left: 70, top: 440 }}>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 64, color: "#fff", background: ROJO, padding: "2px 22px" }}>hasta 13,3 % estatal</div>
        </Golpe>
        <Golpe desde={impuestos} style={{ left: 70, top: 570 }} desdeEscala={3}>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 48, color: ROJO, border: `6px solid ${ROJO}`, padding: "4px 20px", transform: "rotate(-6deg)", background: "rgba(255,255,255,0.94)" }}>+ IMPUESTO A LOS RICOS: EN DEBATE</div>
        </Golpe>
      </div>
      <Golpe desde={florida + 4} style={{ left: 70, top: 300 }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 110, color: "#fff", textShadow: sombra }}>FLORIDA</div>
      </Golpe>
      <Golpe desde={cero} style={{ left: 60, top: 420 }} desdeEscala={4}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 330, color: "#fff", lineHeight: 0.85, textShadow: "0 0 60px rgba(31,191,106,0.7), 0 10px 30px rgba(0,0,0,0.5)" }}>0%</div>
      </Golpe>
      <Golpe desde={cero + 6} style={{ left: 70, top: 720 }}>
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 56, color: "#fff", background: ROJO, padding: "2px 22px" }}>impuesto estatal sobre la renta</div>
      </Golpe>
      <Golpe desde={proteger} style={{ left: 70, top: 830 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: SANS, fontWeight: 800, fontSize: 56, color: "#fff", textShadow: sombra }}>
          <svg width="70" height="80" viewBox="0 0 24 28"><path d="M12 0 L24 4 V12 C24 20 18 25 12 28 C6 25 0 20 0 12 V4 Z" fill="#1fbf6a" /><path d="M7 14 l3.5 3.5 L17 10" stroke="#fff" strokeWidth="2.6" fill="none" /></svg>
          capital protegido
        </div>
      </Golpe>
    </AbsoluteFill>
  );
};

/** texto enorme detrás de John */
const Gigante: React.FC<{ texto: string; desde: number; top: number; tam: number; color?: string; serif?: boolean }> = ({ texto, desde, top, tam, color = "#fff", serif = false }) => {
  const { f, fps } = useVoz();
  // cabe en 860 px (márgenes de 110 px a cada lado, con hueco para el temblor de la cámara)
  const ancho = [...texto].reduce((a, ch) => a + (ch === " " ? 0.28 : serif ? 0.5 : 0.72), 0);
  const t = Math.min(tam, Math.floor(720 / ancho));
  const vivo = f >= desde ? 1 + 0.025 * ((f - desde) / fps) : 1; // nunca quieto: crece despacio
  return (
    <Golpe desde={desde} style={{ left: 0, right: 0, top, textAlign: "center" }} desdeEscala={1.8}>
      <div style={{ fontFamily: serif ? SERIF : SANS, fontStyle: serif ? "italic" : "normal", fontWeight: 800, fontSize: t, lineHeight: 0.92, color, letterSpacing: serif ? 0 : -4, textShadow: sombra, transform: `scale(${vivo})` }}>{texto}</div>
    </Golpe>
  );
};

/** todo lo que va detrás de John (lo tapa su recorte) */
const Detras: React.FC<Record<string, number>> = (c) => {
  const { f } = useVoz();
  const entre = (a: number, b: number) => f >= a && f < b;
  return (
    <>
      {entre(c.yEsQue, c.senal) && (
        <>
          <Gigante texto="NO ES" desde={c.yEsQue + 2} top={300} tam={170} />
          <Gigante texto="COINCIDENCIA" desde={c.coincidencia} top={470} tam={112} />
        </>
      )}
      {entre(c.senal, c.larry) && (
        <>
          <Gigante texto="ES UNA" desde={c.senal} top={300} tam={150} />
          <Gigante texto="SEÑAL" desde={c.senal + 3} top={440} tam={260} color={ROJO} />
        </>
      )}
      {entre(c.yEsto, c.yEsto + 60) && <Gigante texto="YA LO HEMOS VISTO" desde={c.yEsto + 3} top={320} tam={82} />}
      {entre(c.quiere, c.porQue) && <Grafica desde={c.quiere} capital={c.capital1} reacciona={c.reacciona} alto={c.alto} />}
      {entre(c.porQue, c.mientras) && (
        <>
          <Gigante texto="¿POR QUÉ" desde={c.porQue} top={300} tam={170} />
          <Gigante texto="todos miran aquí?" desde={c.porQue + 8} top={480} tam={92} serif />
        </>
      )}
      {entre(c.asi, c.esUna) && (
        <>
          <Gigante texto="MIAMI" desde={c.asi + 2} top={300} tam={230} />
          {f >= c.estilo && (
            <Golpe desde={c.estilo} style={{ left: 0, right: 0, top: 540, textAlign: "center" }}>
              <span style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 96, color: "#fff", textDecoration: `line-through ${ROJO} 10px`, textShadow: sombra }}>¿estilo de vida?</span>
            </Golpe>
          )}
        </>
      )}
      {entre(c.esUna, c.comenta) && (
        <>
          <Gigante texto="es una" desde={c.esUna} top={330} tam={90} serif />
          <Gigante texto="DECISIÓN" desde={c.decision2} top={440} tam={190} />
          <Gigante texto="FINANCIERA" desde={c.financiera} top={590} tam={190} color="#FFD9DA" />
        </>
      )}
      {f >= c.comenta && <Cta comenta={c.comenta} brickell={c.brickellCta} oportunidades={c.oportunidades} />}
    </>
  );
};

/** el mercado reacciona: línea que sube detrás de John */
const Grafica: React.FC<{ desde: number; capital: number; reacciona: number; alto: number }> = ({ desde, capital, reacciona, alto }) => {
  const { f } = useVoz();
  const p = interpolate(f, [reacciona - 10, alto + 6], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const pts = [[0, 330], [120, 300], [240, 315], [360, 250], [480, 262], [600, 170], [720, 70], [840, 0]];
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x},${y}`).join(" ");
  return (
    <>
      <Golpe desde={desde + 3} style={{ left: 70, top: 300 }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 110, color: "#fff", textShadow: sombra, lineHeight: 1 }}>CAPITAL</div>
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 56, color: "#fff", background: ROJO, padding: "2px 20px", display: "inline-block" }}>→ inmobiliario</div>
      </Golpe>
      {f >= desde && (
        <svg width="940" height="420" viewBox="-20 -40 900 420" style={{ position: "absolute", left: 70, top: 520 }}>
          <path d={d} fill="none" stroke={ROJO} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} style={{ filter: "drop-shadow(0 8px 20px rgba(0,0,0,0.5))" }} />
          {f >= alto && <path d="M840,0 l-60,6 m60,-6 l-8,60" stroke={ROJO} strokeWidth={22} strokeLinecap="round" />}
        </svg>
      )}
    </>
  );
};

/** cierre: Comenta BRICKELL, detrás de John */
const Cta: React.FC<{ comenta: number; brickell: number; oportunidades: number }> = ({ comenta, brickell, oportunidades }) => {
  const { f, fps } = useVoz();
  const e = useMuelle(comenta, 10, 0.5);
  const latido = f >= brickell ? 1 + 0.05 * Math.sin(((f - brickell) / fps) * Math.PI * 2.4) : 1;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, transform: `scale(${(0.4 + 0.6 * e) * latido})`, opacity: Math.min(1, e * 2) }}>
      <div style={{ background: "#fff", borderRadius: 34, padding: "22px 50px", display: "flex", alignItems: "center", gap: 26, boxShadow: sombra, borderBottom: `12px solid ${ROJO}` }}>
        <svg width="96" height="96" viewBox="0 0 24 24"><path d="M4 3h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H9l-5 4v-4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" fill={ROJO} /></svg>
        <div>
          <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 52, color: GRANATE, lineHeight: 1 }}>Comenta</div>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 116, color: NOCHE, lineHeight: 1, letterSpacing: 2 }}>BRICKELL</div>
        </div>
      </div>
      {f >= oportunidades && (
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 56, color: "#fff", background: ROJO, padding: "2px 24px", boxShadow: sombra }}>y te muestro las oportunidades</div>
      )}
    </div>
  );
};
