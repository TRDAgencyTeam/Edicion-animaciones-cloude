// Gancho A · «Los 50 fajos»: 500 millones de pesos de verdad, en 3D, enormes y con luz cálida sobre negro.
import React from "react";
import { AbsoluteFill, Easing, interpolate, spring } from "remotion";
import { useVoz } from "@motor";

const ORO = "#F2C14E";
const W = 250, D = 120, H = 64; // un fajo: largo, ancho, alto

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

  // 50 fajos: pirámide 5 × 4 abajo, 4 × 3, 3 × 2… (los que caben hasta 50)
  const fajos: { x: number; y: number; z: number; n: number }[] = [];
  let n = 0;
  for (let nivel = 0; nivel < 5; nivel++) {
    const cols = 5, filas = 2;
    for (let r = 0; r < filas && n < 50; r++)
      for (let c = 0; c < cols && n < 50; c++)
        fajos.push({ x: (c - (cols - 1) / 2) * (W + 6), y: (r - (filas - 1) / 2) * (D + 6), z: nivel * H, n: n++ });
  }

  // en el primer fotograma ya hay 32 fajos; el resto cae hasta llegar a 50 cuando dice «quinientos»
  const llegan = cue("quinientos");
  const visibles = Math.round(interpolate(f, [0, llegan], [32, 50], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const total = Math.round(interpolate(f, [0, llegan + 10], [320, 500], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }));
  const giro = interpolate(f, [0, 240], [-28, -20]);
  const zoom = interpolate(f, [0, 240], [0.92, 0.84], { easing: Easing.out(Easing.quad) });

  return (
    <AbsoluteFill style={{ background: "#07070a", overflow: "hidden" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 45% at 50% 52%, rgba(242,193,78,0.22) 0%, rgba(0,0,0,0) 70%)" }} />
      <div style={{ position: "absolute", left: 700, top: 900, perspective: 2400, transform: `scale(${zoom})` }}>
        <div style={{ transformStyle: "preserve-3d", transform: `rotateX(54deg) rotateZ(${giro}deg)` }}>
          {fajos.map((b) => {
            if (b.n >= visibles) return null;
            const inicio = b.n < 32 ? -999 : (b.n - 32) * (llegan / 18);
            const s = spring({ frame: f - inicio, fps, config: { damping: 14, stiffness: 120 } });
            return <Fajo key={b.n} x={b.x - W / 2} y={b.y - D / 2} z={b.z} cae={(1 - s) * 500} />;
          })}
        </div>
      </div>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 110% 80% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.7) 100%)" }} />
      {/* la cifra */}
      <div style={{ position: "absolute", top: 330, width: "100%", textAlign: "center", fontFamily: "Figtree" }}>
        <div style={{ fontSize: 40, fontWeight: 700, letterSpacing: 6, color: "rgba(255,255,255,0.6)" }}>UNA HERENCIA DE</div>
        <div style={{ fontSize: 148, fontWeight: 800, color: ORO, letterSpacing: -3, lineHeight: 1.05, textShadow: "0 0 40px rgba(242,193,78,0.35)" }}>
          ${total}.000.000
        </div>
      </div>
    </AbsoluteFill>
  );
}
