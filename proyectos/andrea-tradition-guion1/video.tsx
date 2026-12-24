// AndreaHidalgo_Tradition_Guion 1. Andrea a cámara + apoyos gráficos en el estilo de la serie Tradition (Guion 2):
// fondo crema con aros naranjas, título fijo arriba en cajas blancas, Andrea en tarjeta con borde naranja desplazado,
// cifras y pastillas naranjas, subtítulo blanco en cursiva palabra a palabra.
import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, interpolate, spring, Easing, delayRender, continueRender, useVideoConfig } from "remotion";
import { useVoz } from "@motor";
import montaje from "./medios/tramos.json";

// Poppins, desde medios/letra (OFL): el navegador del render no llega a Google Fonts desde aquí
const POP = "Poppins";
const LETRAS: [string, string][] = [["0-500", "normal"], ["0-600", "normal"], ["0-700", "normal"], ["0-800", "normal"], ["1-500", "italic"], ["1-600", "italic"]];
const espera = delayRender("Poppins");
Promise.all(
  LETRAS.map(([n, estilo]) => new FontFace(POP, `url(${staticFile(`letra/Poppins-${n}.ttf`)})`, { weight: n.split("-")[1], style: estilo }).load().then((ff) => document.fonts.add(ff))),
).then(() => continueRender(espera));

const NARANJA = "#E2661B";
const NARANJA_OSC = "#C4520F";
const CREMA = "#F7F3EE";
const TINTA = "#1A1A1A";
const FPS = 30;
const TITULO_HASTA = 10.72; // el título fijo de arriba, hasta 0:14 del montaje viejo (ahora más rápido)
// 1:1: el vídeo se recorta de y 250 a 1330; los grupos de fotos se encogen para no tapar el subtítulo
const useCuad = () => useVideoConfig().height === 1080;
const encoge = (cuad: boolean, s: number, y: number): React.CSSProperties | undefined => (cuad ? { transform: `scale(${s})`, transformOrigin: `540px ${y}px` } : undefined);
const FUNDE = 14; // fotogramas del fundido entre E2cta y E3

type Tramo = { escena: string; fuente: string; desde: number; dur: number; en: number };
const TRAMOS = (montaje as { tramos: Tramo[] }).tramos;
const tramo = (e: string) => TRAMOS.find((t) => t.escena === e)!;
const fr = (s: number) => Math.round(s * FPS);

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const entra = (f: number, a: number, d = 10) => interpolate(f, [a, a + d], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
const muelle = (f: number, a: number, damping = 14) => spring({ frame: f - a, fps: FPS, config: { damping, mass: 0.7 } });

// ───────────────────────── piezas ─────────────────────────

/** fondo crema con puntitos y aros naranjas suaves que respiran */
const Fondo: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 42%, #FFFFFF 0%, ${CREMA} 45%, #EDE5DC 100%)` }}>
    <AbsoluteFill
      style={{ backgroundImage: "radial-gradient(rgba(0,0,0,0.06) 1.6px, transparent 1.6px)", backgroundSize: "26px 26px", opacity: 0.7 }}
    />
    {[520, 760, 1000].map((r, i) => (
      <div
        key={r}
        style={{
          position: "absolute", left: 540 - r / 2, top: 860 - r / 2, width: r, height: r, borderRadius: "50%",
          border: `2px solid rgba(226,102,27,${0.16 - i * 0.04})`,
          transform: `scale(${1 + 0.02 * Math.sin((f + i * 20) / 30)})`,
        }}
      />
    ))}
    <div
      style={{
        position: "absolute", left: 140, top: 460, width: 800, height: 800, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(226,102,27,0.10) 0%, rgba(226,102,27,0) 65%)",
      }}
    />
  </AbsoluteFill>
);

