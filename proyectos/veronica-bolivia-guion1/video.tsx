// VeronicaV_BoliviaIAAnimado_Guion 1 — por ahora solo el gancho (E1), para aprobar el estilo.
// Estilo: noche cálida y premium (fondo azul noche casi negro, luz ámbar/oro en lo que importa), personajes en
// ilustración plana elegante, y los renders reales de Domus dentro de pantallas y ventanas.
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile } from "remotion";
import { useVoz } from "@motor";

const ORO = "#E9B86A";
const NOCHE = "#0A0F1C";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Una foto de vacaciones en Miami, ilustrada (atardecer, mar, palmeras, skyline) */
const FotoMiami: React.FC<{ w: number; h: number; tono?: number }> = ({ w, h, tono = 0 }) => (
  <svg width={w} height={h} viewBox="0 0 600 600" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id={`cielo${tono}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={tono ? "#3B5BA9" : "#F38A5B"} />
        <stop offset="0.55" stopColor={tono ? "#8FB8E8" : "#FFC98B"} />
        <stop offset="1" stopColor={tono ? "#CFE6F7" : "#FFE2B8"} />
      </linearGradient>
      <linearGradient id={`mar${tono}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={tono ? "#2E8FB8" : "#3D7FA6"} />
        <stop offset="1" stopColor={tono ? "#56C1D9" : "#1E4F73"} />
      </linearGradient>
    </defs>
    <rect width="600" height="600" fill={`url(#cielo${tono})`} />
    <circle cx={tono ? 470 : 300} cy={tono ? 110 : 330} r={tono ? 45 : 70} fill={tono ? "#FFF6D8" : "#FFE7A8"} opacity="0.95" />
    {/* skyline */}
    {[40, 95, 140, 200, 250, 330, 380, 430, 500, 545].map((x, i) => (
      <rect key={i} x={x} y={330 - [90, 140, 70, 170, 110, 60, 150, 95, 130, 80][i]} width={[48, 38, 52, 40, 56, 42, 46, 60, 36, 50][i]} height={[90, 140, 70, 170, 110, 60, 150, 95, 130, 80][i] + 10} fill={tono ? "#9FB3C8" : "#5B4A6B"} opacity="0.85" />
    ))}
    <rect y="335" width="600" height="265" fill={`url(#mar${tono})`} />
    <path d="M0 470 Q150 440 300 465 T600 455 L600 600 L0 600Z" fill="#F2DDB5" />
    {/* palmeras */}
    {[{ x: 70, s: 1 }, { x: 520, s: 0.85 }].map(({ x, s }, i) => (
      <g key={i} transform={`translate(${x} 600) scale(${s})`} fill="#1E2A2A">
        <path d="M-6 0 Q10 -160 30 -300 L38 -298 Q20 -160 8 0Z" />
        {[-150, -110, -60, -20, 20, 60].map((a, k) => (
          <path key={k} d="M34 -300 q60 -20 120 25 q-60 -5 -120 -15Z" transform={`rotate(${a} 34 -300)`} />
        ))}
      </g>
    ))}
  </svg>
);

/** las fotos de sus vacaciones: recortes de los renders de Domus y de Brickell */
const FOTOS: [string, string][] = [
  ["domus/torre.jpg", "92% 38%"], ["domus/habitacion.jpg", "70% 50%"], ["domus/piscina.jpg", "45% 60%"],
  ["domus/torre.jpg", "8% 30%"], ["domus/sala.jpg", "85% 45%"], ["domus/sala.jpg", "30% 40%"], ["domus/piscina.jpg", "90% 30%"], ["domus/habitacion.jpg", "20% 60%"],
];

/** El teléfono del empresario: galería de fotos de Miami y la videollamada a Verónica entrando */
const Telefono: React.FC<{ f: number; fps: number }> = ({ f, fps }) => {
  const W = 780, H = 1060;
  const desliza = interpolate(f, [6, 80], [0, -420], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const llamada = spring({ frame: f - 60, fps, config: { damping: 14 } });
  const pulso = 1 + 0.06 * Math.sin(f / 6);
  const tiltY = interpolate(f, [0, 180], [-9, -4], clamp), tiltX = interpolate(f, [0, 180], [6, 3], clamp);
  return (
    <div style={{ position: "absolute", left: (1080 - W) / 2, top: 500, transform: `perspective(2200px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`, width: W, height: H, borderRadius: 90, background: "#05070D", padding: 22, boxShadow: `0 60px 140px rgba(0,0,0,.7), 0 0 0 3px #2A3142, 0 0 120px rgba(233,184,106,.18)` }}>
      <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 70, overflow: "hidden", background: "#0E1322" }}>
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 150, padding: "56px 40px 0", color: "#fff", fontFamily: "Figtree", zIndex: 2, background: "linear-gradient(#0E1322 70%, transparent)" }}>
          <div style={{ fontSize: 26, opacity: 0.6, letterSpacing: 1 }}>RECUERDOS</div>
          <div style={{ fontSize: 48, fontWeight: 800 }}>Vacaciones en Miami</div>
        </div>
        <div style={{ position: "absolute", top: 160, left: 20, right: 20, transform: `translateY(${desliza}px)`, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          {FOTOS.map(([src, pos], i) => (
            <div key={i} style={{ gridColumn: i % 3 === 0 ? "span 2" : undefined, height: i % 3 === 0 ? 380 : 300, borderRadius: 22, overflow: "hidden" }}>
              <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos }} />
            </div>
          ))}
        </div>
        {/* videollamada entrante */}
        <div style={{ position: "absolute", left: 20, right: 20, top: 24, zIndex: 5, height: 160, borderRadius: 40, background: "rgba(20,24,36,.92)", backdropFilter: "blur(20px)", border: "1.5px solid rgba(255,255,255,.12)", display: "flex", alignItems: "center", padding: "0 30px", gap: 24, transform: `translateY(${(1 - llamada) * -220}px)`, opacity: llamada, fontFamily: "Figtree", color: "#fff" }}>
          <div style={{ width: 110, height: 110, borderRadius: 55, overflow: "hidden", background: ORO, flexShrink: 0 }}>
            <Veronica size={110} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 40, fontWeight: 800 }}>Verónica</div>
            <div style={{ fontSize: 28, opacity: 0.65, whiteSpace: "nowrap" }}>Videollamada entrante…</div>
          </div>
          <div style={{ width: 104, height: 104, borderRadius: 52, background: "#2FD06A", display: "grid", placeItems: "center", transform: `scale(${pulso})`, boxShadow: "0 0 40px rgba(47,208,106,.6)" }}>
            <svg width="54" height="54" viewBox="0 0 24 24" fill="#fff"><path d="M17 10.5V7a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-3.5l4 4v-11l-4 4z" /></svg>
          </div>
        </div>
      </div>
    </div>
  );
};

