// La torre en 3D: nueve cubos de vidrio apilados. 1 unidad = 1 piso (100 pisos).
import React, { useMemo } from "react";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useVoz } from "@motor";
import { ORO, cae, lim, paso, rebote, sale } from "./util";

const N = 9, H = 100 / N, W = 11.4;
const DX = [0, 1.5, -1.1, 1.3, -1.5, 1.0, -1.3, 1.5, -0.7], DZ = [0, -1.0, 1.2, -0.6, 1.1, -1.3, 0.7, 1.2, -0.9];
export const T0 = 7.7, T1 = 15.0;
const PISOS: [number, number] = [9.75, 10.55];
const ABRE = (i: number) => 12.42 + i * 0.085; // «nueve cubos gigantes»
export const CIERRA = (i: number) => 14.36 + i * 0.062; // «la gravedad»

const azar = (n: number) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

function fachada(cols: number, filas: number, semilla: number, luces: number) {
  const c = 40, w = (cols * c) / 2, h = filas * c;
  const a = document.createElement("canvas"), b = document.createElement("canvas");
  a.width = b.width = w; a.height = b.height = h;
  const A = a.getContext("2d")!, B = b.getContext("2d")!;
  const f2 = c / 2;
  A.fillStyle = "#1c2733"; A.fillRect(0, 0, w, h); B.fillStyle = "#000"; B.fillRect(0, 0, w, h);
  for (let y = 0; y < filas; y++) for (let x = 0; x < cols; x++) {
    const r = azar(semilla + x * 3.1 + y * 57.7);
    A.fillStyle = `hsl(${207 + r * 6},${20 + r * 8}%,${44 + r * 9}%)`; A.fillRect(x * f2 + 0.8, y * c + 2, f2 - 1.6, c - 5);
    if (azar(semilla * 2 + x * 7.3 + y * 19.1) < luces) {
      const v = 0.25 + 0.75 * azar(x * 5 + y * 3 + semilla);
      const g = B.createLinearGradient(0, y * c, 0, y * c + c);
      g.addColorStop(0, `rgba(255,214,140,${v})`); g.addColorStop(1, `rgba(255,150,50,${v * 0.75})`);
      B.fillStyle = g; B.fillRect(x * f2 + 1, y * c + 4, f2 - 2, c - 10);
    }
  }
  return [a, b].map((k) => { const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; });
}

/** dónde está el cubo i en el segundo t */
function cubo(i: number, t: number) {
  const k = paso(t, ABRE(i), ABRE(i) + 0.42, sale) * (1 - paso(t, CIERRA(i) - 0.2, CIERRA(i), cae));
  const v = Math.sin(t * 2.1 + i * 1.3);
  return { k, x: DX[i] + k * (i % 2 ? 2.6 : -2.6) + k * v * 0.5, y: i * H + H / 2 + k * i * 4.6 + k * v * 0.7 - rebote(t, CIERRA(i), 0.5),
    z: DZ[i] + k * Math.cos(i * 2) * 2, ry: k * (i % 2 ? 0.34 : -0.34) + k * v * 0.05, rx: k * 0.05 * Math.sin(i * 3) };
}

