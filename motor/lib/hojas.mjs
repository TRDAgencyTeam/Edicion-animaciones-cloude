// Hojas para revisar con los ojos (un número dice dónde mirar, no si está bien): fotogramas en cuadrícula con su
// segundo escrito encima.
import { spawnSync } from "child_process";
import fs from "fs";
import path from "path";
import { RAIZ } from "./proyecto.mjs";

const LETRA = path.join(RAIZ, "motor", "letra", "Figtree-Bold.ttf").replace(/\\/g, "/").replace(/:/g, "\\:");
const rotulo = (texto, size) => `drawtext=fontfile='${LETRA}':text='${texto}':x=6:y=6:fontsize=${size}:fontcolor=yellow:box=1:boxcolor=black@0.7`;

function ffmpeg(args) {
  const r = spawnSync("ffmpeg", ["-v", "error", "-y", ...args], { encoding: "utf-8" });
  if (r.status !== 0) throw new Error(`ffmpeg falló: ${(r.stderr || "").trim().split("\n").slice(-3).join(" ")}`);
  return r;
}

/** el segundo de cada fotograma con sus decimales («22.3 s»); `desde` es donde empieza el trozo dentro del vídeo */
const segundo = (desde, decimales) => {
  const T = `(t+${desde}+0.0005)`, k = 10 ** decimales; // el 0,0005 evita que 15,42 salga 15,41 por redondeo
  return `%{eif\\:trunc(${T})\\:d}.%{eif\\:trunc(${T}*${k})-${k}*trunc(${T})\\:d\\:${decimales}} s`;
};

/** varias imágenes sueltas en filas de tres, a 640 px de ancho cada una, con su segundo */
export function hojaDeFotos(items, salida) {
  const tmp = items.map((it, i) => {
    const t = path.join(path.dirname(salida), `_h${i}.png`);
    ffmpeg(["-i", it.output, "-vf", `scale=640:-2,${rotulo(`${it.s} s`, 32)}`, t]);
    return t;
  });
  // todas las filas igual de anchas (con negro a la derecha si la última no está llena)
  const ancho = 640 * Math.min(3, tmp.length);
  const filas = [];
  for (let i = 0; i < tmp.length; i += 3) filas.push(tmp.slice(i, i + 3));
  const hechas = filas.map((f, k) => {
    const t = path.join(path.dirname(salida), `_f${k}.png`);
    const pad = `pad=${ancho}:ih:0:0:black`;
    if (f.length === 1) ffmpeg(["-i", f[0], "-vf", pad, t]);
    else ffmpeg([...f.flatMap((x) => ["-i", x]), "-filter_complex", `${f.map((_, j) => `[${j}]`).join("")}hstack=${f.length},${pad}`, t]);
    return t;
  });
  if (hechas.length === 1) fs.copyFileSync(hechas[0], salida);
  else ffmpeg([...hechas.flatMap((x) => ["-i", x]), "-filter_complex", `${hechas.map((_, j) => `[${j}]`).join("")}vstack=${hechas.length}`, salida]);
  for (const t of [...tmp, ...hechas]) fs.rmSync(t, { force: true });
  return salida;
}

/** el vídeo entero: un fotograma cada tercio de segundo, 22 s por hoja, con su segundo encima */
export function hojasDeContacto(video, carpeta, duracion, ancho = 1080, alto = 1920) {
  fs.mkdirSync(carpeta, { recursive: true });
  const w = 160, h = Math.round((w * alto) / ancho / 2) * 2;
  const hechas = [];
  for (let s = 0; s < duracion; s += 22) {
    const out = path.join(carpeta, `hoja-${String(s).padStart(2, "0")}.jpg`);
    ffmpeg(["-ss", String(s), "-t", "22", "-i", video, "-vf", `fps=3,scale=${w}:${h},drawtext=fontfile='${LETRA}':text='${segundo(s, 1)}':x=3:y=3:fontsize=16:fontcolor=yellow:box=1:boxcolor=black@0.7,tile=11x6:padding=2:color=black`, "-frames:v", "1", out]);
    hechas.push(out);
  }
  return hechas;
}

/** los instantes en que la imagen cambia de golpe (cortes y saltos), para mirarlos de cerca */
export function cambiosFuertes(video, umbral = 0.3, max = 24) {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-i", video, "-vf", `scale=270:-2,select='gt(scene,${umbral})',showinfo`, "-an", "-f", "null", "-"], { encoding: "utf-8" });
  const t = [...(r.stderr || "").matchAll(/pts_time:([\d.]+)/g)].map((m) => Number(m[1]));
  return t.filter((x, i) => i === 0 || x - t[i - 1] > 0.5).slice(0, max);
}

/** un instante a 30 fps, de 0,35 s antes a 0,35 s después, con su segundo encima */
export function rafagas(video, tiempos, carpeta) {
  fs.mkdirSync(carpeta, { recursive: true });
  return tiempos.map((t) => {
    const a = Math.max(0, t - 0.35);
    const out = path.join(carpeta, `en-${t.toFixed(2)}.jpg`);
    ffmpeg(["-ss", a.toFixed(3), "-t", "0.7", "-i", video, "-vf", `fps=30,scale=180:-2,drawtext=fontfile='${LETRA}':text='${segundo(a.toFixed(3), 2)}':x=3:y=3:fontsize=16:fontcolor=yellow:box=1:boxcolor=black@0.7,tile=21x1:padding=2:color=black`, "-frames:v", "1", out]);
    return out;
  });
}
