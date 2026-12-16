// IDU × Ascend: las entrevistas montadas (medios/base.mp4, sin audio; la voz es medios/voz.mp3) con la marca de Ascend:
// logos arriba, rótulos de nombre, textos de apoyo por momento, cortinilla diagonal entre momentos y cierre con el logo.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, Easing, Img, OffthreadVideo, continueRender, delayRender, interpolate, spring, staticFile } from "remotion";
import { Subtitulo, useVoz } from "@motor";
import cortes from "./cortes.json";
import voz from "./palabras.json";

// Ubuntu (Ubuntu Font Licence), desde medios/letra: la letra de la marca
const UBUNTU = "Ubuntu";
const waitUntilDone = () =>
  Promise.all(
    ["300", "400", "500", "700"].map(async (w) => {
      const ff = new FontFace(UBUNTU, `url(${staticFile(`letra/ubuntu-latin-${w}-normal.woff2`)}) format("woff2")`, { weight: w });
      document.fonts.add(await ff.load());
    }),
  );

const C = { morado: "#7723AE", naranja: "#F77E00", azul: "#009CEC", noche: "#091543" };
const W = 1080, H = 1920;
const FIN_VOZ = (voz as { duracion: number }).duracion + 0.2; // s: aquí empieza el cierre
const suave = Easing.bezier(0.22, 1, 0.36, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

type Corte = { t: number; fuente: string; momento: number };
const CORTES = cortes as Corte[];
const inicioMomento = (m: number) => CORTES.find((c) => c.momento === m)!.t;

/** el plano: cada corte alterna encuadre (abierto / cerrado) para que el salto no se note, con un empuje lento */
const Plano: React.FC = () => {
  const { f, fps } = useVoz();
  const t = f / fps;
  let k = 0;
  while (k + 1 < CORTES.length && CORTES[k + 1].t <= t + 1e-6) k++;
  const desde = CORTES[k].t, hasta = CORTES[k + 1]?.t ?? FIN_VOZ;
  const cerca = k % 2 === 1;
  const empuje = interpolate(t, [desde, hasta], [0, 0.025], clamp);
  const escala = (cerca ? 1.13 : 1.02) + empuje;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: C.noche }}>
      <OffthreadVideo src={staticFile("base.mp4")} muted style={{ width: W, height: H, transform: `scale(${escala})`, transformOrigin: "50% 30%" }} />
      {/* degradados para que lean los logos y el subtítulo */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(9,21,67,0.55) 0%, rgba(9,21,67,0) 24%, rgba(9,21,67,0) 55%, rgba(9,21,67,0.55) 78%, rgba(9,21,67,0.7) 100%)" }} />
    </AbsoluteFill>
  );
};

/** Ascend × IDU arriba, siempre (entran al principio) */
const Logos: React.FC = () => {
  const { f, fps } = useVoz();
  const e = spring({ frame: f - 4, fps, config: { damping: 18, mass: 0.7 } });
  return (
    <div style={{ position: "absolute", top: 292, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 34, opacity: e, transform: `translateY(${(1 - e) * -30}px)` }}>
      <Img src={staticFile("ascend_blanco.png")} style={{ height: 66, filter: "drop-shadow(0 3px 10px rgba(0,0,0,0.35))" }} />
      <div style={{ width: 3, height: 62, background: C.naranja, transform: "skewX(-22deg)", borderRadius: 2 }} />
      <Img src={staticFile("idu_blanco.png")} style={{ height: 58, filter: "drop-shadow(0 3px 10px rgba(0,0,0,0.35))" }} />
    </div>
  );
};

/** las dos franjas diagonales de la marca (naranja gruesa + fina), como en el manual */
const Franjas: React.FC<{ x: number; color?: string; fina?: string; alto?: number; grosor?: number }> = ({ x, color = C.naranja, fina = C.naranja, alto = 2600, grosor = 34 }) => (
  <>
    <div style={{ position: "absolute", left: x, top: -340, width: grosor, height: alto, background: color, transform: "rotate(25deg)", transformOrigin: "50% 50%" }} />
    <div style={{ position: "absolute", left: x + grosor + 26, top: -340, width: grosor * 0.45, height: alto, background: fina, transform: "rotate(25deg)", transformOrigin: "50% 50%" }} />
  </>
);