// cámara: [segundo, posición, a dónde mira, ángulo]
const CAM: [number, number[], number[], number][] = [
  [7.7, [30, 3, 42], [0, 26, 0], 62],
  [8.6, [38, 14, 60], [-1, 58, 0], 64],
  [9.75, [42, 30, 72], [-4, 63, 0], 64],
  [10.6, [26, 62, 68], [-6, 62, 0], 60],
  [11.2, [4, 30, 80], [-7, 51, 0], 68],
  [12.3, [-8, 26, 78], [-8, 51, 0], 68],
  [13.0, [-30, 60, 58], [0, 62, 0], 56],
  [14.2, [-4, 66, 62], [0, 78, 0], 58],
  [14.75, [16, 34, 84], [0, 56, 0], 62],
  [15.0, [18, 32, 88], [0, 55, 0], 62],
];
function camaraEn(t: number) {
  const val = (g: (k: (typeof CAM)[number]) => number) => {
    let i = 0; while (i < CAM.length - 2 && t > CAM[i + 1][0]) i++;
    const tan = (j: number) => { const a = CAM[Math.max(0, j - 1)], b = CAM[Math.min(CAM.length - 1, j + 1)]; return (g(b) - g(a)) / (b[0] - a[0]); };
    const a = CAM[i], b = CAM[i + 1], d = b[0] - a[0], s = lim((t - a[0]) / d), s2 = s * s, s3 = s2 * s;
    return (2 * s3 - 3 * s2 + 1) * g(a) + (s3 - 2 * s2 + s) * d * tan(i) + (3 * s2 - 2 * s3) * g(b) + (s3 - s2) * d * tan(i + 1);
  };
  const c = new THREE.PerspectiveCamera(val((k) => k[3]), 1080 / 1920, 0.5, 900);
  const tiembla = Array.from({ length: N }, (_, i) => rebote(t, CIERRA(i), 0.22, 55, 14)).reduce((a, b) => a + b, 0);
  c.position.set(val((k) => k[1][0]), val((k) => k[1][1]) + tiembla, val((k) => k[1][2]));
  c.lookAt(val((k) => k[2][0]), val((k) => k[2][1]), val((k) => k[2][2]));
  c.updateMatrixWorld(); c.updateProjectionMatrix();
  return c;
}
const proyecta = (c: THREE.Camera, x: number, y: number, z: number) => { const v = new THREE.Vector3(x, y, z).project(c); return [(v.x * 0.5 + 0.5) * 1080, (0.5 - v.y * 0.5) * 1920]; };

const cieloFrag = `varying vec3 d; void main(){ float h=normalize(d).y; float s=pow(max(0.,dot(normalize(d.xz),normalize(vec2(-.55,-.83)))),2.);
 vec3 a=vec3(.012,.022,.05), b=vec3(.05,.085,.17), c=mix(vec3(.13,.11,.17),vec3(.95,.45,.14),s);
 vec3 k=mix(c,b,smoothstep(0.,.28,h)); k=mix(k,a,smoothstep(.2,.8,h)); if(h<0.) k=mix(c,c*.12,smoothstep(0.,-.14,h)); gl_FragColor=vec4(k,1.);
 #include <colorspace_fragment>
 }`;
const cieloMat = () => new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, vertexShader: "varying vec3 d; void main(){ d=(modelMatrix*vec4(position,0.)).xyz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }", fragmentShader: cieloFrag });

