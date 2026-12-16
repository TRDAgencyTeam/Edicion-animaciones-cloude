// John Roa — Los fundadores de Google acaban de comprar en Miami.
// Base: la toma de John (corte limpio). Encima: B-roll de Freepik y gráficos animados con la marca de John
// (rojo #B91E23, granate #720E10, gris #7E9297, azul noche #042B3F; Poppins + Playfair Display).
import React from "react";
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile, interpolate, spring, Easing, delayRender, continueRender } from "remotion";
import { useVoz } from "@motor";

// letras de la marca, desde medios/letras (el navegador del render no llega a Google Fonts)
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

/** entra con muelle desde el fotograma `desde` */
function useEntra(desde: number, damping = 14) {
  const { f, fps } = useVoz();
  return spring({ frame: f - desde, fps, config: { damping, mass: 0.6 } });
}

/** B-roll a pantalla completa: entra con un barrido, se acerca despacio, sale con otro barrido */
const Broll: React.FC<{ src: string; desde: number; hasta: number; zoom?: [number, number]; children?: React.ReactNode }> = ({ src, desde, hasta, zoom = [1.08, 1.0], children }) => {
  const sinEntrada = desde <= 0; // el primer fotograma ya es el plano, sin barrido
  const { f } = useVoz();
  const dur = Math.max(1, hasta - desde);
  const t = (f - desde) / dur;
  const entra = sinEntrada ? 1 : interpolate(f, [desde, desde + 8], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const sale = interpolate(f, [hasta - 7, hasta], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const s = interpolate(t, [0, 1], zoom, clamp);
  return (
    <Sequence from={desde} durationInFrames={dur}>
      <AbsoluteFill style={{ clipPath: `inset(${(1 - entra) * 100}% 0 0 0)`, opacity: 1 - sale }}>
        <AbsoluteFill style={{ transform: `scale(${s})` }}>
          <OffthreadVideo src={staticFile(src)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </AbsoluteFill>
        {/* oscurece arriba y abajo para que se lean el título y el subtítulo */}
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,43,63,0.55) 0%, rgba(4,43,63,0) 35%, rgba(4,43,63,0) 52%, rgba(0,0,0,0.55) 78%)" }} />
        {children}
      </AbsoluteFill>
    </Sequence>
  );
};

/** etiqueta de marca: barra roja + texto en Poppins, con palabra en Playfair cursiva */
const Etiqueta: React.FC<{ desde: number; hasta?: number; y: number; x?: number; arriba: string; acento?: string; tam?: number }> = ({ desde, hasta, y, x = 90, arriba, acento, tam = 72 }) => {
  const { f } = useVoz();
  const e = useEntra(desde);
  const fuera = hasta ? interpolate(f, [hasta - 6, hasta], [1, 0], clamp) : 1;
  if (f < desde || (hasta && f > hasta)) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: e * fuera, transform: `translateY(${(1 - e) * 40}px)` }}>
      <div style={{ width: interpolate(e, [0, 1], [0, 120]), height: 10, background: ROJO, marginBottom: 18 }} />
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: tam, lineHeight: 1.02, color: "#fff", letterSpacing: -1, textShadow: "0 6px 24px rgba(0,0,0,0.5)", maxWidth: 860 }}>
        {arriba}
        {acento && (
          <>
            <br />
            <span style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, color: "#fff", background: ROJO, padding: "0 18px", display: "inline-block", marginTop: 10 }}>{acento}</span>
          </>
        )}
      </div>
    </div>
  );
};

