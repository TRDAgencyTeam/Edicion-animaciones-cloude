// El cierre: el azul de la marca se abre desde el centro, el 6 rueda a 7 y, cuando cae (con el acorde final de la
// música), saltan el confeti y los destellos. g = fotogramas desde que empieza el cierre, a 24 fps.
import React from "react";
import { AbsoluteFill, Easing, interpolate, random } from "remotion";

export const CAE = 23; // aquí cae el 7: 16,2 s del vídeo
const ORO = "linear-gradient(180deg, #FFF6D0 8%, #FFD868 38%, #F2A922 62%, #FFE9A0 92%)";
const lim = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const sale = { ...lim, easing: Easing.out(Easing.cubic) };
const rebota = { ...lim, easing: Easing.out(Easing.back(2.2)) };

const Luces: React.FC<{ g: number }> = ({ g }) => (
  <>
    {Array.from({ length: 34 }, (_, i) => {
      const r = (k: string) => random(`luz-${k}-${i}`);
      const d = 24 + r("d") * 120;
      const y = ((r("y") * 2100 - g * (1.5 + r("v") * 4)) % 2100 + 2100) % 2100 - 100;
      const brillo = 0.16 + 0.3 * (0.5 + 0.5 * Math.sin(g * 0.25 + r("f") * 7));
      const c = r("c") < 0.6 ? "255,205,95" : "130,205,255";
      return <div key={i} style={{ position: "absolute", left: r("x") * 1180 - 60, top: y, width: d, height: d, borderRadius: 999, background: `radial-gradient(circle, rgba(${c},${brillo}) 0%, rgba(${c},${brillo * 0.75}) 62%, transparent 72%)` }} />;
    })}
  </>
);

const Confeti: React.FC<{ t: number }> = ({ t }) => {
  if (t < 0) return null;
  const colores = ["#FFD868", "#FFFFFF", "#57C4FF", "#F2A922", "#E5304A"];
  return (
    <>
      {Array.from({ length: 110 }, (_, i) => {
        const r = (k: string) => random(`conf-${k}-${i}`);
        const ang = r("a") * Math.PI * 2, v = 380 + r("v") * 900;
        const freno = 1 - Math.exp(-t * 0.16); // sale disparado, lo frena el aire y luego cae
        const x = 540 + Math.cos(ang) * v * freno + Math.sin(t * 0.3 + r("o") * 6) * 14;
        const y = 830 + Math.sin(ang) * v * 1.15 * freno - 60 * freno + 0.55 * t * t * (0.5 + r("p"));
        const w = 12 + r("w") * 16;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: w, height: w * (0.45 + r("h") * 0.5), background: colores[Math.floor(r("c") * colores.length)], borderRadius: r("b") < 0.3 ? 99 : 3, transform: `rotate(${r("g") * 360 + t * (r("s") - 0.5) * 50}deg) scaleY(${Math.cos(t * (0.3 + r("q") * 0.4))})` }} />;
      })}
    </>
  );
};

const Destello: React.FC<{ t: number; x: number; y: number; radio: number; color: string }> = ({ t, x, y, radio, color }) => {
  if (t < 0 || t > 22) return null;
  const abre = interpolate(t, [0, 14], [0, 1], sale), va = interpolate(t, [8, 22], [1, 0], lim);
  return (
    <svg style={{ position: "absolute", left: x - radio, top: y - radio, overflow: "visible", opacity: va }} width={radio * 2} height={radio * 2}>
      {Array.from({ length: 18 }, (_, i) => {
        const a = (i / 18) * Math.PI * 2, R = radio * (i % 2 ? 0.72 : 1);
        const p = (k: number) => [radio + Math.cos(a) * R * k, radio + Math.sin(a) * R * k + t * t * 0.12];
        const [x1, y1] = p(abre * 0.72), [x2, y2] = p(abre);
        return <g key={i}><line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={5} strokeLinecap="round" /><circle cx={x2} cy={y2} r={6} fill="#fff" /></g>;
      })}
    </svg>
  );
};

