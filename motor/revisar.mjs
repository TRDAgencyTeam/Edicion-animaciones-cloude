// Hojas para revisar un render con los ojos: el vídeo entero (un fotograma cada tercio de segundo) y, fotograma a
// fotograma, cada momento en que la imagen cambia de golpe, más los que pidas.
//
//   node motor/revisar.mjs <vídeo> [archivo.mp4] [--en 3.4,7.8]   → proyectos/<vídeo>/revision/hojas/
//
// Mira todas. Qué buscar está en COMO-SE-HACE.md («Cómo se revisa»).
import fs from "fs";
import path from "path";
import { spawnSync } from "child_process";
import { abrir } from "./lib/proyecto.mjs";
import { cambiosFuertes, hojasDeContacto, rafagas } from "./lib/hojas.mjs";

const args = process.argv.slice(2);
const p = abrir(args[0]);
const archivo = args[1] && !args[1].startsWith("--") ? path.resolve(args[1]) : path.join(p.dir, "revision", `${p.slug}.mp4`);
if (!fs.existsSync(archivo)) throw new Error(`No encuentro ${archivo}: renderiza antes («node motor/render.mjs ${p.slug}»).`);
const dur = parseFloat(spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", archivo], { encoding: "utf-8" }).stdout);
const out = path.join(p.dir, "revision", "hojas");
fs.rmSync(out, { recursive: true, force: true });
const hojas = hojasDeContacto(archivo, out, dur, p.datos.ancho, p.datos.alto);
const pedidos = args.includes("--en") ? args[args.indexOf("--en") + 1].split(",").map(Number) : [];
const cambios = cambiosFuertes(archivo);
const momentos = [...new Set([...cambios, ...pedidos].map((t) => +t.toFixed(2)))].filter((t) => t < dur).sort((a, b) => a - b);
console.log([...hojas, ...rafagas(archivo, momentos, out)].join("\n"));
console.log(cambios.length ? `la imagen cambia de golpe en: ${cambios.map((t) => t.toFixed(2)).join(", ")} s` : "la imagen no cambia de golpe en ningún momento");