/** pin de ubicación que cae en su sitio */
const Pin: React.FC<{ desde: number; x: number; y: number; texto: string }> = ({ desde, x, y, texto }) => {
  const { f } = useVoz();
  const e = useEntra(desde, 11);
  if (f < desde) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translateY(${(1 - e) * -80}px) scale(${0.6 + 0.4 * e})`, opacity: Math.min(1, e * 2), transformOrigin: "left bottom" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, background: "rgba(4,43,63,0.88)", border: `3px solid ${ROJO}`, borderRadius: 60, padding: "14px 30px 14px 18px" }}>
        <svg width="46" height="58" viewBox="0 0 24 30"><path d="M12 0C5.4 0 0 5.2 0 11.7 0 20.5 12 30 12 30s12-9.5 12-18.3C24 5.2 18.6 0 12 0z" fill={ROJO} /><circle cx="12" cy="11.5" r="4.6" fill="#fff" /></svg>
        <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 50, color: "#fff" }}>{texto}</span>
      </div>
    </div>
  );
};

/** ficha de persona / empresa */
const Ficha: React.FC<{ desde: number; x: number; y: number; nombre: string; detalle: string }> = ({ desde, x, y, nombre, detalle }) => {
  const { f } = useVoz();
  const e = useEntra(desde);
  if (f < desde) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: e, transform: `translateX(${(1 - e) * -60}px)`, background: "rgba(255,255,255,0.96)", borderLeft: `12px solid ${ROJO}`, padding: "18px 30px", boxShadow: "0 14px 40px rgba(0,0,0,0.35)" }}>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 54, color: NOCHE, lineHeight: 1.05 }}>{nombre}</div>
      <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 38, color: GRANATE }}>{detalle}</div>
    </div>
  );
};

/** oficinas ×4: un bloque que se convierte en cuatro */
const Oficinas: React.FC<{ desde: number; x4: number }> = ({ desde, x4 }) => {
  const { f, fps } = useVoz();
  const e = useEntra(desde);
  if (f < desde) return null;
  const bloque = (i: number) => {
    const s = i === 0 ? 1 : spring({ frame: f - x4 - i * 4, fps, config: { damping: 12, mass: 0.5 } });
    return <div key={i} style={{ width: 150, height: 150, background: i === 0 ? GRIS : ROJO, transform: `scale(${s})`, borderRadius: 10, boxShadow: "0 10px 30px rgba(0,0,0,0.35)" }} />;
  };
  const n = interpolate(f, [x4, x4 + 18], [1, 4], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <div style={{ position: "absolute", left: 90, top: 330, opacity: e, display: "flex", alignItems: "center", gap: 50 }}>
      <div style={{ display: "grid", gridTemplateColumns: "150px 150px", gap: 16 }}>{[0, 1, 2, 3].map(bloque)}</div>
      <div>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 170, color: "#fff", lineHeight: 0.9, textShadow: "0 8px 30px rgba(0,0,0,0.5)" }}>×{Math.round(n)}</div>
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 48, color: "#fff", background: ROJO, padding: "2px 16px", display: "inline-block" }}>oficinas en Brickell</div>
      </div>
    </div>
  );
};

/** fichas de empresas que se van sumando: Palantir • Citadel • Google */
const Capital: React.FC<{ palantir: number; citadel: number; google: number; hasta: number }> = ({ palantir, citadel, google, hasta }) => {
  const { f } = useVoz();
  const nombres: [string, number][] = [["Palantir", palantir], ["Citadel", citadel], ["Google", google]];
  if (f < palantir || f > hasta) return null;
  const fuera = interpolate(f, [hasta - 6, hasta], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: 90, top: 330, opacity: fuera }}>
      <div style={{ display: "flex", gap: 18, flexWrap: "wrap", width: 860 }}>
        {nombres.map(([n, d]) => (
          <Chip key={n} desde={d} texto={n} />
        ))}
      </div>
    </div>
  );
};
const Chip: React.FC<{ desde: number; texto: string }> = ({ desde, texto }) => {
  const { f } = useVoz();
  const e = useEntra(desde, 11);
  if (f < desde) return null;
  return (
    <div style={{ transform: `scale(${0.5 + 0.5 * e})`, opacity: e, background: ROJO, color: "#fff", fontFamily: SANS, fontWeight: 800, fontSize: 64, padding: "10px 34px", borderRadius: 8, boxShadow: "0 10px 30px rgba(0,0,0,0.4)" }}>{texto}</div>
  );
};

/** el mercado reacciona: una línea que sube y una flecha hacia lo alto */
const Grafica: React.FC<{ desde: number; sube: number; hasta: number }> = ({ desde, sube, hasta }) => {
  const { f } = useVoz();
  const e = useEntra(desde);
  if (f < desde || f > hasta) return null;
  const fuera = interpolate(f, [hasta - 6, hasta], [1, 0], clamp);
  const p = interpolate(f, [desde, sube + 12], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const pts = [[0, 300], [140, 270], [260, 285], [380, 230], [500, 240], [620, 150], [740, 40]];
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x},${y}`).join(" ");
  return (
    <div style={{ position: "absolute", left: 70, top: 290, width: 940, opacity: e * fuera, background: "rgba(4,43,63,0.9)", borderRadius: 24, padding: "22px 40px", borderTop: `8px solid ${ROJO}` }}>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 40, color: GRIS, letterSpacing: 2 }}>MERCADO INMOBILIARIO · MIAMI</div>
      <svg width="860" height="190" viewBox="-10 0 780 340" preserveAspectRatio="none" style={{ marginTop: 6 }}>
        <path d={d} fill="none" stroke={ROJO} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
        {p > 0.98 && <path d="M740,40 l-34,6 m34,-6 l-6,34" stroke={ROJO} strokeWidth={12} strokeLinecap="round" />}
      </svg>
    </div>
  );
};

