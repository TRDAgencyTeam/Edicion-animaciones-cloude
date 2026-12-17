// IDU × Ascend, vídeo 2: metodología BIM y CDE. Sale del montaje de idu-diplomados (fuentes/dividir.py): presentación de
// Sebastián (solo rótulo), transformación digital, habilidades (BIM, CDE, IA) y cierre con el logo y el eslogan.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, Easing, Freeze, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, spring, staticFile } from "remotion";
import { useVoz } from "@motor";
import apoyos from "./apoyos.json";
import cortes from "./cortes.json";
import voz from "./palabras.json";
import empalmes from "./empalmes.json";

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

type Corte = { t: number; fuente: string; momento: number; seco?: boolean };
const CORTES = cortes as Corte[];
const inicioMomento = (m: number) => CORTES.find((c) => c.momento === m)!.t;
// empalmes: los cortes que se funden con la toma que sigue (la toma de salida continúa medio segundo, medios/colas)
const EMPALMES = empalmes as { t: number; src: string; n: number }[];
const empalmado = (t: number) => EMPALMES.some((e) => Math.abs(e.t - t) < 0.02);
// donde cambia el momento o la persona (Sebastián / Astrid): ahí va la cortinilla, salvo en un empalme
const persona = (c: Corte) => (["V3", "V4"].includes(c.fuente) ? "S" : "A");
const CAMBIOS = CORTES.filter((c, i) => i > 0 && !empalmado(c.t) && (c.momento !== CORTES[i - 1].momento || persona(c) !== persona(CORTES[i - 1]))).map((c) => c.t);
// las presentaciones (Sebastián y Astrid dicen nombre y cargo): solo el rótulo, sin subtítulo
const finToma = (k: number) => CORTES.find((c, i) => i > k && (c.fuente !== CORTES[k].fuente || c.momento !== CORTES[k].momento))?.t ?? 9999;
const kAstrid = CORTES.findIndex((c) => c.fuente === "A");
const PRESENTA: [number, number][] = [[0, finToma(0)], ...(kAstrid >= 0 ? [[CORTES[kAstrid].t, finToma(kAstrid)] as [number, number]] : [])];

type ApoyoPlano = { desde: number; hasta: number; momento: number; tipo: "v" | "f"; src: string; inicio?: number; lento?: number; sentido: number };
const APOYOS = apoyos as ApoyoPlano[];
const tapado = (t: number) => APOYOS.some((a) => a.desde < t && t <= a.hasta + 0.01);
// los saltos dentro de una misma toma que ningún apoyo tapa: se funden en 8 fotogramas
const FUNDIDOS = CORTES.filter((c, i) => i > 0 && !c.seco && !empalmado(c.t) && !CAMBIOS.includes(c.t) && CORTES[i - 1].fuente === c.fuente && CORTES[i - 1].momento === c.momento && !tapado(c.t)).map((c) => c.t);
const ES_CORTE = (t: number) => CORTES.some((c) => Math.abs(c.t - t) < 0.05);

