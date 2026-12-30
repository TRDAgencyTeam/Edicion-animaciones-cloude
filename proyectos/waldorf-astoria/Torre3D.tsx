// La torre en 3D: nueve cubos de vidrio apilados. 1 unidad = 1 piso (100 pisos).
import React, { useMemo } from "react";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useVoz } from "@motor";
import { Banda } from "./Banda";
import { VIVO, cae, lim, paso, rebote, sale } from "./util";

const N = 9, H = 100 / N, W = 11.4;
const DX = [0, 1.5, -1.1, 1.3, -1.5, 1.0, -1.3, 1.5, -0.7], DZ = [0, -1.0, 1.2, -0.6, 1.1, -1.3, 0.7, 1.2, -0.9];
// los ratos en que se ve la torre en 3D
export const RATOS: [number, number][] = [[7.7, 14.99], [20.9, 26.09], [27.22, 30.09], [34.4, 36.95]];
export const en3D = (t: number) => RATOS.some(([a, b]) => t >= a && t < b);
const TORMENTA = 34.4;
const RAYOS = [34.62, 35.55, 36.3];
const rayo = (t: number) => RAYOS.reduce((s, r) => s + (t < r ? 0 : Math.exp(-(t - r) * 9) * (0.65 + 0.35 * Math.cos((t - r) * 70))), 0);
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
const CAM1: [number, number[], number[], number][] = [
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
const CAM2: typeof CAM = [
  [20.9, [34, 8, 36], [-3, 24, 0], 60],
  [22.6, [26, 15, 44], [-5, 31, 0], 60],
  [23.5, [20, 36, 50], [-5, 48, 0], 60],
  [24.7, [24, 97, 37], [-4, 95, 0], 58],
  [26.1, [15, 101, 38], [-4, 96, 0], 56],
];
const CAM3: typeof CAM = [
  [27.2, [26, 22, 76], [-7, 52, 0], 68],
  [30.1, [-2, 30, 76], [-7, 52, 0], 67],
];
const CAM4: typeof CAM = [
  [34.4, [70, 172, 104], [0, 84, 0], 58],
  [35.6, [46, 136, 82], [0, 87, 0], 56],
  [37.0, [26, 114, 60], [-2, 90, 0], 56],
];
function camaraEn(t: number) {
  const CAM = t < 16 ? CAM1 : t < 26.5 ? CAM2 : t < 31 ? CAM3 : CAM4;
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

const cieloFrag = `varying vec3 d; uniform float tor; uniform float ray; void main(){ float h=normalize(d).y; float s=pow(max(0.,dot(normalize(d.xz),normalize(vec2(-.55,-.83)))),2.);
 vec3 a=vec3(.012,.022,.05), b=vec3(.05,.085,.17), c=mix(vec3(.13,.11,.17),vec3(.92,.26,.12),s);
 vec3 k=mix(c,b,smoothstep(0.,.28,h)); k=mix(k,a,smoothstep(.2,.8,h)); if(h<0.) k=mix(c,c*.12,smoothstep(0.,-.14,h)); k=mix(k,mix(vec3(.05,.06,.075),vec3(.012,.016,.025),smoothstep(-.1,.7,h))+vec3(.32,.36,.45)*ray,tor); gl_FragColor=vec4(k,1.);
 #include <colorspace_fragment>
 }`;
const cieloMat = () => new THREE.ShaderMaterial({ uniforms: { tor: { value: 0 }, ray: { value: 0 } }, side: THREE.BackSide, depthWrite: false, fog: false, vertexShader: "varying vec3 d; void main(){ d=(modelMatrix*vec4(position,0.)).xyz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }", fragmentShader: cieloFrag });

// el huracán visto desde arriba: la torre sale por el ojo
const nubes = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: { value: 0 }, ray: { value: 0 }, capa: { value: 0 } },
  vertexShader: "varying vec2 p; void main(){ p=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
  fragmentShader: `varying vec2 p; uniform float t; uniform float ray; uniform float capa;
  float h(vec2 a){ return fract(sin(dot(a,vec2(127.1,311.7)))*43758.5453); }
  float n(vec2 a){ vec2 i=floor(a),f=fract(a); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
  float fbm(vec2 a){ float s=0.,k=.5; for(int i=0;i<5;i++){ s+=k*n(a); a=a*2.03+7.1; k*=.5; } return s; }
  void main(){ float r=length(p); float g=2.6*log(r+4.)-t*(1.1+capa*.25)+capa*1.7; mat2 m=mat2(cos(g),-sin(g),sin(g),cos(g)); vec2 q=m*p;
   float brazo=.5+.5*sin(2.*atan(q.y,q.x)); float f=fbm(q*.05+capa*9.)*.75+fbm(q*.17)*.35;
   float d=smoothstep(.22,.85,f+brazo*.34-.08); float ojo=smoothstep(13.+capa*5.,27.+capa*8.,r+7.*f); float fin=1.-smoothstep(170.,300.,r);
   float l=smoothstep(.3,1.,f+brazo*.2); vec3 c=mix(vec3(.05,.06,.085),vec3(.42,.46,.54),l*l); c+=vec3(.55,.62,.8)*ray*(.35+l)*exp(-r*.012);
   c+=vec3(.5,.06,.03)*exp(-abs(r-24.)*.11)*.5; gl_FragColor=vec4(c,d*ojo*fin*.97);
   #include <colorspace_fragment>
  }` });