const Escena: React.FC<{ t: number }> = ({ t }) => {
  const { gl, scene, camera } = useThree();
  const cam = camaraEn(t);
  const m = useMemo(() => {
    const amb = new THREE.Scene(); amb.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 24), cieloMat()));
    const luz = new THREE.Mesh(new THREE.PlaneGeometry(60, 26), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.9, 3.8), side: THREE.DoubleSide })); luz.position.set(34, 24, 26); luz.lookAt(0, 0, 0); amb.add(luz);
    const env = new THREE.PMREMGenerator(gl).fromScene(amb, 0.03).texture;
    scene.environment = env; scene.fog = new THREE.Fog("#33272f", 110, 380);
    const nivel = { value: 0 };
    const vidrio = Array.from({ length: N }, (_, i) => {
      const [map, luces] = fachada(26, 11, 13 * i + 5, 0.3);
      const mat = new THREE.MeshStandardMaterial({ map, emissiveMap: luces, emissive: "#ffffff", emissiveIntensity: 1.5, metalness: 0.75, roughness: 0.16, envMapIntensity: 1.9 });
      // las ventanas se encienden hasta el piso por el que va el contador
      mat.onBeforeCompile = (s) => {
        s.uniforms.nivel = nivel;
        s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying float alto;").replace("#include <begin_vertex>", "#include <begin_vertex>\nalto=(modelMatrix*vec4(position,1.)).y;");
        s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float alto; uniform float nivel;").replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance*=mix(.22,1.,1.-smoothstep(nivel-.6,nivel+.1,alto));");
      };
      return mat;
    });
    const [cm, cl] = fachada(18, 22, 77, 0.2);
    const ciudadMat = new THREE.MeshStandardMaterial({ map: cm, emissiveMap: cl, emissive: "#ffffff", emissiveIntensity: 0.8, color: "#6a7384", metalness: 0.3, roughness: 0.5 });
    const n = 260, ciudad = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), ciudadMat, n), o = new THREE.Object3D();
    let k = 0;
    for (let i = 0; k < n && i < 4000; i++) {
      const a = azar(i) * Math.PI * 2, r = 26 + 190 * Math.sqrt(azar(i + 900)), x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (z > 8 && Math.abs(x) < 62 && z < 130) continue; // hueco por donde pasa la cámara
      const h = 9 + 34 * Math.pow(azar(i + 333), 1.7), w = 7 + 6 * azar(i + 55);
      o.position.set(x, h / 2, z); o.scale.set(w, h, w); o.rotation.y = 0; o.updateMatrix(); ciudad.setMatrixAt(k++, o.matrix);
    }
    ciudad.count = k;
    return { nivel, vidrio, ciudad, cielo: cieloMat(), caja: new THREE.BoxGeometry(W, H - 0.9, W), losa: new THREE.BoxGeometry(W + 0.35, 0.28, W + 0.35), cuello: new THREE.BoxGeometry(W - 1.4, 0.9, W - 1.4),
      oro: new THREE.MeshStandardMaterial({ color: "#ffb84a", emissive: "#ff9d2e", emissiveIntensity: 1.9, roughness: 0.4 }), negro: new THREE.MeshStandardMaterial({ color: "#0c1016", metalness: 0.5, roughness: 0.5 }) };
  }, [gl, scene]);
  const real = camera as THREE.PerspectiveCamera;
  real.position.copy(cam.position); real.quaternion.copy(cam.quaternion); real.fov = cam.fov; real.near = 0.5; real.far = 900;
  real.updateProjectionMatrix(); real.updateMatrixWorld();
  m.nivel.value = t < PISOS[0] ? 0 : 100 * paso(t, PISOS[0], PISOS[1]) + 200 * paso(t, PISOS[1], PISOS[1] + 0.1);
  const nivelY = m.nivel.value;
  return (
    <>
      <mesh material={m.cielo} position={cam.position}><sphereGeometry args={[600, 32, 24]} /></mesh>
      <hemisphereLight args={["#9fb8e6", "#2b1c10", 0.9]} />
      <directionalLight position={[40, 60, 60]} intensity={1.7} color="#cfe0ff" />
      <directionalLight position={[-70, 25, -40]} intensity={3} color="#ff9b45" />
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1400, 1400]} /><meshStandardMaterial color="#0a111d" metalness={0.7} roughness={0.28} /></mesh>
      <primitive object={m.ciudad} />
      {Array.from({ length: N }, (_, i) => {
        const c = cubo(i, t);
        return (
          <group key={i} position={[c.x, c.y, c.z]} rotation={[c.rx, c.ry, 0]}>
            <mesh geometry={m.caja} material={m.vidrio[i]} />
            <mesh geometry={m.losa} material={[m.oro, m.oro, m.negro, m.negro, m.oro, m.oro]} position={[0, -(H - 0.9) / 2, 0]} />
            <mesh geometry={m.losa} material={m.negro} position={[0, (H - 0.9) / 2, 0]} />
            <mesh geometry={m.cuello} material={m.negro} position={[0, H / 2 - 0.3, 0]} />
          </group>
        );
      })}
      {t > PISOS[0] && t < PISOS[1] + 0.15 && (
        <mesh position={[0, Math.min(nivelY, 100), 0]}><boxGeometry args={[W + 4.4, 0.35, W + 4.4]} /><meshBasicMaterial color="#ffd27a" /></mesh>
      )}
    </>
  );
};