/** el plano de la entrevista: encuadre fijo, sin zoom; los saltos sin apoyo se funden con el último fotograma */
const Plano: React.FC = () => {
  const { f, fps } = useVoz();
  const video = { width: W, height: H };
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: C.noche }}>
      <OffthreadVideo src={staticFile("base.mp4")} muted style={video} />
      {FUNDIDOS.map((t) => {
        const F = Math.round(t * fps);
        if (f < F || f >= F + 8) return null;
        return (
          <AbsoluteFill key={t} style={{ opacity: interpolate(f, [F, F + 8], [1, 0], { ...clamp, easing: Easing.inOut(Easing.quad) }) }}>
            <Freeze frame={F - 1}>
              <OffthreadVideo src={staticFile("base.mp4")} muted style={video} />
            </Freeze>
          </AbsoluteFill>
        );
      })}
      {EMPALMES.map((e) => {
        const F = Math.round(e.t * fps);
        if (f < F || f >= F + e.n) return null;
        return (
          <Sequence key={e.t} from={F} layout="none">
            <AbsoluteFill style={{ opacity: interpolate(f, [F, F + e.n], [1, 0], { ...clamp, easing: Easing.inOut(Easing.sin) }) }}>
              <OffthreadVideo src={staticFile(e.src)} muted style={video} />
            </AbsoluteFill>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

/** un plano de apoyo: vídeo del evento o foto con movimiento lento; entra y sale con un fundido corto salvo en un corte */
const PlanoApoyo: React.FC<{ a: ApoyoPlano }> = ({ a }) => {
  const { f, fps } = useVoz();
  const t = f / fps;
  const p = interpolate(t, [a.desde, a.hasta], [0, 1], clamp);
  const fi = ES_CORTE(a.desde) ? 1 : interpolate(t, [a.desde, a.desde + 0.17], [0, 1], clamp);
  const fo = ES_CORTE(a.hasta) ? 1 : interpolate(t, [a.hasta - 0.17, a.hasta], [1, 0], clamp);
  let dentro: React.ReactNode;
  if (a.tipo === "v") {
    dentro = (
      <Sequence from={Math.round(a.desde * fps)} layout="none">
        <OffthreadVideo src={staticFile(a.src)} muted playbackRate={a.lento ?? 1} startFrom={Math.round((a.inicio ?? 0) * fps)}
          style={{ width: W, height: H, transform: `scale(${1.04 + 0.05 * p})` }} />
      </Sequence>
    );
  } else if (/(foto3|fotogrupo)\.jpg$/.test(a.src)) {
    // las fotos de grupo llenan la pantalla y la recorren de lado a lado, para que salgan todos (sentido 1: de izquierda a derecha)
    const ancho = (H / (a.src.endsWith("foto3.jpg") ? 1501 : 1500)) * 2000;
    const x = interpolate(Easing.inOut(Easing.sin)(p), [0, 1], a.sentido > 0 ? [0, W - ancho] : [W - ancho, 0]);
    dentro = <Img src={staticFile(a.src)} style={{ position: "absolute", height: H, width: ancho, left: 0, transform: `translateX(${x}px)` }} />;
  } else {
    // vertical: llena la pantalla y se acerca despacio; apaisada: llena el alto y recorre de lado
    const apaisada = /foto[46]\.jpg$/.test(a.src);
    // el hombre que habla (foto5): llena el alto, centrado en él, y se acerca despacio
    const enfoque = a.src.endsWith("foto5.jpg");
    const anchoF = (H / 1501) * 2000, cx = 0.67 * anchoF, cy = 0.42 * H;
    dentro = enfoque ? (
      <Img src={staticFile(a.src)} style={{ position: "absolute", height: H, width: anchoF, left: W / 2 - cx, transformOrigin: `${cx}px ${cy}px`, transform: `scale(${1.02 + 0.3 * Easing.inOut(Easing.sin)(p)})` }} />
    ) : apaisada ? (
      <Img src={staticFile(a.src)} style={{ position: "absolute", height: H, left: "50%", transform: `translateX(calc(-50% + ${a.sentido * (220 - 440 * p)}px)) scale(1.04)` }} />
    ) : (
      <Img src={staticFile(a.src)} style={{ position: "absolute", width: W, height: H, objectFit: "cover", objectPosition: "50% 35%", transform: `scale(${a.sentido > 0 ? 1.04 + 0.07 * p : 1.11 - 0.07 * p})` }} />
    );
  }
  return <AbsoluteFill style={{ overflow: "hidden", opacity: Math.min(fi, fo) }}>{dentro}</AbsoluteFill>;
};

const Apoyos: React.FC = () => {
  const { f, fps } = useVoz();
  const t = f / fps;
  return (
    <>
      {APOYOS.filter((a) => t >= a.desde && t < a.hasta).map((a) => (
        <PlanoApoyo key={a.desde} a={a} />
      ))}
    </>
  );
};

/** degradado abajo para que lean el subtítulo y los textos */
const Degradado: React.FC = () => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(9,21,67,0) 0%, rgba(9,21,67,0) 52%, rgba(9,21,67,0.45) 72%, rgba(9,21,67,0.6) 100%)" }} />
);

/** las dos franjas diagonales de la marca (naranja gruesa + fina), como en el manual */
const Franjas: React.FC<{ x: number; color?: string; fina?: string; alto?: number; grosor?: number; arriba?: number }> = ({ x, color = C.naranja, fina = C.naranja, alto = 2600, grosor = 34, arriba = -340 }) => (
  <>
    <div style={{ position: "absolute", left: x, top: arriba, width: grosor, height: alto, background: color, transform: "rotate(25deg)", transformOrigin: "50% 50%" }} />
    <div style={{ position: "absolute", left: x + grosor + 26, top: arriba, width: grosor * 0.45, height: alto, background: fina, transform: "rotate(25deg)", transformOrigin: "50% 50%" }} />
  </>
);

/** cortinilla entre momentos y entre personas: una banda noche con las franjas de la marca barre la pantalla en
 *  diagonal y la tapa entera justo en el corte, así el cambio de toma no se ve */
const Cortinilla: React.FC<{ en: number }> = ({ en }) => {
  const { f, fps } = useVoz();
  const D = 14;
  const p = interpolate(f, [en * fps - D, en * fps + D], [0, 1], clamp);
  if (p <= 0 || p >= 1) return null;
  const BANDA = 2700, ALCANCE = 900 + BANDA / 2 + 420;
  const u = interpolate(Easing.inOut(Easing.cubic)(p), [0, 1], [-ALCANCE, ALCANCE]);
  const tira = (x: number, ancho: number, color: string) => (
    <div style={{ position: "absolute", left: u + x, top: -2600, width: ancho, height: 5200, background: color }} />
  );
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div style={{ position: "absolute", left: W / 2, top: H / 2, width: 0, height: 0, transform: "rotate(25deg)" }}>
        {tira(-BANDA / 2 - 150, 46, C.naranja)}
        {tira(-BANDA / 2 - 80, 80, C.morado)}
        {tira(-BANDA / 2, BANDA, C.noche)}
        {tira(BANDA / 2, 110, C.morado)}
        {tira(BANDA / 2 + 150, 130, C.naranja)}
        {tira(BANDA / 2 + 320, 34, C.azul)}
      </div>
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
    <div style={{ position: "absolute", left: 70, top: 1236, transform: `translateX(${x}px)`, fontFamily: UBUNTU }}>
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

/** el subtítulo: una sola línea de 3 palabras que entra entera (no palabra a palabra); la palabra clave, en naranja */
const Linea: React.FC = () => {
  const { f, fps, bloques, palabras } = useVoz();
  const b = bloques.find((x) => f >= x.desde && f < x.hasta);
  if (!b || f / fps >= FIN_VOZ - 0.1 || PRESENTA.some(([a, z]) => f / fps >= a && f / fps < z)) return null;
  const ws = b.palabras.map((i) => palabras[i]);
  const letras = ws.reduce((n, w) => n + w.texto.length, 0) + ws.length - 1 + (ws.some((w) => w.clave) ? 1.2 : 0);
  // las palabras clave seguidas («Inteligencia Artificial») van en un solo recuadro; el signo final queda fuera
  const grupos: { texto: string; clave: boolean }[] = [];
  ws.forEach((w, k) => {
    const prev = grupos[grupos.length - 1];
    if (w.clave && prev?.clave && !/[.,;:?!]$/.test(prev.texto)) prev.texto += " " + w.texto;
    else grupos.push({ texto: w.texto, clave: !!w.clave });
  });
  for (let k = grupos.length - 1; k >= 0; k--) {
    const m = grupos[k].clave ? grupos[k].texto.match(/^(.*?)([.,;:?!]+)$/) : null;
    if (m) { grupos[k].texto = m[1]; grupos.splice(k + 1, 0, { texto: m[2], clave: false }); }
  }
  const tam = Math.min(56, Math.floor(900 / (letras * 0.6)));  // todos del mismo tamaño; solo baja si la línea no cabe  // que no llegue a los bordes
  const e = interpolate(f, [b.desde, b.desde + 4], [0, 1], { ...clamp, easing: suave });
  const sale = interpolate(f, [b.hasta - 3, b.hasta], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1290, display: "flex", justifyContent: "center", fontFamily: UBUNTU, fontWeight: 700, fontSize: tam, lineHeight: `${tam * 1.3}px`, whiteSpace: "nowrap", opacity: e * sale, transform: `translateY(${(1 - e) * 14}px)` }}>
      {grupos.map((g, k) => (
        <span key={k} style={{ marginLeft: k && !/^[.,;:?!]+$/.test(g.texto) ? tam * 0.26 : k ? tam * 0.04 : 0, ...(g.clave
          ? { background: C.naranja, color: "#fff", padding: `0 ${tam * 0.2}px`, borderRadius: 6, boxShadow: "0 6px 18px rgba(0,0,0,0.3)" }
          : { color: "#fff", WebkitTextStroke: `7px ${C.noche}`, paintOrder: "stroke fill", textShadow: "0 4px 14px rgba(0,0,0,0.5)" }) }}>
          {g.texto}
        </span>
      ))}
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
        {/* naranja: en la esquina de abajo a la derecha, lejos del logo */}
        <Franjas x={930} grosor={40} alto={1100} arriba={1230} />
      </div>
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - fr) * -1600}px)` }}>
        {/* morada: en la esquina de arriba a la izquierda */}
        <Franjas x={110} grosor={22} color={C.morado} fina={C.morado} alto={1100} arriba={-420} />
      </div>
      {/* el logo con el eslogan de la marca debajo, alineado a la derecha como en la marca */}
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", opacity: logo, transform: `scale(${0.85 + 0.15 * logo}) translateY(${(1 - logo) * 30}px)` }}>
          <Img src={staticFile("ascend_blanco.png")} style={{ width: 500 }} />
          <div style={{ fontFamily: UBUNTU, fontWeight: 500, fontSize: 40, color: "#fff", marginTop: 14, marginRight: 4, letterSpacing: 0.5,
            opacity: interpolate(f, [a + 18, a + 30], [0, 1], clamp), transform: `translateY(${interpolate(f, [a + 18, a + 30], [10, 0], { ...clamp, easing: suave })}px)` }}>
            Dream it, we BIM it
          </div>
        </div>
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
  const m3 = CORTES.some((c) => c.momento === 3) ? inicioMomento(3) * fps : 0;
  return (
    <AbsoluteFill style={{ background: C.noche }}>
      <Plano />
      <Apoyos />
      <Degradado />
      <Rotulo desde={0.15} hasta={PRESENTA[0][1] - 0.45} nombre="Sebastián Morales" cargo={["BIM Manager", "Instituto de Desarrollo Urbano (IDU)"]} />
      {PRESENTA[1] && <Rotulo desde={PRESENTA[1][0] + 0.1} hasta={PRESENTA[1][1] - 0.45} nombre="Astrid González" cargo={["Área de Capacitación", "IDU"]} />}
      <Apoyo en={cue("transformacion", 1)} arriba="Transformación digital" abajo="en infraestructura" />
      <Apoyo en={cue("cde")} dura={5.5} arriba="Gestión centralizada en CDE" abajo="Entorno Común de Datos" color={C.azul} />
      <Apoyo en={cue("inteligencia", 1, m3)} dura={5.5} arriba="BIM + Inteligencia Artificial" abajo="aplicada a procesos" />
      <Linea />
      {CAMBIOS.map((t) => (
        <Cortinilla key={t} en={t} />
      ))}
      <Cierre />
    </AbsoluteFill>
  );
}