/** la toma de Andrea, desde el punto del crudo que toca a este tramo */
const Toma: React.FC<{ t: Tramo; style?: React.CSSProperties; zoom?: number }> = ({ t, style, zoom = 1 }) => (
  <OffthreadVideo
    src={staticFile("crudo/camara-rapida.mp4")}
    startFrom={fr(t.en)}
    muted
    style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom})`, ...style }}
  />
);

/** el título fijo de arriba: texto negro sobre cajas blancas, una por línea */
const Titulo: React.FC<{ f: number }> = ({ f }) => {
  const lineas = ["¿Buscas casa en el sur de Florida,", "pero los precios de Miami te limitan?"];
  return (
    // la editora: el título solo hasta 0:14, luego se va
    <div style={{ position: "absolute", top: 286, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: 6, opacity: interpolate(f, [fr(TITULO_HASTA) - 6, fr(TITULO_HASTA)], [1, 0], clamp), transform: `translateY(${interpolate(f, [fr(TITULO_HASTA) - 6, fr(TITULO_HASTA)], [0, -30], clamp)}px)` }}>
      {lineas.map((l, i) => {
        const p = entra(f, i * 4, 12);
        return (
          <div
            key={l}
            style={{
              background: "#FFFFFF", padding: "4px 16px", borderRadius: 4, fontFamily: POP, fontWeight: 600, fontSize: 42,
              color: TINTA, letterSpacing: -0.3, boxShadow: "0 3px 10px rgba(0,0,0,0.12)",
              opacity: p, transform: `translateY(${(1 - p) * -16}px)`,
            }}
          >
            {l}
          </div>
        );
      })}
    </div>
  );
};

/** subtítulo: blanco en letra normal (no cursiva), un bloque corto por línea, palabra a palabra, con sombra para que se lea sobre cualquier fondo */
const Subtitulo: React.FC<{ y: number; claro?: boolean }> = ({ y, claro }) => {
  const { f, palabras, bloques } = useVoz();
  const b = bloques.find((x) => f >= x.desde && f < x.hasta);
  if (!b) return null;
  return (
    <div
      style={{
        position: "absolute", top: y, left: 90, right: 90, textAlign: "center", fontFamily: POP, fontStyle: "normal",
        fontWeight: 500, fontSize: 50, lineHeight: 1.2, color: claro ? TINTA : "#FFFFFF",
        textShadow: claro ? "0 0 12px rgba(255,255,255,0.9)" : "0 2px 6px rgba(0,0,0,0.55), 0 0 18px rgba(0,0,0,0.35)",
      }}
    >
      {b.palabras.map((i) => {
        const w = palabras[i];
        const p = entra(f, w.fs, 4);
        return (
          <span key={i} style={{ opacity: p, display: "inline-block", marginRight: 13, transform: `translateY(${(1 - p) * 8}px)`, filter: `blur(${(1 - p) * 4}px)` }}>
            {w.texto}
          </span>
        );
      })}
    </div>
  );
};

/** pastilla naranja con texto blanco en mayúsculas */
const Pastilla: React.FC<{ f: number; a: number; children: React.ReactNode; size?: number; style?: React.CSSProperties }> = ({ f, a, children, size = 40, style }) => {
  const p = muelle(f, a);
  return (
    <div
      style={{
        display: "inline-block", background: NARANJA, color: "#FFF", fontFamily: POP, fontWeight: 700, fontSize: size,
        padding: `${size * 0.18}px ${size * 0.55}px`, borderRadius: size, textTransform: "uppercase",
        boxShadow: `0 6px 0 ${NARANJA_OSC}, 0 12px 28px rgba(0,0,0,0.22)`,
        transform: `scale(${interpolate(p, [0, 1], [0.6, 1])})`, opacity: Math.min(1, p * 1.5), ...style,
      }}
    >
      {children}
    </div>
  );
};

/** texto grande blanco con sombra, que entra desde abajo */
const Grande: React.FC<{ f: number; a: number; children: React.ReactNode; size?: number; color?: string; style?: React.CSSProperties }> = ({ f, a, children, size = 120, color = "#FFF", style }) => {
  const p = muelle(f, a, 16);
  return (
    <div
      style={{
        fontFamily: POP, fontWeight: 800, fontSize: size, lineHeight: 0.98, color, letterSpacing: -2, textTransform: "uppercase",
        textShadow: color === "#FFF" ? "0 6px 24px rgba(0,0,0,0.45)" : "none",
        transform: `translateY(${(1 - p) * 60}px)`, opacity: Math.min(1, p * 1.4), ...style,
      }}
    >
      {children}
    </div>
  );
};

/** degradado oscuro abajo y arriba para que lo blanco se lea sobre la toma */
const Velo: React.FC = () => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.28) 0%, rgba(0,0,0,0) 26%, rgba(0,0,0,0) 48%, rgba(0,0,0,0.55) 100%)" }} />
);

/** collage vertical de tres fotos a lo ancho, que entran una a una (estilo de la referencia que mandó la editora) */
const Collage: React.FC<{ f: number; fotos: string[]; en: number[]; oscuro?: number }> = ({ f, fotos: todas, en, oscuro = 0 }) => {
  // 1:1 (la editora): no recortar la tercera casa; solo dos fotos que llenan lo que se ve (y 250 a 1330)
  const cuad = useCuad();
  const fotos = cuad ? todas.slice(0, 2) : todas;
  const [y0, paso, alto] = cuad ? [250, 544, 536] : [0, 643, 634];
  return (
  <AbsoluteFill style={{ background: "#FFF" }}>
    <Img src={staticFile(`lennar/${fotos[0]}.jpg`)} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", filter: "blur(30px) brightness(0.8)", transform: "scale(1.2)" }} />
    {fotos.map((foto, i) => {
      const p = muelle(f, en[i], 16);
      const lado = i % 2 === 0 ? -1 : 1;
      return (
        <div key={foto} style={{ position: "absolute", left: 0, top: y0 + i * paso, width: 1080, height: alto, overflow: "hidden", opacity: Math.min(1, p * 1.6), transform: `translateX(${(1 - p) * lado * 160}px)` }}>
          <Img src={staticFile(`lennar/${foto}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${interpolate(f, [en[i], en[i] + 180], [1.04, 1.14], clamp)})` }} />
        </div>
      );
    })}
    {oscuro > 0 && <AbsoluteFill style={{ background: `rgba(0,0,0,${oscuro})` }} />}
  </AbsoluteFill>);
};

/** foto a pantalla completa que entra con un fundido y se acerca despacio */
const Foto: React.FC<{ f: number; a: number; src: string; pos?: string }> = ({ f, a, src, pos = "50% 50%" }) => (
  <AbsoluteFill style={{ opacity: entra(f, a, 7) }}>
    <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `scale(${interpolate(f, [a, a + 200], [1.05, 1.16], clamp)})` }} />
    <Velo />
  </AbsoluteFill>
);

// ───────────────────────── escenas ─────────────────────────

/** E1, el gancho: Andrea en la cocina; «sur de Florida», «presupuesto» y «amplía la zona» saltan en su palabra */
const E1: React.FC = () => {
  const { f, cue } = useVoz();
  const t = tramo("E1");
  // la cámara se acerca un poco en cada idea
  const zoom = interpolate(f, [0, cue("presupuesto"), cue("presupuesto") + 8, cue("ampliar"), cue("ampliar") + 10, fr(t.dur)], [1.06, 1.1, 1.16, 1.16, 1.24, 1.26], clamp);
  const fueraFlorida = cue("presupuesto") - 4;
  return (
    <AbsoluteFill>
      <Toma t={t} zoom={zoom} style={{ transformOrigin: "50% 40%" }} />
      <Velo />
      {f < fueraFlorida && (
        <div style={{ position: "absolute", top: 1010, width: "100%", textAlign: "center", opacity: interpolate(f, [fueraFlorida - 6, fueraFlorida], [1, 0], clamp) }}>
          <Pastilla f={f} a={cue("sur")} size={50}>Sur de Florida</Pastilla>
        </div>
      )}
      {f >= cue("presupuesto") - 2 && f < cue("quizas") && (
        <div style={{ position: "absolute", top: 960, width: "100%", textAlign: "center" }}>
          <Grande f={f} a={cue("presupuesto") - 2} size={110}>Tu presupuesto</Grande>
        </div>
      )}
      {f >= cue("ampliar") - 2 && (
        <div style={{ position: "absolute", top: 900, width: "100%", textAlign: "center" }}>
          <Grande f={f} a={cue("ampliar") - 2} size={130}>Amplía</Grande>
          <div style={{ marginTop: 10 }}>
            <Pastilla f={f} a={cue("zona") - 2} size={62}>la zona</Pastilla>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

/** E2 (audio aparte): condo de Miami → mapa hasta Port St. Lucie → casa nueva con 3 hab · 2 baños · garaje 2 carros */
/** fotos impresas de Miami que caen una sobre otra, rápido, sobre la misma foto desenfocada (referencia de la editora) */
const FOTOS_MIAMI = [
  { src: "stock/miami-brickell.jpg", pos: "62% 50%", giro: -4 },
  { src: "stock/miami-condo-playa.jpg", pos: "50% 40%", giro: 5 },
  { src: "stock/miami-downtown.jpg", pos: "50% 45%", giro: -6 },
  { src: "stock/miami-paseo.jpg", pos: "70% 50%", giro: 4 },
  { src: "stock/miami-noche.jpg", pos: "50% 50%", giro: -3 },
];
const PilaFotos: React.FC<{ f: number; ini: number; fin: number; zoom: number }> = ({ f, ini, fin, zoom }) => {
  const paso = Math.max(9, Math.floor((fin - ini) / FOTOS_MIAMI.length));
  const actual = Math.min(FOTOS_MIAMI.length - 1, Math.max(0, Math.floor((f - ini) / paso)));
  const cuad = useCuad();
  return (
    <AbsoluteFill style={{ background: TINTA }}>
      <Img src={staticFile(FOTOS_MIAMI[actual].src)} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", filter: "blur(28px) brightness(0.7)", transform: "scale(1.2)" }} />
      <AbsoluteFill style={encoge(cuad, 0.56, 560)}>
      {FOTOS_MIAMI.map((foto, i) => {
        const a = ini + i * paso;
        if (f < a || i < actual - 2) return null;
        const p = muelle(f, a, 14);
        return (
          <div key={foto.src} style={{ position: "absolute", left: 90, top: 560, width: 900, height: 1100, background: "#FFF", padding: 18, boxShadow: "0 24px 60px rgba(0,0,0,0.45)",
            transform: `translateY(${(1 - p) * 260}px) rotate(${foto.giro + (1 - p) * foto.giro * 3}deg) scale(${1.25 - 0.25 * p})`, opacity: Math.min(1, p * 2) }}>
            <Img src={staticFile(foto.src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: foto.pos, transform: `scale(${i === actual ? zoom : 1})` }} />
          </div>
        );
      })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const E2a: React.FC = () => {
  const { f, cue } = useVoz();
  const t = tramo("E2a");
  const ini = fr(t.desde);
  const aMapa = cue("en", 1, cue("miami-dade") + 1) - 3;
  const aCasa = cue("casa", 1, aMapa) - 3;
  const fotoZoom = interpolate(f, [ini, aMapa], [1.0, 1.12], clamp);
  return (
    <AbsoluteFill>
      {f < aMapa + 8 && (
        <AbsoluteFill style={{ opacity: interpolate(f, [aMapa, aMapa + 8], [1, 0], clamp) }}>
          <PilaFotos f={f} ini={ini} fin={aMapa} zoom={fotoZoom} />
          <Velo />
          <div style={{ position: "absolute", top: 290, width: "100%", textAlign: "center" }}>
            <Pastilla f={f} a={cue("condo") - 3} size={44}>Un condo típico en</Pastilla>
            <Grande f={f} a={cue("miami-dade") - 3} size={128} style={{ marginTop: 18 }}>Miami-Dade</Grande>
          </div>
        </AbsoluteFill>
      )}
      {f >= aMapa && f < aCasa + 8 && <Mapa f={f} a={aMapa} sale={aCasa} />}
      {f >= aCasa && <CasaNueva f={f} a={aCasa} />}
    </AbsoluteFill>
  );
};

/** mapa sencillo de la costa este de Florida: de Miami-Dade a Port St. Lucie con ruta naranja */
const Mapa: React.FC<{ f: number; a: number; sale: number }> = ({ f, a, sale }) => {
  const { cue } = useVoz();
  const p = entra(f, a, 10);
  const ruta = interpolate(f, [a + 4, cue("lucie") + 2], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const fuera = interpolate(f, [sale, sale + 8], [1, 0], clamp);
  const camY = interpolate(ruta, [0, 1], [20, -20]);
  return (
    <AbsoluteFill style={{ opacity: p * fuera }}>
      <Fondo f={f} />
      <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, transform: `translateY(${camY}px)` }}>
        {/* tierra y costa */}
        <path d="M 0 300 L 760 300 C 800 520 840 700 860 900 C 880 1100 900 1300 930 1500 C 950 1650 960 1800 980 2100 L 0 2100 Z" fill="#EFE7DC" stroke="#D9CBB8" strokeWidth="4" />
        <path d="M 760 300 C 800 520 840 700 860 900 C 880 1100 900 1300 930 1500 C 950 1650 960 1800 980 2100 L 1080 2100 L 1080 300 Z" fill="#CFE3EE" />
        {/* carreteras */}
        <path d="M 600 300 C 640 600 700 900 720 1200 C 740 1500 780 1800 800 2100" stroke="#FFFFFF" strokeWidth="14" fill="none" />
        <path d="M 680 300 C 720 600 780 900 800 1200 C 820 1500 850 1800 870 2100" stroke="#FFFFFF" strokeWidth="9" fill="none" />
        {/* ruta naranja de Miami a Port St. Lucie */}
        <path
          id="ruta" d="M 790 1330 C 780 1150 760 1000 730 880 C 700 780 640 700 600 660"
          stroke={NARANJA} strokeWidth="12" strokeLinecap="round" fill="none" strokeDasharray="1400" strokeDashoffset={1400 * (1 - ruta)}
        />
      </svg>
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${camY}px)` }}>
        <Pin x={790} y={1330} f={f} a={a + 2} texto="Miami-Dade" />
        <Pin x={600} y={660} f={f} a={cue("port") - 2} texto="Port St. Lucie" grande />
      </div>
    </AbsoluteFill>
  );
};

