// Comprueba que esta carpeta puede hacer vídeos en este ordenador y dice qué falta. node motor/doctor.mjs
import fs from "fs";
import path from "path";
import { spawnSync } from "child_process";
import { RAIZ } from "./lib/proyecto.mjs";

const ok = (b, si, no) => console.log(`${b ? "bien " : "FALTA"}  ${b ? si : no}`);
const v = process.versions.node.split(".").map(Number);
ok(v[0] >= 20, `Node ${process.versions.node}`, `Node 20 o más (hay ${process.versions.node})`);
const tiene = (cmd) => spawnSync(cmd, ["-version"], { encoding: "utf-8" }).status === 0;
ok(tiene("ffmpeg"), "ffmpeg", "ffmpeg (instálalo y que esté en el PATH)");
ok(tiene("ffprobe"), "ffprobe", "ffprobe (viene con ffmpeg)");
ok(fs.existsSync(path.join(RAIZ, "node_modules", "remotion")), "paquetes instalados", "los paquetes: npm install en esta carpeta");
const env = path.join(RAIZ, ".env.local");
ok(!!process.env.ELEVENLABS_API_KEY || (fs.existsSync(env) && /^ELEVENLABS_API_KEY=.+/m.test(fs.readFileSync(env, "utf-8"))), "clave de voz", "la clave de ElevenLabs: node motor/clave.mjs");
const pref = path.join(RAIZ, "preferencias.md");
const hay = fs.existsSync(pref) && fs.readFileSync(pref, "utf-8").replace(/^#.*$/gm, "").trim();
console.log(hay ? "bien   preferencias guardadas" : "aviso  aún no hay preferencias.md: se preguntan una vez, antes del primer vídeo (AGENTS.md)");
console.log("(la primera vez que se renderiza, el motor descarga su propio Chrome: unos 110 MB)");
