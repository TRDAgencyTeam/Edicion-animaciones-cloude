// Opción 2 del gancho, versión «potente»: render de producto en 3D.
// Una balanza de latón y petróleo: en un platillo la casa vendida, en el otro 8 bloques de meses de anuncios ($1.000 cada
// uno). En equilibrio: 1 CASA = 8 MESES. En «apaga… segundo mes» los meses de MAR a AGO salen volando y la balanza se
// vence hacia la casa. Dos fondos: claro (estudio crema) y oscuro.
import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, interpolate } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { useVoz } from "@motor";
import { C, POP, clamp, letrasListas, salir } from "./kit";
import { useCue } from "./gancho1";

const MESES = ["ENE", "FEB", "MAR", "ABR", "MAY", "JUN", "JUL", "AGO"];
const L = 0.92; // medio brazo
const VIGA_Y = 1.32;
const CUELGA = 1.66;
const ARO_H = 1.36; // altura del aro del que bajan las cadenas rectas, por encima de lo que lleva el platillo
const ARO_R = 0.6; // del extremo del brazo al platillo
const LOSA = 0.148;
const FRENTE_W = 0.88;
const FRENTE_H = LOSA * 0.78;
const LATON = { color: "#D9A441", metalness: 1, roughness: 0.22 };

// ---------- geometrías ----------
const v2 = (x: number, y: number) => new THREE.Vector2(x, y);
/** pedestal torneado */
const PEDESTAL = new THREE.LatheGeometry(
  [v2(0, 0), v2(0.95, 0), v2(0.98, 0.04), v2(0.98, 0.12), v2(0.9, 0.16), v2(0.62, 0.2), v2(0.58, 0.3), v2(0.4, 0.36), v2(0.36, 0.42), v2(0, 0.42)],
  96,
);
const ANILLO = new THREE.TorusGeometry(0.11, 0.025, 16, 64);
const PLATO = new THREE.LatheGeometry([v2(0, 0), v2(0.5, 0.02), v2(0.6, 0.1), v2(0.63, 0.12), v2(0.6, 0.12), v2(0.48, 0.05), v2(0, 0.04)], 96);
const ESLABON = new THREE.TorusGeometry(0.02, 0.0065, 8, 16);
/** brazo: más grueso en el centro, con bisel */
const BRAZO = (() => {
  const s = new THREE.Shape();
  const w = L + 0.04;
  s.moveTo(-w, -0.025);
  s.quadraticCurveTo(0, -0.11, w, -0.025);
  s.lineTo(w, 0.03);
  s.quadraticCurveTo(0, 0.06, -w, 0.03);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 4, curveSegments: 32 });
  g.translate(0, 0, -0.035);
  return g;
})();
/** tejado a dos aguas con alero */
const TEJADO = (() => {
  const s = new THREE.Shape();
  s.moveTo(-0.44, 0);
  s.lineTo(0.44, 0);
  s.lineTo(0, 0.4);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.96, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 });
  g.translate(0, 0, -0.48);
  g.rotateY(Math.PI / 2);
  return g;
})();
/** arco del fiel */
const ARCO = new THREE.TorusGeometry(0.34, 0.012, 12, 64, Math.PI * 0.5);

// ---------- texturas de canvas ----------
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
    g.fillStyle = "#fff";
    g.beginPath();
    g.arc(x + s * 0.69, y + s * 0.31, s * 0.045, 0, Math.PI * 2);
    g.fill();
  } else {
    g.fillStyle = C.fb;
    g.beginPath();
    g.arc(x + s / 2, y + s / 2, s / 2, 0, Math.PI * 2);
    g.fill();
    g.save();
    g.beginPath();
    g.arc(x + s / 2, y + s / 2, s / 2, 0, Math.PI * 2);
    g.clip();
    g.translate(x, y);
    g.scale(s / 100, s / 100);
    g.fillStyle = "#fff";
    g.fill(new Path2D("M58 101V64h12l2-14H58v-9c0-4 1.5-7 7-7h7.5V21.5C71 21.2 66.8 21 62.5 21 52 21 44 27.5 44 39.5V50H32v14h12v37z"));
    g.restore();
  }
}

// ---------- piezas ----------
function Cadena({ desde, hasta }: { desde: THREE.Vector3; hasta: THREE.Vector3 }) {
  const dir = hasta.clone().sub(desde);
  const n = Math.floor(dir.length() / 0.03);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  return (
    <group position={desde} quaternion={q}>
      {Array.from({ length: n }).map((_, k) => (
        <mesh key={k} geometry={ESLABON} position={[0, (k + 0.5) * (dir.length() / n), 0]} rotation={[0, k % 2 ? Math.PI / 2 : 0, Math.PI / 2]}>
          <meshStandardMaterial {...LATON} />
        </mesh>
      ))}
    </group>
  );
}