const digito: React.CSSProperties = { height: 430, lineHeight: "430px", backgroundImage: ORO, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" };

export const Cierre: React.FC<{ g: number }> = ({ g }) => {
  const t = g - CAE;
  const radio = interpolate(g, [0, 11], [0, 1320], { ...lim, easing: Easing.inOut(Easing.cubic) });
  const rueda = interpolate(g, [CAE - 9, CAE, CAE + 4, CAE + 8], [0, 1.06, 0.985, 1], { ...lim, easing: Easing.inOut(Easing.quad) });
  const golpe = t < 0 ? 1 : 1 + 0.13 * Math.exp(-t * 0.22) * Math.cos(t * 0.55);
  const num = interpolate(g, [6, 14], [0.55, 1], rebota), numO = interpolate(g, [6, 10], [0, 1], lim);
  const barrido = interpolate(t, [6, 24], [-30, 130], lim);
  const onda = interpolate(t, [0, 16], [0, 1], sale);
  return (
    <>
      <AbsoluteFill style={{ clipPath: `circle(${radio}px at 50% 43%)`, background: "radial-gradient(75% 55% at 50% 43%, #2C62FF 0%, #0B2BD8 42%, #07146E 78%, #040A3C 100%)" }}>
        <div style={{ position: "absolute", left: 540 - 1500, top: 826 - 1500, width: 3000, height: 3000, transform: `rotate(${g * 0.5}deg)`, opacity: 0.5 + (t >= 0 ? 0.5 * Math.exp(-t * 0.1) : 0), background: "repeating-conic-gradient(rgba(150,205,255,0.20) 0deg 7deg, transparent 11deg 21deg, rgba(150,205,255,0.20) 24deg)", maskImage: "radial-gradient(circle, #000 5%, transparent 62%)", WebkitMaskImage: "radial-gradient(circle, #000 5%, transparent 62%)" }} />
        <Luces g={g} />
        <Destello t={t - 1} x={215} y={470} radio={210} color="#FFD868" />
        <Destello t={t - 5} x={880} y={420} radio={240} color="#7FD4FF" />
        <Destello t={t - 10} x={540} y={1330} radio={220} color="#FFD868" />
        {t >= 0 && <div style={{ position: "absolute", left: 540 - 900 * onda, top: 830 - 900 * onda, width: 1800 * onda, height: 1800 * onda, borderRadius: 9999, border: `${22 * (1 - onda) + 1}px solid rgba(255,226,140,${0.9 * (1 - onda)})`, boxSizing: "border-box" }} />}
        {t < 5 && <Confeti t={t} />}
        <AbsoluteFill style={{ fontFamily: "Figtree", textAlign: "center", color: "#fff", fontWeight: 800 }}>
          <div style={{ position: "absolute", top: 500, width: "100%", fontSize: 82, lineHeight: "100px", textShadow: "0 6px 26px rgba(3,8,60,0.6)" }}>
            {["Here’s", "to", "a", "wonderful"].map((w, i) => {
              const p = interpolate(g, [5 + i * 2, 12 + i * 2], [0, 1], rebota);
              return <span key={w} style={{ display: "inline-block", margin: "0 10px", opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 60}px)` }}>{w}</span>;
            })}
          </div>
          <div style={{ position: "absolute", top: 612, width: "100%", display: "flex", justifyContent: "center", fontSize: 420, letterSpacing: -10, opacity: numO, transform: `scale(${num * golpe})`, filter: "drop-shadow(0 16px 30px rgba(2,6,50,0.55))" }}>
            <div style={digito}>202</div>
            <div style={{ height: 430, overflow: "hidden", padding: "0 14px 0 0" }}>
              <div style={{ transform: `translateY(${-430 * rueda}px)` }}>
                {["6", "7", "7"].map((n, i) => <div key={i} style={digito}>{n}</div>)}
              </div>
            </div>
            {/* el brillo que recorre las cifras */}
            <div style={{ position: "absolute", height: 430, lineHeight: "430px", backgroundImage: `linear-gradient(105deg, transparent ${barrido - 12}%, rgba(255,255,255,0.95) ${barrido}%, transparent ${barrido + 12}%)`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", paddingRight: 14, opacity: t > 5 ? 1 : 0 }}>2027</div>
          </div>
          <div style={{ position: "absolute", top: 1078, width: "100%", display: "flex", justifyContent: "center", gap: 16, fontSize: 38, fontWeight: 700 }}>
            {["Orlando", "Kissimmee", "Melbourne"].map((c, i) => {
              const p = interpolate(t, [4 + i * 3, 11 + i * 3], [0, 1], rebota);
              return <span key={c} style={{ padding: "14px 26px", borderRadius: 99, background: "#fff", color: "#0B2BD8", opacity: Math.min(1, p * 1.5), transform: `scale(${0.6 + 0.4 * p})`, boxShadow: "0 10px 26px rgba(2,6,50,0.4)" }}>{c}</span>;
            })}
          </div>
        </AbsoluteFill>
        {t >= 5 && <Confeti t={t} />}
      </AbsoluteFill>
      {g < 12 && <div style={{ position: "absolute", left: 540 - radio, top: 826 - radio, width: radio * 2, height: radio * 2, borderRadius: 9999, border: "14px solid #FFD868", boxSizing: "border-box", boxShadow: "0 0 60px #FFD868" }} />}
    </>
  );
};