/** Verónica en ilustración plana: retrato (para avatar y videollamada) */
export const Veronica: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 200 200">
    <rect width="200" height="200" fill="#F4D7A8" />
    <path d="M40 200 Q100 130 160 200Z" fill="#1F2B45" />
    <path d="M78 150 L100 185 L122 150Z" fill="#fff" />
    <rect x="88" y="120" width="24" height="32" rx="10" fill="#C98E6B" />
    <path d="M52 112 Q48 40 100 36 Q152 40 148 112 Q150 160 130 170 L128 90 L72 90 L70 170 Q50 160 52 112Z" fill="#3A2418" />
    <ellipse cx="100" cy="98" rx="34" ry="42" fill="#D9A07B" />
    <path d="M66 86 Q80 50 134 74 Q124 56 100 54 Q70 56 66 86Z" fill="#3A2418" />
    <circle cx="87" cy="98" r="3.6" fill="#2A1A12" />
    <circle cx="113" cy="98" r="3.6" fill="#2A1A12" />
    <path d="M90 118 Q100 126 110 118" stroke="#9A4A3A" strokeWidth="4" fill="none" strokeLinecap="round" />
  </svg>
);

/** La mano del empresario sujetando el teléfono (abajo a la derecha, entra desde fuera) */
const Mano: React.FC<{ f: number; fps: number }> = ({ f, fps }) => {
  const s = spring({ frame: f, fps, config: { damping: 18 } });
  return (
    <svg style={{ position: "absolute", left: 640, top: 1130 + (1 - s) * 200 }} width="520" height="700" viewBox="0 0 520 700">
      <path d="M210 700 L190 420 Q180 330 240 300 L360 260 Q420 250 430 320 L470 700Z" fill="#E8EEF6" />
      <path d="M190 430 Q150 330 180 250 Q200 200 240 220 Q260 260 240 330 Z" fill="#C98E6B" />
      <path d="M150 230 Q110 190 140 160 Q170 150 220 210 L260 260 Q230 290 190 270Z" fill="#B97E5C" />
      <path d="M182 254 Q160 232 170 214" stroke="#9C6646" strokeWidth="5" fill="none" strokeLinecap="round" />
    </svg>
  );
};

export default function Video() {
  const { f, fps } = useVoz();
  const titulo = 1;
  const asienta = interpolate(f, [0, 40], [1.06, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const cam = interpolate(f, [0, 180], [1.04, 1], clamp);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(120% 70% at 50% 45%, #1B2236 0%, ${NOCHE} 70%)` }}>
      <Img src={staticFile("domus/sala.jpg")} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", filter: "blur(16px) brightness(.24) saturate(.9) sepia(.25)", transform: "scale(1.15)" }} />
      {/* luz cálida de lámpara del salón */}
      <div style={{ position: "absolute", left: -260, top: 120, width: 900, height: 900, borderRadius: "50%", background: "radial-gradient(circle, rgba(233,184,106,.28), transparent 65%)" }} />
      <AbsoluteFill style={{ transform: `scale(${cam})` }}>
        <Telefono f={f} fps={fps} />
              </AbsoluteFill>
      {/* titular del gancho: la promesa, dentro de los bordes seguros */}
      <div style={{ position: "absolute", top: 290, left: 50, right: 50, textAlign: "center", fontFamily: "Figtree", fontWeight: 900, fontSize: 54, lineHeight: 1.06, textShadow: "0 6px 30px rgba(0,0,0,.6)", color: "#fff", opacity: titulo, transform: `scale(${asienta})` }}>
        Tu departamento en Miami:
        <br /><span style={{ color: ORO }}>vacaciones</span> con tu familia
        <br />y <span style={{ color: ORO }}>renta</span> el resto del año
      </div>
    </AbsoluteFill>
  );
}
