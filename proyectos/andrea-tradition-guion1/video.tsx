// AndreaHidalgo_Tradition_Guion 1. Andrea a cámara + apoyos gráficos en el estilo de la serie Tradition (Guion 2):
// fondo crema con aros naranjas, título fijo arriba en cajas blancas, Andrea en tarjeta con borde naranja desplazado,
// cifras y pastillas naranjas, subtítulo blanco en cursiva palabra a palabra.
import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, interpolate, spring, Easing, delayRender, continueRender } from "remotion";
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
    src={staticFile("crudo/camara-color.mp4")}
    startFrom={fr(t.en)}
    muted
    style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom})`, ...style }}
  />
);

/** el título fijo de arriba: texto negro sobre cajas blancas, una por línea */
const Titulo: React.FC<{ f: number }> = ({ f }) => {
  const lineas = ["¿Buscas casa en el sur de Florida,", "pero los precios de Miami te limitan?"];
  return (
    <div style={{ position: "absolute", top: 286, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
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

/** subtítulo: blanco en cursiva, palabra a palabra, con sombra para que se lea sobre cualquier fondo */
const Subtitulo: React.FC<{ y: number }> = ({ y }) => {
  const { f, palabras, bloques } = useVoz();
  const b = bloques.find((x) => f >= x.desde && f < x.hasta);
  if (!b) return null;
  return (
    <div
      style={{
        position: "absolute", top: y, left: 120, right: 120, textAlign: "center", fontFamily: POP, fontStyle: "italic",
        fontWeight: 600, fontSize: 50, lineHeight: 1.2, color: "#FFFFFF",
        textShadow: "0 2px 6px rgba(0,0,0,0.55), 0 0 18px rgba(0,0,0,0.35)",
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
          <Img src={staticFile("stock/miami-brickell.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "62% 50%", transform: `scale(${fotoZoom})` }} />
          <Velo />
          <div style={{ position: "absolute", top: 860, width: "100%", textAlign: "center" }}>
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
  const p = entra(f, a, 10);
  const datos = [
    { n: "3", txt: "habitaciones", icono: <IconoCama />, c: cue("habitaciones") },
    { n: "2", txt: "baños", icono: <IconoBano />, c: cue("banos") },
    { n: "2", txt: "carros en garaje", icono: <IconoCarro />, c: cue("garaje") },
  ];
  return (
    <AbsoluteFill style={{ opacity: p }}>
      {/* el comedor de la casa modelo, sin Andrea en primer plano: un trozo de la toma del comedor */}
      <OffthreadVideo src={staticFile("crudo/camara-color.mp4")} startFrom={fr(15.2)} muted style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${interpolate(f, [a, a + 150], [1.15, 1.28], clamp)})`, filter: "brightness(0.95)" }} />
      <Velo />
      <div style={{ position: "absolute", top: 470, width: "100%", textAlign: "center" }}>
        <Pastilla f={f} a={a + 2} size={44}>Casa completamente</Pastilla>
        <Grande f={f} a={cue("nueva") - 3} size={150} style={{ marginTop: 14 }}>Nueva</Grande>
      </div>
      <div style={{ position: "absolute", top: 770, left: 90, right: 90, display: "flex", flexDirection: "column", gap: 22 }}>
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

// ───────────────────────── el vídeo ─────────────────────────

export default function Video() {
  const { f } = useVoz();
  const escenas: Record<string, React.FC> = { E1, E2a };
  return (
    <AbsoluteFill style={{ background: CREMA }}>
      {TRAMOS.map((t) => {
        const C = escenas[t.escena];
        return (
          <Sequence key={t.escena} from={fr(t.desde)} durationInFrames={fr(t.dur)}>
            {C ? <C /> : <Provisional t={t} />}
          </Sequence>
        );
      })}
      <Titulo f={f} />
      <Subtitulo y={1280} />
    </AbsoluteFill>
  );
}

/** mientras se hace: la toma tal cual */
const Provisional: React.FC<{ t: Tramo }> = ({ t }) => (t.fuente === "cam" ? <Toma t={t} /> : <AbsoluteFill style={{ background: "#222" }} />);
