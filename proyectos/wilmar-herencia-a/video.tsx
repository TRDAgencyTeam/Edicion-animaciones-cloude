// Gancho A · «Los 50 fajos»: 500 millones de pesos de verdad, en 3D, enormes y con luz cálida sobre negro.
import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { useVoz } from "@motor";

const ORO = "#F2C14E";
const W = 220, D = 110, H = 60; // un fajo: largo, ancho, alto

const Billete: React.FC<{ w: number; d: number }> = ({ w, d }) => (
  <div
    style={{
      width: w,
      height: d,
      background: "linear-gradient(135deg,#e9b77a 0%,#d79b5e 45%,#f1c891 100%)",
      borderRadius: 3,
      boxShadow: "inset 0 0 0 4px rgba(120,70,20,0.35)",
      position: "relative",
      overflow: "hidden",
    }}
  >
    <div style={{ position: "absolute", left: 12, top: 10, fontFamily: "Figtree", fontWeight: 800, fontSize: 26, color: "#6b3a12" }}>100.000</div>
    <div
      style={{
        position: "absolute",
        right: 18,
        top: 16,
        width: 62,
        height: 62,
        borderRadius: "50%",
        background: "radial-gradient(circle,#f8dcae 0%,#d9a061 70%)",
        boxShadow: "inset 0 0 0 3px rgba(120,70,20,0.3)",
      }}
    />
    <div style={{ position: "absolute", left: 12, bottom: 10, fontFamily: "Figtree", fontWeight: 700, fontSize: 13, letterSpacing: 2, color: "#7a4a1e" }}>CIEN MIL PESOS</div>
  </div>
);

// caja 3D: cara de arriba (billete), frente (cantos de papel con faja) y lado
const Fajo: React.FC<{ x: number; y: number; z: number; cae: number; giro?: number }> = ({ x, y, z, cae, giro = 0 }) => (
  <div style={{ position: "absolute", transformStyle: "preserve-3d", transform: `translate3d(${x}px, ${y}px, ${z + cae}px) rotateZ(${giro}deg)` }}>
    <div style={{ position: "absolute", transform: `translateZ(${H}px)` }}>
      <Billete w={W} d={D} />
    </div>
    {/* frente */}
    <div
      style={{
        position: "absolute",
        width: W,
        height: H,
        top: D,
        transformOrigin: "top",
        transform: `rotateX(-90deg) translateY(${-H}px)`,
        background: "repeating-linear-gradient(0deg,#f3e3c4 0 2px,#c9a979 2px 3px)",
      }}
    >
      <div style={{ position: "absolute", left: W / 2 - 22, width: 44, top: 0, bottom: 0, background: ORO, boxShadow: "0 0 0 1px #8a6418" }} />
    </div>
    {/* lado */}
    <div
      style={{
        position: "absolute",
        width: H,
        height: D,
        left: W,
        transformOrigin: "left",
        transform: `rotateY(90deg) translateX(${-H}px)`,
        background: "repeating-linear-gradient(90deg,#e8d4ae 0 2px,#b08e5e 2px 3px)",
        filter: "brightness(0.7)",
      }}
    />
  </div>
);

// ── cámara: tomas con su instante, encadenadas con aceleración y frenada suaves ─────────────────────────────────────
type Toma = { en: number; dura: number; zoom: number; giro: number; incl: number; x: number; y: number };
function camara(f: number, tomas: Toma[]) {
  let c = { ...tomas[0] };
  for (const k of tomas.slice(1)) {
    const p = interpolate(f, [k.en, k.en + k.dura], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.6, 0, 0.25, 1) });
    c = { ...c, zoom: c.zoom + (k.zoom - c.zoom) * p, giro: c.giro + (k.giro - c.giro) * p, incl: c.incl + (k.incl - c.incl) * p, x: c.x + (k.x - c.x) * p, y: c.y + (k.y - c.y) * p };
  }
  return c;
}
// un golpe: sube rápido y se asienta (para los aterrizajes y la cifra)
const golpe = (f: number, en: number, fuerza = 1) =>
  f < en ? 0 : fuerza * Math.exp(-(f - en) / 7) * Math.cos((f - en) / 2.2);