const Escena: React.FC<{ t: number }> = ({ t }) => {
  const { gl, scene, camera } = useThree();
  const cam = camaraEn(t);
  const m = useMemo(() => {
    const amb = new THREE.Scene(); amb.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 24), cieloMat()));
    const luz = new THREE.Mesh(new THREE.PlaneGeometry(60, 26), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.9, 3.8), side: THREE.DoubleSide })); luz.position.set(34, 24, 26); luz.lookAt(0, 0, 0); amb.add(luz);
    const env = new THREE.PMREMGenerator(gl).fromScene(amb, 0.03).texture;
    scene.environment = env; scene.fog = new THREE.Fog("#33272f", 110, 380);
    const nivel = { value: 0 }, venta = { value: 0 };
    const vidrio = Array.from({ length: N }, (_, i) => {
      const [map, luces] = fachada(26, 11, 13 * i + 5, 0.3);
      const mat = new THREE.MeshStandardMaterial({ map, emissiveMap: luces, emissive: "#ffffff", emissiveIntensity: 1.5, metalness: 0.75, roughness: 0.16, envMapIntensity: 1.9 });
      // las ventanas se encienden hasta el piso por el que va el contador
      mat.onBeforeCompile = (s) => {
        s.uniforms.nivel = nivel; s.uniforms.venta = venta;
        s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying float alto;").replace("#include <begin_vertex>", "#include <begin_vertex>\nalto=(modelMatrix*vec4(position,1.)).y;");
        s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float alto; uniform float nivel; uniform float venta;").replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance*=mix(.22,1.,1.-smoothstep(nivel-.6,nivel+.1,alto));\n{ float v=1.-smoothstep(venta-.5,venta+.1,alto); vec3 b=diffuseColor.rgb; float vid=smoothstep(.03,.12,dot(b,vec3(.33))); totalEmissiveRadiance=mix(totalEmissiveRadiance,vec3(.6,.012,.008)*vid*(.6+1.1*dot(totalEmissiveRadiance,vec3(.3))),v); diffuseColor.rgb*=mix(vec3(1.),vec3(.4,.05,.04),v); }");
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
    return { nivel, venta, nubes: [0, 1, 2].map((k) => { const n = nubes(); n.uniforms.capa.value = k; return n; }), marco: new THREE.MeshBasicMaterial({ color: "#e8281a", toneMapped: false, transparent: true, opacity: 0.45, depthWrite: false }), vidrio, ciudad, cielo: cieloMat(), caja: new THREE.BoxGeometry(W, H - 0.9, W), losa: new THREE.BoxGeometry(W + 0.35, 0.28, W + 0.35), cuello: new THREE.BoxGeometry(W - 1.4, 0.9, W - 1.4),
      oro: new THREE.MeshStandardMaterial({ color: "#c51010", emissive: "#ff0602", emissiveIntensity: 1.7, roughness: 0.4 }), negro: new THREE.MeshStandardMaterial({ color: "#0c1016", metalness: 0.5, roughness: 0.5 }) };
  }, [gl, scene]);
  const real = camera as THREE.PerspectiveCamera;
  real.position.copy(cam.position); real.quaternion.copy(cam.quaternion); real.fov = cam.fov; real.near = 0.5; real.far = 900;
  real.updateProjectionMatrix(); real.updateMatrixWorld();
  m.venta.value = t > 27 && t < 31 ? 90 * paso(t, 27.45, 28.45) : -5;
  const tor = t >= TORMENTA ? 1 : 0, ray = tor * rayo(t);
  m.cielo.uniforms.tor.value = tor; m.cielo.uniforms.ray.value = ray;
  m.nubes.forEach((n) => { n.uniforms.t.value = t - TORMENTA; n.uniforms.ray.value = ray; });
  scene.environmentIntensity = tor ? 0.35 + ray : 1;
  (scene.fog as THREE.Fog).color.set(tor ? "#3b4048" : "#33222a"); (scene.fog as THREE.Fog).near = tor ? 150 : 110; (scene.fog as THREE.Fog).far = tor ? 330 : 380;
  m.nivel.value = t > 16 ? 300 : t < PISOS[0] ? 0 : 100 * paso(t, PISOS[0], PISOS[1]) + 200 * paso(t, PISOS[1], PISOS[1] + 0.1);
  const nivelY = m.nivel.value;
  return (
    <>
      <mesh material={m.cielo} position={cam.position}><sphereGeometry args={[600, 32, 24]} /></mesh>
      <hemisphereLight args={["#9fb8e6", "#2b1c10", tor ? 0.35 + ray * 3 : 0.9]} />
      <directionalLight position={[40, 60, 60]} intensity={tor ? 0.4 + ray * 5 : 1.7} color="#cfe0ff" />
      <directionalLight position={[-70, 25, -40]} intensity={tor ? 0 : 3} color="#ff6a3a" />
      <mesh visible={!tor} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1400, 1400]} /><meshStandardMaterial color="#0a111d" metalness={0.7} roughness={0.28} /></mesh>
      <primitive object={m.ciudad} visible={!tor} />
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
      {tor > 0 && m.nubes.map((n, i) => <mesh key={i} material={n} position={[0, 64 + i * 5, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={i + 1}><planeGeometry args={[640, 640]} /></mesh>)}
      {t > 23 && t < 26.2 && <mesh position={[DX[8], 98.2, DZ[8]]} material={m.marco}><boxGeometry args={[W + 1, 2.9 * paso(t, 24.2, 24.6, sale) + 0.01, W + 1]} /></mesh>}
      {t > PISOS[0] && t < PISOS[1] + 0.15 && (
        <mesh position={[0, Math.min(nivelY, 100), 0]}><boxGeometry args={[W + 4.4, 0.35, W + 4.4]} /><meshBasicMaterial color="#e0261a" toneMapped={false} /></mesh>
      )}
    </>
  );
};

