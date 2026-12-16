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
const Fajo: React.FC<{ x: number; y: number; z: number; cae: number }> = ({ x, y, z, cae }) => (
  <div style={{ position: "absolute", transformStyle: "preserve-3d", transform: `translate3d(${x}px, ${y}px, ${z + cae}px)` }}>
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

export default function Video() {
  const { f, fps, cue } = useVoz();
  void 0;

  // 50 fajos: pirámide 5 × 4 abajo, 4 × 3, 3 × 2… (los que caben hasta 50)
  const fajos: { x: number; y: number; z: number; n: number }[] = [];
  let n = 0;
  for (let nivel = 0; nivel < 5; nivel++) {
    const cols = 5, filas = 2;
    for (let r = 0; r < filas && n < 50; r++)
      for (let c = 0; c < cols && n < 50; c++)
        fajos.push({ x: (c - (cols - 1) / 2) * (W + 6), y: (r - (filas - 1) / 2) * (D + 6), z: nivel * H, n: n++ });
  }

  // En el primer fotograma ya hay 32 fajos (320 millones). Caen en tandas, y la última, la grande, aterriza en
  // «quinientos»: el contador se clava en 500.000.000.
  const llegan = cue("quinientos");
  const tandas = [
    { desde: 32, hasta: 36, en: 4 },
    { desde: 36, hasta: 40, en: Math.round(0.95 * fps) },
    { desde: 40, hasta: 44, en: cue("casi") + 4 },
    { desde: 44, hasta: 50, en: llegan - 10 },
  ];
  const ATERRIZA = 9; // fotogramas que tarda un fajo en caer
  const inicioDe = (n: number) => {
    const t = tandas.find((x) => n >= x.desde && n < x.hasta);
    return t ? t.en + (n - t.desde) * 2 : -999;
  };
  // el contador sube con cada tanda que aterriza
  const enSuelo = fajos.filter((b) => f >= inicioDe(b.n) + ATERRIZA).length;
  const objetivo = enSuelo * 10;
  const antes = fajos.filter((b) => f - 8 >= inicioDe(b.n) + ATERRIZA).length * 10;
  // rueda rápida de la cifra mientras aterriza la tanda
  const total = objetivo === antes ? objetivo : Math.round(antes + (objetivo - antes) * ((f % 8) / 8));
  const clava = interpolate(f, [llegan, llegan + 6, llegan + 30], [1, 1.12, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const brillo = interpolate(f, [llegan, llegan + 8, llegan + 50], [0, 1, 0.25], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const giro = interpolate(f, [0, 380], [-30, -16]);
  const zoom = interpolate(f, [0, llegan, llegan + 90], [0.78, 0.86, 0.92], { extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const pesos = interpolate(f, [cue("pesos") - 4, cue("pesos") + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ background: "#07070a", overflow: "hidden" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 45% at 50% 52%, rgba(242,193,78,${0.2 + 0.2 * brillo}) 0%, rgba(0,0,0,0) 70%)" }} />
      <div style={{ position: "absolute", left: 560, top: 1000, perspective: 2400, transform: `scale(${zoom})` }}>
        <div style={{ transformStyle: "preserve-3d", transform: `rotateX(54deg) rotateZ(${giro}deg)` }}>
          {fajos.map((b) => {
            const inicio = inicioDe(b.n);
            if (f < inicio) return null;
            const s = interpolate(f - inicio, [0, ATERRIZA], [0, 1], { extrapolateRight: "clamp", easing: Easing.in(Easing.quad) });
            return <Fajo key={b.n} x={b.x - W / 2} y={b.y - D / 2} z={b.z} cae={(1 - s) * 420} />;
          })}
        </div>
      </div>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 110% 80% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.7) 100%)" }} />
      {/* la cifra */}
      <div style={{ position: "absolute", top: 330, width: "100%", textAlign: "center", fontFamily: "Figtree" }}>
        <div style={{ fontSize: 40, fontWeight: 700, letterSpacing: 6, color: "rgba(255,255,255,0.6)" }}>UNA HERENCIA DE</div>
        <div style={{ fontSize: 148, fontWeight: 800, color: ORO, letterSpacing: -3, lineHeight: 1.05, transform: `scale(${clava})`, textShadow: `0 0 ${40 + 60 * brillo}px rgba(242,193,78,${0.35 + 0.4 * brillo})` }}>
          ${total}.000.000
        </div>
        <div style={{ fontSize: 44, fontWeight: 700, letterSpacing: 5, color: "rgba(255,255,255,0.7)", opacity: pesos, transform: `translateY(${(1 - pesos) * 16}px)` }}>EN PESOS</div>
      </div>
    </AbsoluteFill>
  );
}
