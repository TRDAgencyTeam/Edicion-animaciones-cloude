// Opción 2 del gancho: el estilo de los reels de referencia. Fondo casi negro, el objeto en 3D enorme con luz cálida.
// Una balanza: en un platillo la casa vendida, en el otro 8 bloques de meses de anuncios. Están en equilibrio: 1 CASA = 8 MESES.
// En «apaga… segundo mes» los meses de MAR a AGO salen volando y la balanza se vence hacia la casa.
import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, interpolate } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { useVoz } from "@motor";
import { C, POP, clamp, letrasListas, salir } from "./kit";
import { useCue } from "./gancho1";

const MESES = ["ENE", "FEB", "MAR", "ABR", "MAY", "JUN", "JUL", "AGO"];
const L = 1.04; // medio brazo de la balanza
const VIGA_Y = 1.15;
const CUELGA = 1.62; // del extremo del brazo al platillo
const LOSA = 0.135;
// tejado a dos aguas: triángulo extruido a lo ancho de la casa
const TEJADO = (() => {
  const sh = new THREE.Shape();
  sh.moveTo(-0.4, 0);
  sh.lineTo(0.4, 0);
  sh.lineTo(0, 0.42);
  sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: 0.94, bevelEnabled: false });
  g.translate(0, 0, -0.47);
  g.rotateY(Math.PI / 2);
  return g;
})();

function textura(dibuja: (g: CanvasRenderingContext2D, w: number, h: number) => void, w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  dibuja(c.getContext("2d")!, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function logo(g: CanvasRenderingContext2D, ig: boolean, x: number, y: number, s: number) {
  if (ig) {
    const gr = g.createLinearGradient(x, y + s, x + s, y);
    gr.addColorStop(0, "#FFC83D");
    gr.addColorStop(0.5, "#FF4D4D");
    gr.addColorStop(1, "#C837AB");
    g.fillStyle = gr;
    g.beginPath();
    g.roundRect(x, y, s, s, s * 0.26);
    g.fill();
    g.strokeStyle = "#fff";
    g.lineWidth = s * 0.075;
    g.beginPath();
    g.roundRect(x + s * 0.22, y + s * 0.22, s * 0.56, s * 0.56, s * 0.17);
    g.stroke();
    g.beginPath();
    g.arc(x + s / 2, y + s / 2, s * 0.135, 0, Math.PI * 2);
    g.stroke();
  } else {
    g.fillStyle = C.fb;
    g.beginPath();
    g.arc(x + s / 2, y + s / 2, s / 2, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#fff";
    g.font = `800 ${s * 0.82}px ${POP}`;
    g.textAlign = "center";
    g.textBaseline = "alphabetic";
    g.fillText("f", x + s * 0.56, y + s * 0.98);
  }
}

/** luz de estudio para que el metal brille */
function Entorno() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    return () => env.dispose();
  }, [gl, scene]);
  return null;
}

function Losa({ i, y, vuelo, tex }: { i: number; y: number; vuelo: number; tex: THREE.Texture }) {
  const mats = useMemo(() => {
    const lado = new THREE.MeshStandardMaterial({ color: "#E9E4DA", roughness: 0.55 });
    const arriba = new THREE.MeshStandardMaterial({ color: "#F6F2EA", roughness: 0.5 });
    const frente = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45 });
    return [lado, lado, arriba, lado, frente, lado];
  }, [tex]);
  // al apagarse sale volando hacia arriba y hacia fuera, girando
  const v = salir(vuelo);
  return (
    <mesh
      position={[v * (0.9 + (i % 3) * 0.35), y + v * (2.6 + i * 0.25), v * 1.2]}
      rotation={[v * 0.9, v * (i % 2 ? 1.4 : -1.2), v * (i % 2 ? -0.8 : 0.6)]}
      scale={1 - 0.35 * v}
      material={mats}
      castShadow
    >
      <boxGeometry args={[0.86, LOSA * 0.92, 0.62]} />
    </mesh>
  );
}