// pseudoaleatorio fijo, para que cada render salga igual
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export default function Video() {
  const { f, fps, cue } = useVoz();

  // 50 fajos: 5 × 2 por piso, 5 pisos
  const fajos: { x: number; y: number; z: number; n: number }[] = [];
  let n = 0;
  for (let nivel = 0; nivel < 5; nivel++)
    for (let r = 0; r < 2; r++)
      for (let c = 0; c < 5; c++) fajos.push({ x: (c - 2) * (W + 6), y: (r - 0.5) * (D + 6), z: nivel * H, n: n++ });

  const q = cue("quinientos");
  const ATERRIZA = 8;
  // las tandas aterrizan en palabras de la voz; la última, la grande, justo en «quinientos»
  const tandas = [
    { desde: 32, hasta: 36, cae: Math.round(0.45 * fps) - ATERRIZA },
    { desde: 36, hasta: 40, cae: cue("herencia") - ATERRIZA },
    { desde: 40, hasta: 44, cae: cue("casi") - ATERRIZA },
    { desde: 44, hasta: 50, cae: q - ATERRIZA - 6 },
  ];
  const inicioDe = (k: number) => {
    const t = tandas.find((x) => k >= x.desde && k < x.hasta);
    return t ? t.cae + (k - t.desde) * 1.2 : -999;
  };
  const aterrizajes = tandas.map((t) => t.cae + ATERRIZA);

  // la cifra rueda entre tanda y tanda
  let total = 320;
  aterrizajes.forEach((a, i) => {
    const de = 320 + i * 40, a40 = i === 3 ? 500 : de + 40;
    total = Math.round(interpolate(f, [a - 10, a + 4], [total === de ? de : total, a40], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  });

  // cámara: arranca pegada a la faja de un fajo y se abre de golpe; luego orbita, baja y empuja hasta «quinientos»
  const cam = camara(f, [
    { en: 0, dura: 1, zoom: 2.3, giro: -62, incl: 62, x: 90, y: 60 },
    { en: 2, dura: 30, zoom: 1.0, giro: -32, incl: 56, x: 0, y: 0 },
    { en: cue("casi") - 6, dura: 50, zoom: 1.06, giro: -22, incl: 60, x: 0, y: -20 },
    { en: cue("esto") - 4, dura: q - cue("esto"), zoom: 1.16, giro: -10, incl: 48, x: 0, y: 30 },
    { en: q + 2, dura: 40, zoom: 0.98, giro: -14, incl: 52, x: 0, y: 0 },
  ]);
  const orbita = Math.sin(f / 50) * 2;
  const sacude = aterrizajes.reduce((s, a, i) => s + golpe(f, a, i === 3 ? 1 : 0.35), 0);
  const tiembla = (rnd(Math.floor(f)) - 0.5) * 14 * Math.min(1, Math.abs(sacude));

  const clava = 1 + 0.18 * Math.max(0, golpe(f, q, 1));
  const brillo = interpolate(f, [q - 2, q + 6, q + 60], [0, 1, 0.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pesos = interpolate(f, [cue("pesos") - 4, cue("pesos") + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const entraCifra = interpolate(f, [0, 14], [0.6, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.back(2)) });

  return (
    <AbsoluteFill style={{ background: "#07070a", overflow: "hidden" }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 75% 45% at 50% 55%, rgba(242,193,78,${0.18 + 0.3 * brillo}) 0%, rgba(0,0,0,0) 70%)` }} />
      <div
        style={{
          position: "absolute",
          left: 540 + cam.x + tiembla,
          top: 1010 + cam.y + tiembla * 0.6,
          perspective: 2200,
          transform: `scale(${cam.zoom * (1 + 0.035 * sacude)})`,
        }}
      >
        <div style={{ transformStyle: "preserve-3d", transform: `rotateX(${cam.incl}deg) rotateZ(${cam.giro + orbita}deg)` }}>
          {fajos.map((b) => {
            const ini = inicioDe(b.n);
            if (f < ini) return null;
            const p = interpolate(f - ini, [0, ATERRIZA], [0, 1], { extrapolateRight: "clamp", easing: Easing.in(Easing.quad) });
            const rebote = Math.max(0, golpe(f, ini + ATERRIZA, 1)) * 10;
            return <Fajo key={b.n} x={b.x - W / 2} y={b.y - D / 2} z={b.z} cae={(1 - p) * 520 + rebote} giro={(1 - p) * (rnd(b.n) - 0.5) * 30} />;
          })}
        </div>
      </div>

      {/* chispas doradas que suben en «quinientos» */}
      {Array.from({ length: 46 }).map((_, i) => {
        const t = f - q - rnd(i + 7) * 10;
        if (t < 0 || t > 90) return null;
        const x = 540 + (rnd(i) - 0.5) * 760 + Math.sin(t / 9 + i) * 20;
        const y = 1000 - t * (5 + rnd(i + 3) * 9) + t * t * 0.02;
        const r = 4 + rnd(i + 5) * 7;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: r,
              height: r,
              borderRadius: "50%",
              background: "#FFE3A0",
              boxShadow: `0 0 ${r * 3}px ${ORO}`,
              opacity: interpolate(t, [0, 8, 90], [0, 1, 0]),
            }}
          />
        );
      })}

      {/* destello */}
      <AbsoluteFill style={{ background: "#FFE7B0", opacity: interpolate(f, [q, q + 3, q + 14], [0, 0.35, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 110% 80% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.75) 100%)" }} />

      {/* la cifra, dentro de la zona segura (de y 260 hacia abajo) */}
      <div style={{ position: "absolute", top: 300, width: "100%", textAlign: "center", fontFamily: "Figtree", transform: `scale(${entraCifra})` }}>
        <div style={{ fontSize: 40, fontWeight: 700, letterSpacing: 6, color: "rgba(255,255,255,0.65)" }}>UNA HERENCIA DE</div>
        <div
          style={{
            fontSize: 140,
            fontWeight: 800,
            color: ORO,
            letterSpacing: -3,
            lineHeight: 1.05,
            transform: `scale(${clava}) rotate(${golpe(f, q, 1) * 2}deg)`,
            textShadow: `0 0 ${40 + 80 * brillo}px rgba(242,193,78,${0.35 + 0.45 * brillo})`,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          ${total}.000.000
        </div>
        <div style={{ fontSize: 46, fontWeight: 800, letterSpacing: 6, color: "#fff", opacity: pesos, transform: `scale(${0.6 + 0.4 * pesos + 0.15 * Math.max(0, golpe(f, cue("pesos") + 4, 1))})` }}>EN PESOS</div>
      </div>
    </AbsoluteFill>
  );
}
