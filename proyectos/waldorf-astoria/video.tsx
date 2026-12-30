import React, { useState } from "react";
import { AbsoluteFill, OffthreadVideo, continueRender, delayRender, staticFile } from "remotion";
import { useVoz } from "@motor";
import { Gancho } from "./Gancho";
import { Torre3D } from "./Torre3D";
import { ORO, cae, paso, sale } from "./util";

const Nombre: React.FC = () => {
  const { t } = useVoz();
  if (t < 5.4 || t > 7.7) return null;
  const f = paso(t, 7.5, 7.7, cae);
  const l = (txt: string, i: number, color: string) => {
    const e = paso(t, 5.45 + i * 0.3, 5.85 + i * 0.3, sale);
    return <div style={{ overflow: "hidden", height: 142 }}><div style={{ transform: `translateY(${(1 - e) * 150}px)`, color }}>{txt}</div></div>;
  };
  return (
    <div style={{ position: "absolute", top: 292, left: 0, right: 0, textAlign: "center", fontFamily: "Bodoni", fontSize: 138, lineHeight: "142px", letterSpacing: 2, opacity: 1 - f, transform: `scale(${1 + f * 0.25})`, filter: "drop-shadow(0 6px 22px rgba(5,25,60,.5))" }}>
      {l("WALDORF", 0, "#fff")}
      {l("ASTORIA", 1, "#FFD36B")}
      <div style={{ height: 4, width: 420 * paso(t, 6.1, 6.6), background: ORO, margin: "10px auto" }} />
    </div>
  );
};

export default function Video() {
  const { t } = useVoz();
  const [espera] = useState(() => delayRender("letras del vídeo"));
  const [lista, setLista] = useState(false);
  React.useEffect(() => {
    Promise.all([["Anton", "anton.woff2"], ["Bodoni", "bodoni.woff2"]].map(async ([n, a]) => {
      const l = new FontFace(n, `url(${staticFile(a)})`); await l.load(); (document.fonts as unknown as Set<FontFace>).add(l);
    })).then(() => { setLista(true); continueRender(espera); });
  }, [espera]);
  // la cámara entra despacio en John: en la toma 1 hacia la torre, en la 2 hacia él
  const z = t < 5.22 ? 1 + 0.045 * (t / 5.22) : 1.04 + 0.05 * paso(t, 5.22, 7.7);
  const en3D = t >= 7.7 && t < 15;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {!en3D && (
        <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: t < 5.22 ? "60% 30%" : "50% 45%" }}>
          <OffthreadVideo src={staticFile("john.mp4")} muted />
          {lista && <Gancho />}
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 58%, rgba(0,0,0,.2) 70%, rgba(0,0,0,.25))" }} />
      {lista && <Nombre />}
      {lista && <Torre3D />}
    </AbsoluteFill>
  );
}