function Casa3D({ letrero }: { letrero: THREE.Texture }) {
  return (
    <group>
      {/* paredes */}
      <mesh position={[0, 0.3, 0]} castShadow>
        <boxGeometry args={[0.8, 0.6, 0.6]} />
        <meshStandardMaterial color={C.crema} roughness={0.7} />
      </mesh>
      {/* tejado: prisma triangular */}
      <mesh position={[0, 0.6, 0]} geometry={TEJADO} castShadow>
        <meshStandardMaterial color={C.teja} roughness={0.6} />
      </mesh>
      {/* puerta y ventanas */}
      <mesh position={[0, 0.17, 0.302]}>
        <boxGeometry args={[0.17, 0.32, 0.01]} />
        <meshStandardMaterial color={C.azul} roughness={0.5} />
      </mesh>
      {[-0.25, 0.25].map((x) => (
        <mesh key={x} position={[x, 0.38, 0.302]}>
          <boxGeometry args={[0.15, 0.15, 0.01]} />
          <meshStandardMaterial color="#FFD98A" emissive="#FFB940" emissiveIntensity={0.9} />
        </mesh>
      ))}
      {/* chimenea */}
      <mesh position={[0.22, 0.95, -0.05]}>
        <boxGeometry args={[0.1, 0.24, 0.1]} />
        <meshStandardMaterial color="#8E3B2A" />
      </mesh>
      {/* letrero VENDIDA */}
      <mesh position={[0.52, 0.26, 0.36]}>
        <cylinderGeometry args={[0.014, 0.014, 0.52]} />
        <meshStandardMaterial color="#6B4A2E" />
      </mesh>
      <mesh position={[0.52, 0.5, 0.375]}>
        <boxGeometry args={[0.42, 0.15, 0.015]} />
        <meshStandardMaterial attach="material-4" map={letrero} />
        <meshStandardMaterial attach="material-0" color="#fff" />
      </mesh>
    </group>
  );
}

function Platillo({ x, y, children }: { x: number; y: number; children?: React.ReactNode }) {
  const oro = <meshStandardMaterial color="#E7B65A" metalness={1} roughness={0.28} />;
  const top = y + CUELGA;
  return (
    <group position={[x, 0, 0]}>
      {/* tres hilos del gancho al borde del platillo */}
      {[0, 1, 2].map((k) => {
        const a = (k / 3) * Math.PI * 2 + 0.5;
        const bx = Math.cos(a) * 0.5, bz = Math.sin(a) * 0.5;
        const mid = new THREE.Vector3(bx / 2, (top + y) / 2, bz / 2);
        const dir = new THREE.Vector3(bx, y - top, bz);
        const len = dir.length();
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
        return (
          <mesh key={k} position={mid} quaternion={q}>
            <cylinderGeometry args={[0.008, 0.008, len]} />
            {oro}
          </mesh>
        );
      })}
      <mesh position={[0, y - 0.03, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.56, 0.5, 0.06, 64]} />
        {oro}
      </mesh>
      <group position={[0, y, 0]}>{children}</group>
    </group>
  );
}