const Pin: React.FC<{ x: number; y: number; f: number; a: number; texto: string; grande?: boolean }> = ({ x, y, f, a, texto, grande }) => {
  const p = muelle(f, a, 11);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-100%) scale(${p})`, transformOrigin: "50% 100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ background: grande ? NARANJA : "#FFF", color: grande ? "#FFF" : TINTA, fontFamily: POP, fontWeight: 700, fontSize: grande ? 46 : 36, padding: "8px 22px", borderRadius: 40, boxShadow: "0 8px 22px rgba(0,0,0,0.18)", whiteSpace: "nowrap", textTransform: "uppercase" }}>
        {texto}
      </div>
      <svg width="64" height="80" viewBox="0 0 24 30" style={{ marginTop: 6 }}>
        <path d="M12 0C5.4 0 0 5.2 0 11.7 0 20.4 12 30 12 30s12-9.6 12-18.3C24 5.2 18.6 0 12 0z" fill={NARANJA} />
        <circle cx="12" cy="11.5" r="4.6" fill="#FFF" />
      </svg>
    </div>
  );
};

/** casa nueva: la casa modelo donde grabó Andrea, y lo que trae, contado en su palabra */
const CasaNueva: React.FC<{ f: number; a: number }> = ({ f, a }) => {
  const { cue } = useVoz();
  const cuad = useCuad();
  const p = entra(f, a, 10);
  const datos = [
    { n: "3", txt: "habitaciones", icono: <IconoCama />, c: cue("habitaciones") },
    { n: "2", txt: "baños", icono: <IconoBano />, c: cue("banos") },
    { n: "2", txt: "carros en garaje", icono: <IconoCarro />, c: cue("garaje") },
  ];
  return (
    <AbsoluteFill style={{ opacity: p }}>
      {/* casas nuevas de Port St. Lucie (Lennar): por fuera con su garaje, y por dentro */}
      <Collage f={f} fotos={["exterior-garaje", "sala-1", "sala-comedor"]} en={[a, a + 6, a + 12]} oscuro={0.18} />
      <Velo />
      <div style={{ position: "absolute", top: cuad ? 320 : 470, width: "100%", textAlign: "center" }}>
        <Pastilla f={f} a={a + 2} size={44}>Casa completamente</Pastilla>
        <Grande f={f} a={cue("nueva") - 3} size={150} style={{ marginTop: 14 }}>Nueva</Grande>
      </div>
      <div style={{ position: "absolute", top: cuad ? 590 : 770, left: 90, right: 90, display: "flex", flexDirection: "column", gap: cuad ? 16 : 22 }}>
        {datos.map((d) => {
          const q = muelle(f, d.c - 3, 13);
          return (
            <div key={d.txt} style={{ display: "flex", alignItems: "center", gap: 22, background: "rgba(255,255,255,0.95)", borderRadius: 24, padding: "14px 26px", transform: `translateX(${(1 - q) * -120}px)`, opacity: Math.min(1, q * 1.4), boxShadow: "0 10px 26px rgba(0,0,0,0.2)" }}>
              <div style={{ width: 84, height: 84, borderRadius: 42, background: NARANJA, display: "flex", alignItems: "center", justifyContent: "center" }}>{d.icono}</div>
              <div style={{ fontFamily: POP, fontWeight: 800, fontSize: 74, color: NARANJA }}>{d.n}</div>
              <div style={{ fontFamily: POP, fontWeight: 700, fontSize: 44, color: TINTA, textTransform: "uppercase" }}>{d.txt}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ───────────────────────── iconos ─────────────────────────

const ico = { width: 50, height: 50, viewBox: "0 0 24 24", fill: "none", stroke: "#FFF", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
const IconoCama = () => (
  <svg {...ico}><path d="M2 18V6M2 14h20v4M22 18v-4a3 3 0 0 0-3-3h-8v3" /><circle cx="6.5" cy="11" r="2" /></svg>
);
const IconoBano = () => (
  <svg {...ico}><path d="M3 12h18v3a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4v-3zM6 12V5a2 2 0 0 1 4 0M7 19l-1 2M17 19l1 2" /></svg>
);
const IconoCarro = () => (
  <svg {...ico}><path d="M5 16V11l2-5h10l2 5v5M3 16h18v3H3zM5 11h14" /><circle cx="7.5" cy="13.5" r="0.8" fill="#FFF" /><circle cx="16.5" cy="13.5" r="0.8" fill="#FFF" /></svg>
);


// ───────────────────────── piezas de la segunda mitad ─────────────────────────

/** Andrea dentro de una tarjeta blanca con el borde naranja desplazado (como en el Guion 2) */
const Tarjeta: React.FC<{ t: Tramo; f: number; a: number; top?: number; alto?: number; pos?: string; zoom?: number }> = ({ t, f, a, top = 720, alto = 700, pos = "50% 35%", zoom = 1 }) => {
  const p = muelle(f, a, 15);
  // 1:1: la tarjeta sube un poco y se acorta para que se vea entera, con su borde naranja
  if (useVideoConfig().height === 1080) { top = 610; alto = 520; } // 1:1: entre el título (arriba) y el subtítulo
  return (
    <div style={{ position: "absolute", left: 110, width: 860, top, height: alto, transform: `translateY(${(1 - p) * 140}px) scale(${interpolate(p, [0, 1], [0.92, 1])})`, opacity: Math.min(1, p * 1.5) }}>
      <div style={{ position: "absolute", inset: 0, transform: "translate(18px, 18px)", borderRadius: 34, border: `6px solid ${NARANJA}` }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: 34, overflow: "hidden", border: "8px solid #FFF", boxShadow: "0 24px 50px rgba(0,0,0,0.25)", background: "#FFF" }}>
        <Toma t={t} zoom={zoom} style={{ objectPosition: pos }} />
      </div>
    </div>
  );
};

/** icono redondo naranja con aros que laten */
const IconoAros: React.FC<{ f: number; a: number; size?: number; children: React.ReactNode }> = ({ f, a, size = 170, children }) => {
  const p = muelle(f, a, 10);
  const pulso = ((f - a) % 45) / 45;
  return (
    <div style={{ position: "relative", width: size, height: size, margin: "0 auto", transform: `scale(${p})` }}>
      {[0, 0.5].map((d) => {
        const q = (pulso + d) % 1;
        return <div key={d} style={{ position: "absolute", inset: 0, borderRadius: "50%", border: `3px solid ${NARANJA}`, transform: `scale(${1 + q * 0.6})`, opacity: (1 - q) * 0.6 }} />;
      })}
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: `radial-gradient(circle at 35% 30%, #F28A45, ${NARANJA})`, boxShadow: `0 10px 30px rgba(226,102,27,0.45)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {children}
      </div>
    </div>
  );
};