/** California vs Florida, a pantalla completa */
const Fiscal: React.FC<{ desde: number; ca: number; fl: number; cero: number; hasta: number }> = ({ desde, ca, fl, cero, hasta }) => {
  const { f } = useVoz();
  const eCa = useEntra(ca);
  const eFl = useEntra(fl);
  const eCero = useEntra(cero, 9);
  if (f < desde || f > hasta) return null;
  const entra = interpolate(f, [desde, desde + 10], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const sale = interpolate(f, [hasta - 8, hasta], [0, 1], clamp);
  const lado = (titulo: string, color: string, e: number, cuerpo: React.ReactNode) => (
    <div style={{ flex: 1, opacity: e, transform: `translateY(${(1 - e) * 60}px)`, background: color, borderRadius: 24, padding: "36px 30px", minHeight: 560, display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 58, color: "#fff" }}>{titulo}</div>
      {cuerpo}
    </div>
  );
  return (
    <AbsoluteFill style={{ background: NOCHE, clipPath: `circle(${entra * 150}% at 50% 40%)`, opacity: 1 - sale }}>
      <div style={{ position: "absolute", top: 300, left: 70, right: 70 }}>
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 60, color: GRIS, marginBottom: 30 }}>¿Por qué todos miran hacia acá?</div>
        <div style={{ display: "flex", gap: 28 }}>
          {lado("California", GRANATE, eCa, <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 42, color: "#fff", lineHeight: 1.25 }}>Debate de nuevos impuestos a los patrimonios altos</div>)}
          {lado(
            "Florida",
            ROJO,
            eFl,
            <>
              <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 190, color: "#fff", lineHeight: 0.9, transform: `scale(${0.6 + 0.4 * eCero})`, transformOrigin: "left center", opacity: eCero }}>0%</div>
              <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 38, color: "#fff", lineHeight: 1.25, opacity: eCero }}>impuesto estatal sobre la renta</div>
            </>,
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** cierre: Decisión financiera > Lifestyle */
const Decision: React.FC<{ desde: number; hasta: number }> = ({ desde, hasta }) => {
  const { f } = useVoz();
  const e = useEntra(desde);
  if (f < desde || f > hasta) return null;
  const fuera = interpolate(f, [hasta - 6, hasta], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: 90, top: 330, opacity: e * fuera, transform: `translateY(${(1 - e) * 40}px)` }}>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 84, color: "#fff", lineHeight: 1, textShadow: "0 6px 24px rgba(0,0,0,0.55)" }}>Decisión financiera</div>
      <div style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 14 }}>
        <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 84, color: ROJO, textShadow: "0 6px 24px rgba(0,0,0,0.4)" }}>&gt;</span>
        <span style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 78, color: "#fff", textDecoration: `line-through ${ROJO} 8px`, textShadow: "0 6px 24px rgba(0,0,0,0.55)" }}>Lifestyle</span>
      </div>
    </div>
  );
};