export function Gancho2() {
  const { f, fps } = useVoz();
  const cue = useCue();
  const [listo, setListo] = useState(false);
  const [espera] = useState(() => delayRender("texturas"));
  useEffect(() => {
    letrasListas.then(() => {
      setListo(true);
      continueRender(espera);
    });
  }, [espera]);

  const fSegundo = cue("segundo", 1, 9.4);
  const vuelo = (i: number) => (i < 2 ? 0 : clamp((f - fSegundo - (i - 2) * 3) / 14));
  const quedan = MESES.reduce((n, _, i) => n + (1 - salir(vuelo(i))), 0);
  // equilibrio con 8; sin ellos, la casa pesa más y su lado baja (con un pequeño rebote)
  const objetivo = ((8 - quedan) / 6) * 0.16;
  const vaiven = Math.sin(f / 11) * 0.006;
  const th = objetivo + vaiven;
  const ladoY = (s: number) => VIGA_Y + s * L * Math.sin(th) - CUELGA; // s=-1 izquierda (casa)
  const cam = interpolate(f, [0, 11 * fps], [0, 1], { extrapolateRight: "clamp" });

  const texMeses = useMemo(
    () =>
      listo
        ? MESES.map((m, i) =>
            textura((g, w, h) => {
              g.fillStyle = "#FBF8F2";
              g.fillRect(0, 0, w, h);
              g.fillStyle = C.azul;
              g.fillRect(0, 0, 150, h);
              g.fillStyle = "#fff";
              g.font = `800 64px ${POP}`;
              g.textAlign = "center";
              g.textBaseline = "middle";
              g.fillText(m, 75, h / 2 + 4);
              logo(g, i % 2 === 1, 180, h / 2 - 34, 68);
              g.fillStyle = C.tinta;
              g.font = `800 70px ${POP}`;
              g.textAlign = "left";
              g.fillText("$1.000", 268, h / 2 + 5);
            }, 560, 120),
          )
        : [],
    [listo],
  );
  const texLetrero = useMemo(
    () =>
      listo
        ? textura((g, w, h) => {
            g.fillStyle = "#fff";
            g.fillRect(0, 0, w, h);
            g.fillStyle = C.verdeOsc;
            g.font = `900 74px ${POP}`;
            g.textAlign = "center";
            g.textBaseline = "middle";
            g.fillText("VENDIDA", w / 2, h / 2 + 4);
          }, 420, 150)
        : null,
    [listo],
  );

  return (
    <AbsoluteFill style={{ background: "#08090A" }}>
      {/* halo cálido detrás */}
      <AbsoluteFill style={{ background: "radial-gradient(60% 38% at 50% 52%, rgba(255,176,64,0.22), transparent 70%)" }} />
      {listo && (
        <ThreeCanvas width={1080} height={1920} camera={{ fov: 30, position: [0, 1.6 - cam * 0.1, 12.2 - cam * 0.4], near: 0.1, far: 60 }} gl={{ antialias: true }}>
          <Entorno />
          <ambientLight intensity={0.25} />
          <spotLight position={[2.5, 7, 6]} angle={0.5} penumbra={0.8} intensity={260} color="#FFD9A0" castShadow />
          <pointLight position={[-3, 2, -3]} intensity={30} color={C.turq} />
          <pointLight position={[0, 1, 6]} intensity={18} color="#FFE7C2" />
          <group position={[-0.14, -0.05, 0]} rotation={[0.06, -0.22, 0]}>
            {/* base y columna */}
            <mesh position={[0, -2.25, 0]} receiveShadow>
              <cylinderGeometry args={[0.85, 0.95, 0.18, 64]} />
              <meshStandardMaterial color="#59616B" metalness={0.9} roughness={0.28} />
            </mesh>
            <mesh position={[0, -0.55, 0]}>
              <cylinderGeometry args={[0.07, 0.1, 3.3, 32]} />
              <meshStandardMaterial color="#59616B" metalness={0.9} roughness={0.26} />
            </mesh>
            {/* brazo */}
            <group position={[0, VIGA_Y, 0]} rotation={[0, 0, th]}>
              <mesh>
                <boxGeometry args={[2 * L + 0.1, 0.08, 0.1]} />
                <meshStandardMaterial color="#E7B65A" metalness={1} roughness={0.25} />
              </mesh>
              <mesh>
                <sphereGeometry args={[0.13, 32, 32]} />
                <meshStandardMaterial color="#E7B65A" metalness={1} roughness={0.2} />
              </mesh>
            </group>
            {/* aguja del fiel */}
            <mesh position={[0, VIGA_Y + 0.32, 0]} rotation={[0, 0, th]}>
              <coneGeometry args={[0.035, 0.5, 16]} />
              <meshStandardMaterial color="#E7B65A" metalness={1} roughness={0.2} />
            </mesh>
            <Platillo x={-L * Math.cos(th)} y={ladoY(-1)}>
              {texLetrero && <Casa3D letrero={texLetrero} />}
            </Platillo>
            <Platillo x={L * Math.cos(th)} y={ladoY(1)}>
              {texMeses.map((t, i) => (
                <Losa key={i} i={i} y={LOSA / 2 + MESES.reduce((a, _, j) => a + (j > i ? (1 - salir(vuelo(j))) * LOSA : 0), 0)} vuelo={vuelo(i)} tex={t} />
              ))}
            </Platillo>
          </group>
        </ThreeCanvas>
      )}
      {/* rótulos como en las referencias: pequeños, en mayúsculas, junto a la cosa */}
      <div style={{ position: "absolute", top: 1232, left: 100, width: 330, textAlign: "center", fontFamily: POP, fontWeight: 800, fontSize: 46, color: "#fff", letterSpacing: 2 }}>
        1 CASA
      </div>
      <div style={{ position: "absolute", top: 1220, left: 560, width: 340, textAlign: "center", fontFamily: POP, fontWeight: 800, fontSize: 46, color: "#FFC94A", letterSpacing: 2, lineHeight: 1.05 }}>
        8 MESES
        <div style={{ fontSize: 24, color: "#fff", fontWeight: 600, letterSpacing: 1.5, marginTop: 6 }}>DE ANUNCIOS EN FB E IG</div>
      </div>
      <SubRef dichas="Una sola casa" clave="vendida" />
    </AbsoluteFill>
  );
}

/** el subtítulo de las referencias: arriba, la clave seleccionada con recuadro y tiradores */
function SubRef({ dichas, clave }: { dichas: string; clave: string }) {
  return (
    <div style={{ position: "absolute", top: 300, width: 1080, textAlign: "center", fontFamily: "Figtree", fontWeight: 700, fontSize: 74, color: "#fff" }}>
      <span style={{ color: "#8A8A8A" }}>{dichas} </span>
      <span style={{ position: "relative", padding: "0 10px", background: "rgba(46,122,234,0.18)", outline: "3px solid #2E7AEA" }}>
        {clave}
        <span style={{ position: "absolute", left: -6, top: -14, width: 14, height: 14, borderRadius: 7, background: "#2E7AEA" }} />
        <span style={{ position: "absolute", right: -6, bottom: -14, width: 14, height: 14, borderRadius: 7, background: "#2E7AEA" }} />
      </span>
    </div>
  );
}
