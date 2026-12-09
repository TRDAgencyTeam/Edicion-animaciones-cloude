// Rehace solo un tramo y lo pone en su sitio dentro de un render entero: un arreglo de unos segundos cuesta un minuto
// en vez del vídeo entero. El sonido se queda el del render de partida: si cambias la voz o los efectos, renderiza
// entero.
//
//   node motor/retocar.mjs <vídeo> <desde s> <hasta s> [base.mp4] [opciones de render.mjs] [--final]
//
// Corta donde la imagen está quieta o en un cambio de golpe. El resultado sustituye a la base (por defecto,
// revision/<vídeo>.mp4); con --final lo copia también a salida/.
import fs from "fs";
import path from "path";
import { spawnSync } from "child_process";
import { abrir, RAIZ } from "./lib/proyecto.mjs";

const [arg, desde, hasta, ...resto] = process.argv.slice(2);
if (!arg || desde === undefined || hasta === undefined) throw new Error("Uso: node motor/retocar.mjs <vídeo> <desde s> <hasta s> [base.mp4] [--final]");
const p = abrir(arg);
const baseArg = resto[0] && !resto[0].startsWith("--") ? resto.shift() : null;
const final = resto.includes("--final");
const pasar = resto.filter((a) => a !== "--final");
if (pasar.includes("--mitad")) throw new Error("retocar rehace el tramo a tamaño completo para que encaje en el render entero: quita --mitad.");
const base = baseArg ? path.resolve(baseArg) : path.join(p.dir, "revision", `${p.slug}.mp4`);
if (!fs.existsSync(base)) throw new Error(`No encuentro el render de partida ${base}.`);
const fps = p.datos.fps;
// (ffprobe escribe «5199,»: parseInt se queda con el número)
const n = parseInt(spawnSync("ffprobe", ["-v", "error", "-count_packets", "-select_streams", "v:0", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", base], { encoding: "utf-8" }).stdout, 10);
if (!Number.isFinite(n)) throw new Error(`No he podido contar los fotogramas de ${base}.`);
const f0 = Math.round(Number(desde) * fps), f1 = Math.min(n - 1, Math.round(Number(hasta) * fps));
const tramo = path.join(p.dir, "revision", `_tramo-${f0}-${f1}.mp4`);
const r = spawnSync("node", [path.join(RAIZ, "motor", "render.mjs"), arg, "--desde", desde, "--hasta", hasta, "--salida", tramo, "--crudo", ...pasar], { stdio: "inherit" });
if (r.status !== 0) process.exit(r.status ?? 1);
const nuevo = base.replace(/\.mp4$/, "-retocado.mp4");
const fc = `[0:v]split=2[x][y];[x]trim=end_frame=${f0},setpts=PTS-STARTPTS[a];[1:v]setpts=PTS-STARTPTS[b];[y]trim=start_frame=${f1 + 1},setpts=PTS-STARTPTS[c];[a][b][c]concat=n=3:v=1:a=0[v]`;
const m = spawnSync("ffmpeg", ["-v", "error", "-y", "-i", base, "-i", tramo, "-filter_complex", fc, "-map", "[v]", "-map", "0:a?", "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-pix_fmt", "yuv420p", "-c:a", "copy", "-movflags", "+faststart", nuevo], { encoding: "utf-8" });
if (m.status !== 0) throw new Error(`ffmpeg no ha podido empalmar: ${m.stderr}`);
fs.rmSync(tramo, { force: true });
fs.renameSync(nuevo, base);
console.log(`${base}: fotogramas ${f0}-${f1} rehechos`);
if (final) {
  const salida = path.join(RAIZ, "salida", `${p.slug}.mp4`);
  fs.mkdirSync(path.dirname(salida), { recursive: true });
  fs.copyFileSync(base, salida);
  console.log(salida);
}