const Cifra: React.FC<{ a: number; b: number; grande: string; chico: string; x: number; y: number; tam: number }> = ({ a, b, grande, chico, x, y, tam }) => {
  const { t } = useVoz();
  if (t < a || t > b) return null;
  const e = paso(t, a, a + 0.2, sale), f = paso(t, b - 0.14, b, cae);
  return (
    <div style={{ position: "absolute", left: x, top: y, fontFamily: "Anton", color: "#fff", opacity: e * (1 - f), transform: `translateY(${(1 - e) * 50 - f * 40}px) scale(${0.86 + 0.14 * e})`, transformOrigin: "0 100%", textShadow: "0 8px 40px rgba(0,0,0,.65)" }}>
      <div style={{ fontSize: tam, lineHeight: 1.02, background: "linear-gradient(180deg,#FFE9A8,#F2BE55 55%,#D98E22)", WebkitBackgroundClip: "text", textShadow: "none", color: "transparent", filter: "drop-shadow(0 6px 18px rgba(0,0,0,.55))", fontVariantNumeric: "tabular-nums" }}>{grande}</div>
      <div style={{ fontSize: tam * 0.36, lineHeight: 1.1, letterSpacing: 2 }}>{chico}</div>
    </div>
  );
};

const LENTE = { fov: 60, near: 0.5, far: 900 };
export const Torre3D: React.FC = () => {
  const { t } = useVoz();
  if (t < T0 || t >= T1) return null;
  const cam = camaraEn(t);
  const [px, py] = proyecta(cam, 0, 101, 0);
  const alto = paso(t, 8.75, 9.05, sale) * (1 - paso(t, 9.6, 9.75));
  const regla = paso(t, 10.98, 11.75, sale), reglaF = 1 - paso(t, 12.2, 12.36);
  const [ax, ay] = proyecta(cam, 13, 0, 6), [bx, by] = proyecta(cam, 13, 100, 6);
  const X = ax + (bx - ax) * regla, Y = ay + (by - ay) * regla;
  const cuantos = Array.from({ length: N }, (_, i) => t >= ABRE(i)).filter(Boolean).length;
  return (
    <AbsoluteFill style={{ background: "#05080f" }}>
      <ThreeCanvas width={1080} height={1920} camera={LENTE} gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.15 }}><Escena t={t} /></ThreeCanvas>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(3,6,14,.35), transparent 22%, transparent 58%, rgba(3,6,14,.55) 74%, rgba(3,6,14,.7))" }} />
      {alto > 0 && (
        <div style={{ position: "absolute", left: px, top: py, opacity: alto, fontFamily: "Anton", color: "#fff", whiteSpace: "nowrap" }}>
          <div style={{ position: "absolute", left: -11, top: -11, width: 22, height: 22, borderRadius: 99, background: ORO, boxShadow: `0 0 26px 8px ${ORO}` }} />
          <div style={{ position: "absolute", right: 24, top: -2, width: 150 * alto, height: 4, background: ORO }} />
          <div style={{ position: "absolute", right: 190, top: -62, fontSize: 60, lineHeight: 1.08, textAlign: "right", textShadow: "0 4px 24px #000" }}>EL MÁS ALTO<br /><span style={{ color: ORO }}>DE FLORIDA</span></div>
        </div>
      )}
      <Cifra a={PISOS[0]} b={11.0} grande={String(Math.round(Math.min(100, nivelDe(t))))} chico="PISOS" x={70} y={560} tam={270} />
      {regla > 0 && reglaF > 0 && (
        <svg width={1080} height={1920} style={{ position: "absolute", opacity: reglaF, filter: "drop-shadow(0 0 8px rgba(255,180,60,.8))" }}>
          <line x1={ax} y1={ay} x2={X} y2={Y} stroke={ORO} strokeWidth={6} />
          {Array.from({ length: 11 }, (_, i) => { const [qx, qy] = proyecta(cam, 13, i * 10, 6); return i / 10 <= regla + 0.001 ? <line key={i} x1={qx} x2={qx + (i % 5 ? 20 : 40)} y1={qy} y2={qy} stroke={ORO} strokeWidth={5} /> : null; })}
        </svg>
      )}
      <Cifra a={11.1} b={12.36} grande={`+${Math.max(1, Math.round(1000 * regla)).toLocaleString("en-US")}`} chico="PIES DE ALTURA" x={60} y={330} tam={200} />
      <Cifra a={12.42} b={14.3} grande={String(Math.max(1, cuantos))} chico="CUBOS" x={70} y={300} tam={300} />
    </AbsoluteFill>
  );
};
const nivelDe = (t: number) => 100 * paso(t, PISOS[0], PISOS[1]);