const LENTE = { fov: 60, near: 0.5, far: 900 };
const azarL = (n: number) => { const x = Math.sin(n * 91.7) * 9631.3; return x - Math.floor(x); };
const Lluvia: React.FC<{ t: number }> = ({ t }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    {Array.from({ length: 130 }, (_, i) => {
      const v = 3.2 + 2.4 * azarL(i), q = (azarL(i + 200) + t * v) % 1, x = azarL(i + 400) * 1500 - 60 - q * 420, y = q * 2300 - 250, l = 90 + 120 * azarL(i + 600);
      return <line key={i} x1={x} y1={y} x2={x - l * 0.2} y2={y + l} stroke="#cfe0f5" strokeWidth={1.5 + 2 * azarL(i + 800)} opacity={0.12 + 0.25 * azarL(i + 900)} />;
    })}
  </svg>
);

export const Torre3D: React.FC = () => {
  const { t } = useVoz();
  if (!en3D(t)) return null;
  const cam = camaraEn(t);
  const uno = t < 16;
  const regla = uno ? paso(t, 10.98, 11.75, sale) : 0, reglaF = 1 - paso(t, 12.2, 12.36);
  const [ax, ay] = proyecta(cam, 13, 0, 6), [bx, by] = proyecta(cam, 13, 100, 6);
  const X = ax + (bx - ax) * regla, Y = ay + (by - ay) * regla;
  const cuantos = Array.from({ length: N }, (_, i) => t >= ABRE(i)).filter(Boolean).length;
  const [px, py] = proyecta(cam, 0, 101, 0);
  const punta = uno ? paso(t, 8.75, 9.05, sale) * (1 - paso(t, 9.55, 9.7)) : 0;
  return (
    <AbsoluteFill style={{ background: "#05080f" }}>
      <ThreeCanvas width={1080} height={1920} camera={LENTE} gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.15 }}><Escena t={t} /></ThreeCanvas>
      {t >= TORMENTA && <Lluvia t={t} />}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(3,6,14,.35), transparent 22%, transparent 58%, rgba(3,6,14,.5) 74%, rgba(3,6,14,.65))" }} />
      {punta > 0 && <div style={{ position: "absolute", left: px - 13, top: py - 13, width: 26, height: 26, borderRadius: 99, background: "#fff", opacity: punta, boxShadow: `0 0 30px 12px ${VIVO}` }} />}
      {regla > 0 && reglaF > 0 && (
        <svg width={1080} height={1920} style={{ position: "absolute", opacity: reglaF, filter: `drop-shadow(0 0 9px ${VIVO})` }}>
          <line x1={ax} y1={ay} x2={X} y2={Y} stroke="#fff" strokeWidth={6} />
          {Array.from({ length: 11 }, (_, i) => { const [qx, qy] = proyecta(cam, 13, i * 10, 6); return i / 10 <= regla + 0.001 ? <line key={i} x1={qx} x2={qx + (i % 5 ? 20 : 40)} y1={qy} y2={qy} stroke="#fff" strokeWidth={5} /> : null; })}
        </svg>
      )}
      <Banda a={8.7} b={9.72} x={44} y={300} tam={84} linea="EL MÁS ALTO" texto="DE FLORIDA" />
      <Banda a={9.72} b={10.98} x={44} y={560} tam={104} linea="UNA TORRE DE" texto={`${Math.round(100 * paso(t, PISOS[0], PISOS[1]))} PISOS`} />
      <Banda a={11.0} b={12.36} x={44} y={330} tam={88} linea="MÁS DE" texto={`${Math.max(1, Math.round(1000 * regla)).toLocaleString("en-US")} PIES`} />
      <Banda a={12.4} b={14.3} x={44} y={300} tam={104} linea="APILADOS" texto={`${Math.max(1, cuantos)} ${cuantos > 1 ? "CUBOS" : "CUBO"}`} />
      <Banda a={21.35} b={23.45} x={44} y={320} tam={96} linea="APARTAMENTOS DESDE" texto={`$${Math.max(1, Math.round(3 * paso(t, 21.4, 21.95)))} MILLONES`} />
      <Banda a={23.95} b={26.09} x={44} y={320} tam={96} linea="UN PENTHOUSE" texto={`$${Math.round(3 + 47 * paso(t, 24.3, 25.0))} MILLONES`} />
      <Banda a={27.36} b={30.09} x={44} y={320} tam={96} linea="ANTES DE TERMINAR" texto={`+${Math.round(90 * paso(t, 27.45, 28.3))}% VENDIDO`} />
      <Banda a={34.45} b={35.42} x={44} y={320} tam={120} linea="¿VIVIRÍAS EN EL" texto="PISO 100" />
      <Banda a={35.44} b={36.95} x={44} y={320} tam={112} linea="EN TEMPORADA DE" texto="HURACANES" />
    </AbsoluteFill>
  );
};
