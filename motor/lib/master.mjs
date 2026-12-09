// El sonido final, como se publican los reels: normalizado a -14 LUFS con el pico real en -1,5 dB (dos pasadas de
// loudnorm: una mide y la otra aplica), con un filtro suave de graves. Afecta a todo lo que suena (voz y efectos); la
// imagen se copia sin tocarla. video.json → "sonido": { "lufs", "pico", "graves", "agudos" } lo cambia para un vídeo.
import fs from "fs";
import { spawnSync } from "child_process";

function ffmpeg(args) {
  const r = spawnSync("ffmpeg", args, { encoding: "utf-8" });
  if (r.status !== 0) throw new Error(`ffmpeg falló: ${(r.stderr || "").split("\n").slice(-4).join(" ")}`);
  return r.stderr || "";
}

const tieneSonido = (f) => !!spawnSync("ffprobe", ["-v", "error", "-select_streams", "a", "-show_entries", "stream=index", "-of", "csv=p=0", f], { encoding: "utf-8" }).stdout.trim();

export function masterizar(entrada, salida, { lufs = -14, pico = -1.5, graves = 60, agudos = 0 } = {}) {
  if (!tieneSonido(entrada)) {
    fs.copyFileSync(entrada, salida);
    return "sin sonido que masterizar";
  }
  const pre = [`highpass=f=${graves}`, agudos ? `highshelf=f=6000:g=${agudos}` : null].filter(Boolean).join(",");
  const ln = `loudnorm=I=${lufs}:TP=${pico}:LRA=11`;
  const log = ffmpeg(["-hide_banner", "-i", entrada, "-af", `${pre},${ln}:print_format=json`, "-f", "null", "-"]);
  const m = JSON.parse(log.slice(log.lastIndexOf("{"), log.lastIndexOf("}") + 1));
  if (!Number.isFinite(Number(m.input_i))) {
    fs.copyFileSync(entrada, salida); // todo silencio: no hay nada que subir
    return "el sonido está en silencio: no se masteriza";
  }
  const af = `${pre},${ln}:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true,aresample=48000`;
  ffmpeg(["-v", "error", "-y", "-i", entrada, "-c:v", "copy", "-af", af, "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", salida]);
  return `sonido masterizado: de ${m.input_i} a ${lufs} LUFS, pico ${pico} dB`;
}