function Platillo({ x, y, children }: { x: number; y: number; children?: React.ReactNode }) {
  const top = new THREE.Vector3(0, y + CUELGA, 0);
  return (
    <group position={[x, 0, 0]}>
      {/* tres cadenas cortas del gancho al aro, y del aro bajan rectas al borde: a los lados y atrás, nunca por delante */}
      {[0, Math.PI, -Math.PI / 2].map((a, k) => {
        const aro = new THREE.Vector3(Math.cos(a) * ARO_R, y + ARO_H, Math.sin(a) * ARO_R);
        return (
          <group key={k}>
            <Cadena desde={top} hasta={aro} />
            <Cadena desde={aro} hasta={new THREE.Vector3(Math.cos(a) * ARO_R, y + 0.1, Math.sin(a) * ARO_R)} />
          </group>
        );
      })}
      <mesh position={[0, y + ARO_H, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[ARO_R, 0.014, 12, 96]} />
        <meshStandardMaterial {...LATON} />
      </mesh>
      <mesh position={[0, y + CUELGA + 0.03, 0]}>
        <sphereGeometry args={[0.04, 24, 24]} />
        <meshStandardMaterial {...LATON} />
      </mesh>
      <mesh geometry={PLATO} position={[0, y - 0.04, 0]} scale={[1.02, 1, 1.02]} castShadow receiveShadow>
        <meshStandardMaterial {...LATON} side={THREE.DoubleSide} />
      </mesh>
      <group position={[0, y, 0]}>{children}</group>
    </group>
  );
}

function Casa3D({ letrero }: { letrero: THREE.Texture }) {
  const blanco = <meshStandardMaterial color="#FFFFFF" roughness={0.4} />;
  const luz = <meshStandardMaterial color="#FFE2A8" emissive="#FFB547" emissiveIntensity={1.6} roughness={0.2} />;
  return (
    <group scale={1.02}>
      {/* césped */}
      <mesh position={[0, 0.02, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[0.55, 0.56, 0.05, 64]} />
        <meshStandardMaterial color="#5FA35A" roughness={0.9} />
      </mesh>
      {/* camino */}
      <mesh position={[0, 0.047, 0.42]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.16, 0.24]} />
        <meshStandardMaterial color="#D9CDB8" />
      </mesh>
      {/* paredes */}
      <RoundedBox args={[0.84, 0.52, 0.6]} radius={0.015} position={[0, 0.31, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={C.crema} roughness={0.75} />
      </RoundedBox>
      {/* zócalo */}
      <mesh position={[0, 0.07, 0]}>
        <boxGeometry args={[0.87, 0.05, 0.63]} />
        <meshStandardMaterial color="#B9AE9D" />
      </mesh>
      {/* tejado y caballete */}
      <mesh geometry={TEJADO} position={[0, 0.57, 0]} castShadow>
        <meshStandardMaterial color={C.teja} roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.98, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.022, 0.022, 0.98, 16]} />
        <meshStandardMaterial color="#9C3A28" />
      </mesh>
      {/* chimenea */}
      <RoundedBox args={[0.11, 0.3, 0.11]} radius={0.01} position={[0.24, 0.9, -0.12]} castShadow>
        <meshStandardMaterial color="#8E3B2A" roughness={0.8} />
      </RoundedBox>
      {/* ventanas encendidas con marco blanco */}
      {[-0.26, 0.26].map((x) => (
        <group key={x} position={[x, 0.36, 0.302]}>
          <RoundedBox args={[0.19, 0.19, 0.02]} radius={0.006}>{blanco}</RoundedBox>
          <mesh position={[0, 0, 0.011]}>
            <planeGeometry args={[0.15, 0.15]} />
            {luz}
          </mesh>
          <mesh position={[0, 0, 0.014]}>
            <boxGeometry args={[0.012, 0.15, 0.004]} />
            {blanco}
          </mesh>
          <mesh position={[0, 0, 0.014]}>
            <boxGeometry args={[0.15, 0.012, 0.004]} />
            {blanco}
          </mesh>
          <mesh position={[0, -0.115, 0.02]}>
            <boxGeometry args={[0.2, 0.03, 0.05]} />
            <meshStandardMaterial color="#6B4A2E" />
          </mesh>
        </group>
      ))}
      {/* puerta con marco, pomo dorado y tejadillo */}
      <group position={[0, 0.25, 0.302]}>
        <RoundedBox args={[0.19, 0.33, 0.02]} radius={0.006}>{blanco}</RoundedBox>
        <RoundedBox args={[0.15, 0.3, 0.02]} radius={0.006} position={[0, -0.01, 0.006]}>
          <meshStandardMaterial color={C.azul} roughness={0.35} />
        </RoundedBox>
        <mesh position={[0.045, -0.02, 0.02]}>
          <sphereGeometry args={[0.012, 16, 16]} />
          <meshStandardMaterial {...LATON} />
        </mesh>
        <mesh position={[0, 0.2, 0.05]} rotation={[0.35, 0, 0]}>
          <boxGeometry args={[0.26, 0.012, 0.11]} />
          <meshStandardMaterial color={C.teja} />
        </mesh>
      </group>
      {/* setos */}
      {[[-0.36, 0.36], [-0.26, 0.4], [0.27, 0.4], [0.37, 0.35]].map(([x, z], k) => (
        <mesh key={k} position={[x, 0.09, z]} castShadow>
          <sphereGeometry args={[0.065 + (k % 2) * 0.012, 24, 24]} />
          <meshStandardMaterial color={k % 2 ? "#2F7D4A" : "#3C8F55"} roughness={0.85} />
        </mesh>
      ))}
      {/* letrero VENDIDA colgando de su poste */}
      <group position={[0.18, 0, 0.5]} rotation={[0, 0.18, 0]} scale={1.15}>
        <mesh position={[0, 0.3, 0]}>
          <boxGeometry args={[0.022, 0.56, 0.022]} />
          <meshStandardMaterial color="#FFFFFF" />
        </mesh>
        <mesh position={[0.1, 0.56, 0]}>
          <boxGeometry args={[0.22, 0.02, 0.02]} />
          <meshStandardMaterial color="#FFFFFF" />
        </mesh>
        <RoundedBox args={[0.3, 0.13, 0.014]} radius={0.005} position={[0.14, 0.45, 0]} castShadow>
          <meshStandardMaterial color="#FFFFFF" />
        </RoundedBox>
        <mesh position={[0.14, 0.45, 0.008]}>
          <planeGeometry args={[0.29, 0.12]} />
          <meshStandardMaterial map={letrero} roughness={0.5} />
        </mesh>
      </group>
    </group>
  );
}

function Losa({ i, y, vuelo, tex }: { i: number; y: number; vuelo: number; tex: THREE.Texture }) {
  const v = salir(vuelo);
  return (
    <group
      position={[v * (0.9 + (i % 3) * 0.35), y + v * (2.6 + i * 0.25), v * 1.2]}
      rotation={[v * 0.9, v * (i % 2 ? 1.4 : -1.2), v * (i % 2 ? -0.8 : 0.6)]}
      scale={1 - 0.35 * v}
    >
      <RoundedBox args={[0.92, LOSA * 0.9, 0.66]} radius={0.018} smoothness={3} castShadow receiveShadow>
        <meshStandardMaterial color="#F7F3EC" roughness={0.35} />
      </RoundedBox>
      <mesh position={[0, 0, 0.331]}>
        <planeGeometry args={[FRENTE_W, FRENTE_H]} />
        <meshStandardMaterial map={tex} roughness={0.35} />
      </mesh>
    </group>
  );
}

function Camara({ cam }: { cam: number }) {
  const { camera } = useThree();
  camera.position.set(0.15, 0.7 - cam * 0.08, 13.2 - cam * 0.5);
  camera.lookAt(0, 0.22, 0);
  camera.updateProjectionMatrix();
  return null;
}

/** estudio de fotografía hecho con luces, sin archivos */
function Estudio({ claro }: { claro: boolean }) {
  return (
    <Environment resolution={256} frames={1}>
      <Lightformer form="rect" intensity={claro ? 3 : 2.2} position={[0, 5, 2]} rotation={[Math.PI / 2, 0, 0]} scale={[10, 4, 1]} color="#FFF4E2" />
      <Lightformer form="rect" intensity={2} position={[-5, 1, 1]} rotation={[0, Math.PI / 2, 0]} scale={[3, 8, 1]} color="#FFE3B8" />
      <Lightformer form="rect" intensity={claro ? 1.2 : 1.6} position={[5, 1, -1]} rotation={[0, -Math.PI / 2, 0]} scale={[2, 8, 1]} color={claro ? "#FFFFFF" : C.turq} />
      <Lightformer form="rect" intensity={claro ? 1.6 : 1.1} position={[0, 0.5, 8]} scale={[8, 3, 1]} color="#FFF1DA" />
      <Lightformer form="ring" intensity={1.5} position={[0, 1, 6]} scale={2} color="#FFFFFF" />
    </Environment>
  );
}

export function Gancho2({ claro = true }: { claro?: boolean }) {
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
  const objetivo = ((8 - quedan) / 6) * 0.17;
  const th = objetivo + Math.sin(f / 11) * 0.006;
  const ladoY = (s: number) => VIGA_Y + s * L * Math.sin(th) - CUELGA;
  const cam = interpolate(f, [0, 11 * fps], [0, 1], { extrapolateRight: "clamp" });
  const pos = (i: number) => LOSA / 2 + MESES.reduce((a, _, j) => a + (j > i ? (1 - salir(vuelo(j))) * LOSA : 0), 0);

  const texMeses = useMemo(
    () =>
      listo
        ? MESES.map((m, i) =>
            textura((g, w, h) => {
              // misma proporción que la cara del bloque (FRENTE_W × FRENTE_H): nada estirado
              g.fillStyle = "#FBF8F2";
              g.fillRect(0, 0, w, h);
              g.fillStyle = C.azul;
              g.beginPath();
              g.roundRect(0, 0, 300, h, [0, 22, 22, 0]);
              g.fill();
              g.fillStyle = "#fff";
              g.font = `800 104px ${POP}`;
              g.textAlign = "center";
              g.textBaseline = "middle";
              g.fillText(m, 150, h / 2 + 6);
              // logo y cifra, centrados en el resto de la cara
              g.font = `800 136px ${POP}`;
              const cifra = g.measureText("$1.000").width;
              const ancho = 112 + 34 + cifra;
              const x0 = 300 + (w - 300 - ancho) / 2;
              logo(g, i % 2 === 1, x0, h / 2 - 56, 112);
              g.fillStyle = C.tinta;
              g.textAlign = "left";
              g.fillText("$1.000", x0 + 146, h / 2 + 9);
            }, Math.round(160 * FRENTE_W / FRENTE_H), 160),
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
            g.fillRect(0, 0, w, 22);
            g.fillRect(0, h - 22, w, 22);
            g.font = `900 104px ${POP}`;
            g.textAlign = "center";
            g.textBaseline = "middle";
            g.fillText("VENDIDA", w / 2, h / 2 + 6);
          }, 600, 250)
        : null,
    [listo],
  );

  const fondo = claro
    ? "radial-gradient(75% 45% at 50% 46%, #FFFDF8 0%, #F3ECE1 55%, #E4D9C8 100%)"
    : "radial-gradient(60% 40% at 50% 48%, #1A1510 0%, #0A0A0B 70%)";
  const tintaRotulo = claro ? C.tinta : "#fff";
  const acento = claro ? C.azul : "#FFC94A";

  return (
    <AbsoluteFill style={{ background: fondo }}>
      <AbsoluteFill
        style={{
          background: claro
            ? "radial-gradient(40% 30% at 50% 22%, rgba(255,255,255,0.9), transparent 70%)"
            : "radial-gradient(45% 35% at 50% 35%, rgba(255,176,64,0.25), transparent 70%)",
        }}
      />
      {listo && (
        <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 28, near: 0.1, far: 60 }} gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping }}>
          <Camara cam={cam} />
          <Estudio claro={claro} />
          <ambientLight intensity={claro ? 0.35 : 0.12} />
          <directionalLight
            position={[2.5, 7, 4]}
            intensity={claro ? 2.2 : 2.6}
            color="#FFE6C4"
            castShadow
            shadow-mapSize={[2048, 2048]}
            shadow-camera-left={-4}
            shadow-camera-right={4}
            shadow-camera-top={4}
            shadow-camera-bottom={-4}
            shadow-bias={-0.0004}
          />
          {!claro && <pointLight position={[-3, 2, -3]} intensity={30} color={C.turq} />}
          <group position={[-0.26, -0.1, 0]} rotation={[0.05, -0.28, 0]}>
            <mesh geometry={PEDESTAL} position={[0, -2.42, 0]} castShadow receiveShadow>
              <meshStandardMaterial color={C.azul} metalness={0.35} roughness={0.22} />
            </mesh>
            {[-2.0, -0.5, 1.0].map((y) => (
              <mesh key={y} geometry={ANILLO} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <meshStandardMaterial {...LATON} />
              </mesh>
            ))}
            <mesh position={[0, -0.6, 0]} castShadow>
              <cylinderGeometry args={[0.075, 0.1, 3.7, 48]} />
              <meshStandardMaterial color={C.azul} metalness={0.35} roughness={0.2} />
            </mesh>
            {/* brazo */}
            <group position={[0, VIGA_Y, 0]} rotation={[0, 0, th]}>
              <mesh geometry={BRAZO} castShadow>
                <meshStandardMaterial color="#E3B04F" metalness={0.85} roughness={0.3} />
              </mesh>
              {[-1, 1].map((s) => (
                <mesh key={s} position={[s * (L + 0.06), 0, 0]}>
                  <sphereGeometry args={[0.055, 32, 32]} />
                  <meshStandardMaterial {...LATON} />
                </mesh>
              ))}
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.12, 0.12, 0.16, 48]} />
                <meshStandardMaterial {...LATON} />
              </mesh>
              <mesh position={[0, 0.3, 0.09]}>
                <coneGeometry args={[0.025, 0.5, 16]} />
                <meshStandardMaterial color={C.rojo} roughness={0.3} />
              </mesh>
            </group>
            {/* arco del fiel con marcas: el centro es el equilibrio */}
            <group position={[0, VIGA_Y, 0.06]}>
              <mesh geometry={ARCO} rotation={[0, 0, Math.PI * 0.25]}>
                <meshStandardMaterial {...LATON} />
              </mesh>
              {[-2, -1, 0, 1, 2].map((k) => {
                const a = Math.PI / 2 + k * 0.18;
                return (
                  <mesh key={k} position={[Math.cos(a) * 0.34, Math.sin(a) * 0.34, 0]} rotation={[0, 0, a - Math.PI / 2]}>
                    <boxGeometry args={[k === 0 ? 0.018 : 0.01, k === 0 ? 0.09 : 0.05, 0.01]} />
                    <meshStandardMaterial {...LATON} />
                  </mesh>
                );
              })}
            </group>
            <Platillo x={-L * Math.cos(th)} y={ladoY(-1)}>
              {texLetrero && <Casa3D letrero={texLetrero} />}
            </Platillo>
            <Platillo x={L * Math.cos(th)} y={ladoY(1)}>
              {texMeses.map((t, i) => (
                <Losa key={i} i={i} y={pos(i)} vuelo={vuelo(i)} tex={t} />
              ))}
            </Platillo>
            <ContactShadows position={[0, -2.42, 0]} scale={6} blur={2.4} opacity={claro ? 0.5 : 0.8} far={3} resolution={512} color={claro ? "#4A3A28" : "#000"} frames={1} />
          </group>
        </ThreeCanvas>
      )}
      <div style={{ position: "absolute", top: 1235, left: 70, width: 340, textAlign: "center", fontFamily: POP, fontWeight: 800, fontSize: 50, color: tintaRotulo, letterSpacing: 1 }}>
        1 CASA
        <div style={{ fontSize: 24, fontWeight: 600, letterSpacing: 1.5, marginTop: 2, opacity: 0.75 }}>VENDIDA</div>
      </div>
      <div style={{ position: "absolute", top: 1235, left: 520, width: 360, textAlign: "center", fontFamily: POP, fontWeight: 800, fontSize: 50, color: acento, letterSpacing: 1 }}>
        8 MESES
        <div style={{ fontSize: 24, color: tintaRotulo, fontWeight: 600, letterSpacing: 1.5, marginTop: 2, opacity: 0.75 }}>DE ANUNCIOS EN FB E IG</div>
      </div>
      <SubRef dichas="Una sola casa" clave="vendida" claro={claro} />
    </AbsoluteFill>
  );
}

/** el subtítulo de las referencias: arriba, la clave seleccionada con recuadro y tiradores */
function SubRef({ dichas, clave, claro }: { dichas: string; clave: string; claro: boolean }) {
  return (
    <div style={{ position: "absolute", top: 300, width: 1080, textAlign: "center", fontFamily: "Figtree", fontWeight: 700, fontSize: 74, color: claro ? C.tinta : "#fff" }}>
      <span style={{ color: claro ? "#9A9389" : "#8A8A8A" }}>{dichas} </span>
      <span style={{ position: "relative", padding: "0 10px", background: "rgba(46,122,234,0.18)", outline: "3px solid #2E7AEA" }}>
        {clave}
        <span style={{ position: "absolute", left: -6, top: -14, width: 14, height: 14, borderRadius: 7, background: "#2E7AEA" }} />
        <span style={{ position: "absolute", right: -6, bottom: -14, width: 14, height: 14, borderRadius: 7, background: "#2E7AEA" }} />
      </span>
    </div>
  );
}