/** CTA: Comenta BRICKELL */
const Cta: React.FC<{ desde: number }> = ({ desde }) => {
  const { f, fps } = useVoz();
  const e = useEntra(desde, 10);
  if (f < desde) return null;
  const latido = 1 + 0.04 * Math.sin(((f - desde) / fps) * Math.PI * 2 * 1.2) * Math.min(1, (f - desde) / 20);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 360, display: "flex", justifyContent: "center", opacity: e, transform: `scale(${(0.5 + 0.5 * e) * latido})` }}>
      <div style={{ background: "#fff", borderRadius: 28, padding: "26px 44px", display: "flex", alignItems: "center", gap: 26, boxShadow: "0 20px 60px rgba(0,0,0,0.45)", borderBottom: `10px solid ${ROJO}` }}>
        <svg width="80" height="80" viewBox="0 0 24 24"><path d="M4 3h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H9l-5 4v-4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" fill={ROJO} /></svg>
        <div>
          <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 46, color: GRANATE, lineHeight: 1 }}>Comenta</div>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 92, color: NOCHE, lineHeight: 1, letterSpacing: 2 }}>BRICKELL</div>
        </div>
      </div>
    </div>
  );
};

export default function Video() {
  const { cue, cueFin } = useVoz();

  // momentos, sacados de la voz
  const cuadruplico = cue("cuadruplicó");
  const yEsQue = cue("es", 1, cue("Brickell"));
  const larry = cue("Larry");
  const coconut = cue("Coconut");
  const yJusto = cue("justo");
  const cuatro = cue("cuatro");
  const finFinanciero = cueFin("financiero");
  const palantir = cue("Palantir");
  const ken = cue("Ken");
  const finBrickell2 = cueFin("Brickell", 1, ken);
  const quiere = cue("Quiere");
  const alto = cue("alto");
  const porQue = cue("Por", 1, cue("alto"));
  const california = cue("California");
  const florida = cue("Florida");
  const cero = cue("cero");
  const finCapital = cueFin("capital", 1, cero);
  const financiera = cue("financiera");
  const comenta = cue("Comenta");

  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {/* la toma de John, siempre debajo */}
      <OffthreadVideo src={staticFile("john.mp4")} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />

      {/* 1. gancho: abre en Brickell (el bruto empieza con John caminando hacia la silla) */}
      <Broll src="brickell_open.mp4" desde={0} hasta={cue("propiedades")} zoom={[1.15, 1.0]} />
      <Etiqueta desde={0} hasta={cuadruplico} y={330} arriba="GOOGLE SE EXPANDE" acento="en Miami" tam={78} />
      <Broll src="brickell_rise.mp4" desde={cuadruplico - 4} hasta={yEsQue - 2} />

      {/* 2. lo residencial */}
      <Broll src="venetian.mp4" desde={larry - 3} hasta={coconut - 2}>
        <Ficha desde={larry} x={90} y={340} nombre="Larry Page" detalle="cofundador de Google" />
        <Ficha desde={cue("Sergey")} x={90} y={520} nombre="Sergey Brin" detalle="cofundador de Google" />
      </Broll>
      <Broll src="mb_canal.mp4" desde={coconut - 2} hasta={yJusto - 2}>
        <Pin desde={coconut} x={90} y={340} texto="Coconut Grove" />
        <Pin desde={cue("Beach")} x={90} y={480} texto="Miami Beach" />
      </Broll>

      {/* 3. lo corporativo */}
      <Broll src="brickell_bldg.mp4" desde={yJusto - 2} hasta={finFinanciero + 8}>
        <Oficinas desde={yJusto + 4} x4={cuatro} />
      </Broll>

      {/* 4. el patrón de capital */}
      <Broll src="cranes.mp4" desde={palantir - 2} hasta={finBrickell2 + 6}>
        <Capital palantir={palantir} citadel={ken} google={cue("Brickell", 1, ken)} hasta={finBrickell2 + 6} />
        <Etiqueta desde={cue("torre")} y={470} arriba="" acento="El capital marca el rumbo" tam={60} />
      </Broll>
      <Grafica desde={quiere} sube={alto} hasta={porQue - 2} />

      {/* 5. el porqué fiscal */}
      <Etiqueta desde={porQue} hasta={california} y={330} arriba="¿POR QUÉ TODOS" acento="miran hacia acá?" tam={74} />
      <Fiscal desde={california - 4} ca={california} fl={florida} cero={cero} hasta={finCapital + 10} />

      {/* 6. reencuadre y CTA */}
      <Decision desde={financiera} hasta={comenta - 2} />
      <Cta desde={comenta} />
    </AbsoluteFill>
  );
}