/** cortinilla entre momentos: las franjas cruzan la pantalla de izquierda a derecha en el corte */
const Cortinilla: React.FC<{ en: number }> = ({ en }) => {
  const { f, fps } = useVoz();
  const p = interpolate(f, [en * fps - 9, en * fps + 9], [0, 1], clamp);
  if (p <= 0 || p >= 1) return null;
  const x = interpolate(Easing.inOut(Easing.cubic)(p), [0, 1], [-900, 1900]);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div style={{ position: "absolute", left: x - 1500, top: -400, width: 1500, height: 2800, background: C.noche, transform: "rotate(25deg)", opacity: 0.0 }} />
      <Franjas x={x} color={C.naranja} fina={C.morado} grosor={120} />
      <Franjas x={x - 260} color={C.morado} fina={C.azul} grosor={70} />
    </AbsoluteFill>
  );
};

/** rótulo de nombre: barra naranja, nombre en blanco sobre noche, cargo debajo */
const Rotulo: React.FC<{ desde: number; hasta: number; nombre: string; cargo: string[] }> = ({ desde, hasta, nombre, cargo }) => {
  const { f, fps } = useVoz();
  const a = (desde * fps), b = (hasta * fps);
  if (f < a - 2 || f > b + 12) return null;
  const e = spring({ frame: f - a, fps, config: { damping: 20, mass: 0.8 } });
  const s = interpolate(f, [b - 8, b + 4], [0, 1], { ...clamp, easing: suave });
  const x = (1 - e) * -620 - s * 620;
  return (
    <div style={{ position: "absolute", left: 70, top: 1010, transform: `translateX(${x}px)`, fontFamily: UBUNTU }}>
      <div style={{ display: "flex" }}>
        <div style={{ width: 14, background: C.naranja }} />
        <div style={{ background: C.noche, padding: "18px 30px 18px 26px", boxShadow: "0 10px 30px rgba(0,0,0,0.35)" }}>
          <div style={{ color: "#fff", fontWeight: 700, fontSize: 50, lineHeight: "58px" }}>{nombre}</div>
          {cargo.map((c, i) => (
            <div key={i} style={{ color: i === 0 ? C.azul : "#E6E8F2", fontWeight: i === 0 ? 500 : 400, fontSize: 32, lineHeight: "42px" }}>{c}</div>
          ))}
        </div>
      </div>
      <div style={{ width: 210, height: 9, marginLeft: 14, background: C.morado, transform: `scaleX(${e})`, transformOrigin: "0 0" }} />
    </div>
  );
};

/** texto de apoyo de cada momento: etiqueta que se «escribe» de izquierda a derecha con su franja */
const Apoyo: React.FC<{ en: number; dura?: number; arriba: string; abajo?: string; color?: string }> = ({ en, dura = 5, arriba, abajo, color = C.morado }) => {
  const { f, fps } = useVoz();
  const a = en, b = en + dura * fps;
  if (f < a || f > b + 10) return null;
  const e = interpolate(f, [a, a + 14], [0, 1], { ...clamp, easing: suave });
  const e2 = interpolate(f, [a + 6, a + 20], [0, 1], { ...clamp, easing: suave });
  const s = interpolate(f, [b - 6, b + 8], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1000, display: "flex", flexDirection: "column", alignItems: "center", fontFamily: UBUNTU, opacity: 1 - s, transform: `translateY(${s * 20}px)` }}>
      <div style={{ background: color, color: "#fff", fontWeight: 700, fontSize: 52, lineHeight: "64px", padding: "10px 30px", clipPath: `inset(0 ${(1 - e) * 100}% 0 0)`, boxShadow: "0 10px 30px rgba(0,0,0,0.3)", maxWidth: 800, textAlign: "center" }}>
        {arriba}
      </div>
      {abajo && (
        <div style={{ background: "#fff", color: C.noche, fontWeight: 500, fontSize: 36, lineHeight: "46px", padding: "6px 22px", clipPath: `inset(0 ${(1 - e2) * 100}% 0 0)`, maxWidth: 800, textAlign: "center" }}>
          {abajo}
        </div>
      )}
      <div style={{ width: 120, height: 8, marginTop: 10, background: C.naranja, transform: `scaleX(${e2})` }} />
    </div>
  );
};