const icoG = (s: number) => ({ width: s, height: s, viewBox: "0 0 24 24", fill: "none", stroke: "#FFF", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const });
const IconoMovil = ({ s = 80 }: { s?: number }) => <svg {...icoG(s)}><rect x="6" y="2" width="12" height="20" rx="2.5" /><path d="M10.5 18.5h3" /></svg>;
const IconoCalendario = ({ s = 44, c = NARANJA }: { s?: number; c?: string }) => <svg {...icoG(s)} stroke={c}><rect x="3" y="5" width="18" height="16" rx="2.5" /><path d="M3 10h18M8 3v4M16 3v4" /><path d="M8 14h3v3H8z" /></svg>;
const IconoHospital = () => <svg {...icoG(52)}><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M12 7v6M9 10h6M10 21v-4h4v4" /></svg>;
const IconoEscuela = () => <svg {...icoG(52)}><path d="M2 9l10-5 10 5-10 5z" /><path d="M6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5" /></svg>;
const IconoActividad = () => <svg {...icoG(52)}><circle cx="12" cy="12" r="9" /><path d="M5 6c3 2 4 6 3 12M19 6c-3 2-4 6-3 12M3 12h18" /></svg>;
const Check: React.FC<{ p: number; s?: number }> = ({ p, s = 44 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="11" fill={NARANJA} />
    <path d="M6.5 12.5l3.5 3.5 7.5-8" fill="none" stroke="#FFF" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="20" strokeDashoffset={20 * (1 - p)} />
  </svg>
);

/** «conmigo» en cursiva sobre una etiqueta naranja clara, como en la referencia */
const Etiqueta: React.FC<{ f: number; a: number; children: React.ReactNode; size?: number }> = ({ f, a, children, size = 54 }) => {
  const p = muelle(f, a, 12);
  return (
    <div style={{ display: "inline-block", background: "#F2A774", color: "#FFF", fontFamily: POP, fontStyle: "italic", fontWeight: 600, fontSize: size, padding: `0 ${size * 0.4}px`, transform: `rotate(-3deg) scale(${p})`, boxShadow: `4px 4px 0 ${NARANJA}` }}>
      {children}
    </div>
  );
};

// ───────────────────────── escenas de la segunda mitad ─────────────────────────

/** E2, llamada a la acción a mitad: fondo crema, Andrea en tarjeta, el móvil y «Agenda una llamada conmigo» */
const E2cta: React.FC = () => {
  const { f, cue } = useVoz();
  const cuad = useCuad();
  const t = tramo("E2cta");
  const d = fr(t.desde);
  const ag = cue("agenda", 1, d);
  const rev = cue("revisamos", 1, d);
  return (
    <AbsoluteFill>
      <Fondo f={f} />
      <div style={{ position: "absolute", top: cuad ? 300 : 462, width: "100%", textAlign: "center" }}>
        {f < ag - 3 ? (
          <div style={{ opacity: interpolate(f, [ag - 8, ag - 3], [1, 0], clamp) }}>
            <Grande f={f} a={d + 4} size={74} color={TINTA}>¿Explorando</Grande>
            <Grande f={f} a={cue("opciones", 1, d) - 2} size={74} color={NARANJA}>opciones?</Grande>
          </div>
        ) : f < rev - 2 ? (
          <div>
            <IconoAros f={f} a={ag - 4} size={104}><IconoMovil s={52} /></IconoAros>
            <Grande f={f} a={ag - 2} size={64} color={TINTA} style={{ marginTop: 18 }}>Agenda una llamada</Grande>
            <div style={{ marginTop: 4 }}><Etiqueta f={f} a={cue("conmigo", 1, d) - 2} size={50}>conmigo</Etiqueta></div>
          </div>
        ) : (
          <div>
            <Pastilla f={f} a={rev - 2} size={44}>Revisamos qué puedes conseguir</Pastilla>
            <Grande f={f} a={cue("presupuesto", 1, d) - 3} size={84} color={TINTA} style={{ marginTop: 22 }}>Con tu presupuesto</Grande>
          </div>
        )}
      </div>
      <Tarjeta t={t} f={f} a={d} top={760} alto={660} pos="50% 30%" zoom={1.35} />
    </AbsoluteFill>
  );
};

/** E3, el carrito de golf: «precios muy atractivos» y lo que hay muy cerca (hospital, escuelas, actividades) */
const E3: React.FC = () => {
  const { f, cue } = useVoz();
  const cuad = useCuad();
  const t = tramo("E3");
  const d = fr(t.desde);
  const hosp = cue("hospital", 1, d) - 3;
  const esc = cue("escuelas", 1, d) - 3;
  const zoom = interpolate(f, [d, cue("precios", 1, d), cue("precios", 1, d) + 8], [1.08, 1.12, 1.2], clamp);
  const items = [
    { txt: "Hospital Cleveland Clinic", ico: <IconoHospital />, c: hosp },
    { txt: "Escuelas públicas", ico: <IconoEscuela />, c: esc },
  ];
  const act = cue("actividades", 1, d) - 3;
  return (
    <AbsoluteFill>
      {f < hosp + 6 && (
        <AbsoluteFill>
          <Toma t={t} zoom={zoom} style={{ transformOrigin: "50% 45%" }} />
          <Velo />
          {f < cue("precios", 1, d) - 3 ? (
            <>
              {f >= cue("varias", 1, d) - 3 && (
                <AbsoluteFill style={{ opacity: interpolate(f, [cue("precios", 1, d) - 9, cue("precios", 1, d) - 3], [1, 0], clamp) }}>
                  <Collage f={f} fotos={["exterior-2pisos", "exterior-riviera", "exterior-verde"]} en={[cue("varias", 1, d) - 3, cue("varias", 1, d) + 3, cue("varias", 1, d) + 9]} oscuro={0.12} />
                </AbsoluteFill>
              )}
              <div style={{ position: "absolute", top: cuad ? 1040 : 1150, width: "100%", textAlign: "center" }}>
                <Pastilla f={f} a={cue("varias", 1, d) - 2} size={54}>Varias propiedades</Pastilla>
              </div>
            </>
          ) : (
            <div style={{ position: "absolute", top: 880, width: "100%", textAlign: "center" }}>
              <Grande f={f} a={cue("precios", 1, d) - 3} size={130}>Precios</Grande>
              <div style={{ marginTop: 12 }}><Pastilla f={f} a={cue("atractivos", 1, d) - 3} size={58}>muy atractivos</Pastilla></div>
            </div>
          )}
        </AbsoluteFill>
      )}
      {f >= hosp && (
        <AbsoluteFill style={{ opacity: entra(f, hosp, 6) }}>
          <CarruselZona f={f} hosp={hosp} esc={esc} act={act} cle={Math.max(hosp + 14, cue("cleveland", 1, d) - 2)} cerca={cue("cerca", 1, d) - 3} fin={fr(t.desde + t.dur)} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/** hospital, escuelas y actividades: el mismo carrusel de fotos impresas del segundo 15, con el título de cada cosa encima */
const CarruselZona: React.FC<{ f: number; hosp: number; esc: number; act: number; cle: number; cerca: number; fin: number }> = ({ f, hosp, esc, act, cle, cerca, fin }) => {
  const fotos = [
    { src: "stock/hospital-cc-1.jpg", a: hosp, giro: -4, pos: "50% 50%" },
    { src: "stock/hospital-cc-2.jpg", a: cle, giro: 3, pos: "50% 50%" },
    { src: "stock/escuela.jpg", a: esc, giro: -3, pos: "45% 50%" },
    { src: "lennar/amenidades-piscina.jpg", a: act, giro: 4, pos: "45% 50%" },
    { src: "lennar/club-piscina.jpg", a: Math.max(act + 14, cerca - 6), giro: -3, pos: "55% 60%" },
  ];
  const actual = fotos.reduce((k, x, i) => (f >= x.a ? i : k), 0);
  const titulo = f < esc ? 0 : f < act ? 1 : 2;
  const desde = [hosp, esc, act][titulo];
  const cuad = useCuad();
  return (
    <AbsoluteFill style={{ background: TINTA }}>
      <Img src={staticFile(fotos[actual].src)} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", filter: "blur(30px) brightness(0.6)", transform: "scale(1.25)" }} />
      <AbsoluteFill style={encoge(cuad, 0.85, 610)}>
      {fotos.map((foto, i) => {
        if (f < foto.a || i < actual - 2) return null;
        const p = muelle(f, foto.a, 14);
        return (
          <div key={foto.src} style={{ position: "absolute", left: 90, top: 610, width: 900, height: 600, background: "#FFF", padding: 16, boxShadow: "0 24px 60px rgba(0,0,0,0.45)",
            transform: `translateY(${(1 - p) * 240}px) rotate(${foto.giro * (1 + (1 - p) * 3)}deg) scale(${1.2 - 0.2 * p})`, opacity: Math.min(1, p * 2) }}>
            <Img src={staticFile(foto.src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: foto.pos, transform: `scale(${interpolate(f, [foto.a, fin], [1, 1.1], clamp)})` }} />
          </div>
        );
      })}
      </AbsoluteFill>
      <div key={titulo} style={{ position: "absolute", top: 330, width: "100%", textAlign: "center" }}>
        {titulo === 0 && (<><Grande f={f} a={desde + 2} size={140}>Hospital</Grande><div style={{ marginTop: 8 }}><Etiqueta f={f} a={cle} size={64}>Cleveland Clinic</Etiqueta></div></>)}
        {titulo === 1 && (<><Grande f={f} a={desde + 2} size={140}>Escuelas</Grande><div style={{ marginTop: 8 }}><Etiqueta f={f} a={desde + 6} size={64}>públicas</Etiqueta></div></>)}
        {titulo === 2 && (<><Grande f={f} a={desde + 2} size={120}>Actividades</Grande><div style={{ marginTop: 8 }}><Pastilla f={f} a={cerca} size={60}>Muy cerca</Pastilla></div></>)}
      </div>
    </AbsoluteFill>
  );
};

/** E4, la mesa del ajedrez: una casa que puedas pagar, y todo lo que se revisa para saber cuánto pagarías al mes */
const E4: React.FC = () => {
  const { f, cue } = useVoz();
  const cuad = useCuad();
  const t = tramo("E4");
  const d = fr(t.desde);
  const pagar = cue("pagar", 1, d) - 3;
  const todo = cue("revisamos", 1, d) - 3;
  const cuanto = cue("cuanto", 1, d) - 3;
  const cosas = [
    { txt: "Hipoteca", c: cue("hipoteca", 1, d) },
    { txt: "Impuestos", c: cue("impuestos", 1, d) },
    { txt: "Seguro", c: cue("seguro", 1, d) },
    { txt: "HOA", c: cue("hoa", 1, d) },
    { txt: "CDD", c: cue("cdd", 1, d) },
  ];
  const enc = cue("encontrar", 1, d) - 3;
  if (f >= enc && f < pagar)
    return (
      <AbsoluteFill>
        {/* cuatro casas de Lennar superpuestas como fotos con marco negro (referencia de la editora) */}
        <AbsoluteFill style={{ background: "#16120F" }}>
          <Img src={staticFile("lennar/sala-2.jpg")} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", filter: "blur(36px) brightness(0.32)", transform: "scale(1.25)" }} />
        </AbsoluteFill>
        <AbsoluteFill style={encoge(cuad, 0.6, 560)}>
        {[
          { src: "sala-2", x: 130, y: 730, w: 440, h: 430 },
          { src: "exterior-riviera", x: 420, y: 570, w: 470, h: 450 },
          { src: "comedor-sala", x: 470, y: 920, w: 470, h: 460 },
          { src: "sala-1", x: 230, y: 1120, w: 510, h: 500 },
        ].map((c, i) => {
          const a = enc + 2 + i * 7;
          if (f < a) return null;
          const p = muelle(f, a, 13);
          return (
            <div key={c.src} style={{ position: "absolute", left: c.x, top: c.y, width: c.w, height: c.h, background: "#0B0B0B", padding: 14, boxShadow: "0 18px 50px rgba(0,0,0,0.6)",
              transform: `translateY(${(1 - p) * 120}px) scale(${1.15 - 0.15 * p})`, opacity: Math.min(1, p * 2) }}>
              <Img src={staticFile(`lennar/${c.src}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${interpolate(f, [a, pagar], [1, 1.1], clamp)})` }} />
            </div>
          );
        })}
        </AbsoluteFill>
        <div style={{ position: "absolute", top: 290, width: "100%", textAlign: "center" }}>
          <Pastilla f={f} a={enc + 2} size={46}>Una casa que te</Pastilla>
          <Grande f={f} a={cue("encante", 1, d) - 3} size={130} style={{ marginTop: 10 }}>Encante</Grande>
        </div>
      </AbsoluteFill>
    );
  return (
    <AbsoluteFill>
      <Fondo f={f} />
      <div style={{ position: "absolute", top: cuad ? 300 : 465, width: "100%", textAlign: "center" }}>
        {f < cue("encontrar", 1, d) - 3 ? (
          <div>
            <Grande f={f} a={d + 3} size={92} color={TINTA}>Como</Grande>
            <Grande f={f} a={cue("realtor", 1, d) - 3} size={92} color={NARANJA}>Realtor</Grande>
          </div>
        ) : f < pagar ? (
          <div>
            <Pastilla f={f} a={cue("encontrar", 1, d) - 3} size={42}>Una casa que te</Pastilla>
            <Grande f={f} a={cue("encante", 1, d) - 3} size={110} color={NARANJA} style={{ marginTop: 14 }}>Encante</Grande>
          </div>
        ) : f < todo ? (
          <div>
            <Pastilla f={f} a={pagar} size={42}>Y que puedas</Pastilla>
            <Grande f={f} a={pagar + 2} size={110} color={TINTA} style={{ marginTop: 14 }}>Pagar</Grande>
            <div style={{ marginTop: 6 }}><Etiqueta f={f} a={cue("tranquilidad", 1, d) - 3} size={50}>con tranquilidad</Etiqueta></div>
          </div>
        ) : f < cuanto ? (
          <div>
            <Grande f={f} a={todo} size={70} color={TINTA}>Revisamos todo</Grande>
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 16, margin: "24px 70px 0" }}>
              {cosas.map((c) => {
                const q = muelle(f, c.c - 3, 12);
                return (
                  <div key={c.txt} style={{ display: "flex", alignItems: "center", gap: 12, background: "#FFF", borderRadius: 40, padding: "10px 24px 10px 12px", boxShadow: "0 8px 20px rgba(0,0,0,0.12)", transform: `scale(${q})`, opacity: Math.min(1, q * 1.5) }}>
                    <Check p={entra(f, c.c, 8)} s={44} />
                    <span style={{ fontFamily: POP, fontWeight: 700, fontSize: 40, color: TINTA, textTransform: "uppercase" }}>{c.txt}</span>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div>
            <Grande f={f} a={cuanto} size={78} color={TINTA}>¿Cuánto pagarías</Grande>
            <div style={{ marginTop: 10 }}><Pastilla f={f} a={cue("realmente", 1, d) - 3} size={54}>realmente cada mes?</Pastilla></div>
          </div>
        )}
      </div>
      <Tarjeta t={t} f={f} a={d} top={800} alto={620} pos="50% 32%" zoom={1.3} />
    </AbsoluteFill>
  );
};

/** E5, el cierre: Andrea en el salón, «antes de renunciar», y la llamada a la acción con las flechas hacia abajo */
const E5: React.FC = () => {
  const { f, cue } = useVoz();
  const cuad = useCuad();
  const t = tramo("E5");
  const d = fr(t.desde);
  const toca = cue("toca", 1, d) - 3;
  const zoom = interpolate(f, [d, toca, toca + 10], [1.12, 1.16, 1.24], clamp);
  return (
    <AbsoluteFill>
      <Toma t={t} zoom={zoom} style={{ transformOrigin: "50% 35%" }} />
      <Velo />
      {f < toca ? (
        <div style={{ position: "absolute", top: 900, width: "100%", textAlign: "center" }}>
          {f < cue("conoce", 1, d) - 3 ? (
            <>
              <Pastilla f={f} a={d + 3} size={46}>Antes de</Pastilla>
              <Grande f={f} a={cue("renunciar", 1, d) - 3} size={124} style={{ marginTop: 12 }}>Renunciar</Grande>
            </>
          ) : (
            <>
              <Pastilla f={f} a={cue("conoce", 1, d) - 3} size={46}>Conoce las</Pastilla>
              <Grande f={f} a={cue("alternativas", 1, d) - 3} size={110} style={{ marginTop: 12 }}>Alternativas</Grande>
            </>
          )}
        </div>
      ) : (
        <>
          <div style={{ position: "absolute", top: cuad ? 1040 : 1135, width: "100%", display: "flex", justifyContent: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 18, background: "#FFF", borderRadius: 60, padding: "18px 40px 18px 24px", boxShadow: "0 14px 34px rgba(0,0,0,0.3)", transform: `scale(${muelle(f, cue("agenda", 1, d) - 3, 11)})` }}>
              <IconoCalendario s={56} />
              <span style={{ fontFamily: POP, fontWeight: 800, fontSize: 50, color: TINTA, textTransform: "uppercase" }}>Agenda una llamada</span>
            </div>
          </div>
          <div style={{ position: "absolute", top: cuad ? 850 : 945, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", opacity: entra(f, toca, 8) }}>
            {[0, 1, 2].map((i) => {
              const ola = (Math.sin((f - toca) / 5 - i * 0.9) + 1) / 2;
              return (
                <svg key={i} width="90" height="40" viewBox="0 0 24 10" style={{ marginTop: -8, opacity: 0.45 + ola * 0.55, transform: `translateY(${ola * 8}px)` }}>
                  <path d="M3 2l9 6 9-6" fill="none" stroke="#FFF" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              );
            })}
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};

// ───────────────────────── el vídeo ─────────────────────────

export default function Video() {
  const { f, cue } = useVoz();
  // 1:1 (1080×1080): el mismo vídeo, recortado de y 250 a 1330 del vertical, con el subtítulo más arriba
  const cuadrado = useVideoConfig().height === 1080;
  // fondo claro detrás del subtítulo: el mapa de E2
  const e2 = fr(tramo("E2a").desde), e3 = fr(tramo("E3").desde);
  const mapa = [cue("en", 1, cue("miami-dade", 1, e2) + 1) - 3, cue("casa", 1, cue("en", 1, cue("miami-dade", 1, e2) + 1)) - 3];
  // 1:1: el subtítulo queda debajo de la tarjeta, sobre el fondo crema, así que va oscuro
  const t2 = tramo("E2cta"), t4 = tramo("E4"), e4 = fr(t4.desde);
  const enTarjeta = (f >= fr(t2.desde) && f < fr(t2.desde + t2.dur)) || (f >= e4 && f < fr(t4.desde + t4.dur) && !(f >= cue("encontrar", 1, e4) - 3 && f < cue("pagar", 1, e4) - 3));
  const claro = (f >= mapa[0] && f < mapa[1]) || (cuadrado && enTarjeta);
  const escenas: Record<string, React.FC> = { E1, E2a, E2cta, E3, E4, E5 };
  return (
    <AbsoluteFill style={{ background: CREMA }}>
     <div style={{ position: "absolute", left: 0, top: cuadrado ? -250 : 0, width: 1080, height: 1920 }}>
      {TRAMOS.map((t) => {
        const C = escenas[t.escena];
        // la editora: el salto de 0:33 (E2cta → E3) muy brusco; E2cta sigue debajo y E3 entra con un fundido suave
        const extra = t.escena === "E2cta" ? FUNDE : 0;
        const funde = t.escena === "E3";
        const a = fr(t.desde);
        return (
          <Sequence key={t.escena} from={a} durationInFrames={fr(t.dur) + extra}>
            <AbsoluteFill style={funde ? { opacity: interpolate(f, [a, a + FUNDE], [0, 1], clamp), filter: `blur(${interpolate(f, [a, a + FUNDE], [8, 0], clamp)}px)` } : undefined}>
              {C ? <C /> : <Provisional t={t} />}
            </AbsoluteFill>
          </Sequence>
        );
      })}
      {f < fr(TITULO_HASTA) && <Titulo f={f} />}
      <Subtitulo y={cuadrado ? 1205 : 1280} claro={claro} />
     </div>
    </AbsoluteFill>
  );
}

/** mientras se hace: la toma tal cual */
const Provisional: React.FC<{ t: Tramo }> = ({ t }) => (t.fuente === "cam" ? <Toma t={t} /> : <AbsoluteFill style={{ background: "#222" }} />);
