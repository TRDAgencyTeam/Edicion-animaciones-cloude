// La IA no oye: esto escucha la toma por ella. Transcribe medios/voz.mp3 (ElevenLabs, voz a texto) y la compara con
// guion.txt palabra a palabra. Si falta o sobra algo, lo dice con su sitio.
//
//   node motor/escuchar.mjs <vídeo>
//   node motor/escuchar.mjs <vídeo> --desde 12.5 --hasta 15   solo ese trozo (para comprobar una palabra dudosa)
//
// Una transcripción puede oír mal una palabra suelta: si algo no cuadra, escucha ese trozo aislado antes de rehacer la
// toma entera. Las cifras pueden salir escritas en número («2019» por «dos mil diecinueve») y estar bien.
import fs from "fs";
import path from "path";
import { spawnSync } from "child_process";
import { carpeta, claveVoz, leerGuion, normal } from "./lib/proyecto.mjs";

const args = process.argv.slice(2);
const opt = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : undefined);
const dir = carpeta(args[0]);
const voz = path.join(dir, "medios", "voz.mp3");
if (!fs.existsSync(voz)) throw new Error(`No hay voz todavía: «node motor/voz.mjs ${path.basename(dir)}».`);

let audio = voz;
if (opt("--desde") || opt("--hasta")) {
  const trozo = path.join(dir, "revision", "_trozo.mp3");
  fs.mkdirSync(path.dirname(trozo), { recursive: true });
  spawnSync("ffmpeg", ["-v", "error", "-y", "-ss", opt("--desde") ?? "0", ...(opt("--hasta") ? ["-to", opt("--hasta")] : []), "-i", voz, trozo]);
  audio = trozo;
}
const form = new FormData();
form.append("file", new Blob([fs.readFileSync(audio)], { type: "audio/mpeg" }), "voz.mp3");
form.append("model_id", "scribe_v1");
const r = await fetch("https://api.elevenlabs.io/v1/speech-to-text", { method: "POST", headers: { "xi-api-key": claveVoz() }, body: form });
if (!r.ok) throw new Error(`ElevenLabs no ha transcrito (${r.status}): ${(await r.text()).slice(0, 300)}`);
const oido = (await r.json()).text ?? "";
console.log(`se oye: ${oido}\n`);
if (audio !== voz) process.exit(0);

// comparación palabra a palabra (lo más largo en común)
const a = leerGuion(dir).texto.split(/\s+/).map(normal).filter(Boolean);
const b = oido.split(/\s+/).map(normal).filter(Boolean);
const L = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
const dif = [];
let i = 0, j = 0;
while (i < a.length || j < b.length) {
  if (i < a.length && j < b.length && a[i] === b[j]) { i++; j++; }
  else if (j < b.length && (i === a.length || L[i][j + 1] >= L[i + 1][j])) { dif.push(`se oye de más «${b[j]}» (cerca de la palabra ${i} del guion)`); j++; }
  else { dif.push(`no se oye «${a[i]}» (palabra ${i} del guion)`); i++; }
}
console.log(dif.length ? dif.join("\n") : "la toma dice exactamente el guion");