/** el cierre: fondo noche, las franjas entran y el logo de Ascend se asienta */
const Cierre: React.FC = () => {
  const { f, fps } = useVoz();
  const a = FIN_VOZ * fps;
  if (f < a - 12) return null;
  const fondo = interpolate(f, [a - 12, a + 6], [0, 1], { ...clamp, easing: suave });
  const fr = interpolate(f, [a - 4, a + 16], [0, 1], { ...clamp, easing: suave });
  const logo = spring({ frame: f - a - 8, fps, config: { damping: 16, mass: 0.8 } });
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ background: C.noche, clipPath: `polygon(0 0, ${fondo * 160}% 0, ${fondo * 160 - 60}% 100%, 0 100%)` }} />
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - fr) * 1600}px)` }}>
        <Franjas x={690} grosor={40} />
      </div>
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - fr) * -1600}px)` }}>
        <Franjas x={170} grosor={22} color={C.morado} fina={C.morado} />
      </div>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <Img src={staticFile("ascend_blanco.png")} style={{ width: 640, opacity: logo, transform: `scale(${0.85 + 0.15 * logo}) translateY(${(1 - logo) * 30}px)` }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export default function Video() {
  const { cue, fps } = useVoz();
  const [espera] = useState(() => delayRender("Ubuntu"));
  const [lista, setLista] = useState(false);
  useEffect(() => {
    waitUntilDone().then(() => {
      setLista(true);
      continueRender(espera);
    });
  }, [espera]);
  if (!lista) return null;
  const astrid = CORTES.findIndex((c) => c.fuente === "A");
  const m3 = inicioMomento(3) * fps;
  return (
    <AbsoluteFill style={{ background: C.noche }}>
      <Plano />
      <Logos />
      <Rotulo desde={0.15} hasta={CORTES[astrid].t - 0.1} nombre="Sebastián Morales" cargo={["BIM Manager", "Instituto de Desarrollo Urbano (IDU)"]} />
      <Rotulo desde={CORTES[astrid].t + 0.1} hasta={CORTES[astrid + 1].t - 0.1} nombre="Astrid González" cargo={["Área de Capacitación", "IDU"]} />
      <Apoyo en={cue("transformacion", 1)} arriba="Transformación digital" abajo="en infraestructura" />
      <Apoyo en={cue("cde")} dura={5.5} arriba="Gestión centralizada en CDE" abajo="Entorno Común de Datos" color={C.azul} />
      <Apoyo en={cue("inteligencia", 1, m3)} dura={5.5} arriba="BIM + Inteligencia Artificial" abajo="aplicada a procesos" />
      <Apoyo en={cue("acompanamiento", 1)} arriba="Acompañamiento cercano" abajo="y respuesta ágil" color={C.naranja} />
      <Apoyo en={cue("felicitar")} dura={5.5} arriba="Equipos listos para el futuro" abajo="BIM + IA" />
      <Subtitulo estilo={{ letra: UBUNTU, tamano: 64, interlineado: 76, ancho: 760, arriba: 1262, borde: { color: C.noche, grosor: 8, sombra: "0 4px 14px rgba(0,0,0,0.5)" }, dicha: "#FFFFFF", recuadro: { color: C.naranja, relleno: 0.3, trazo: 3, tirador: 20, retardo: 4 } }} />
      {[2, 3, 4, 5].map((m) => (
        <Cortinilla key={m} en={inicioMomento(m)} />
      ))}
      <Cierre />
    </AbsoluteFill>
  );
}
