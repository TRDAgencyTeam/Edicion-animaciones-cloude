// Los efectos de sonido de un vídeo: buscarlos, bajarlos o crearlos, mirarlos (la IA no oye) y mezclarlos en una pista
// que el motor pone debajo de la voz. Qué sonido va, dónde y por qué lo decides tú en efectos.json; esto hace solo la
// parte mecánica, como se hizo en el reel de Uber (COMO-SE-HACE.md, «Cómo suena»).
//
//   node motor/efectos.mjs buscar "camera shutter click" [--max 10]   sonidos libres para uso comercial (Openverse)
//   node motor/efectos.mjs bajar <vídeo> <id o url> <nombre>         → medios/sonidos/<nombre>, con su licencia en CREDITOS.md
//   node motor/efectos.mjs crear <vídeo> <nombre> "<cómo suena, en inglés>" [segundos] [--bucle]   lo genera ElevenLabs
//   node motor/efectos.mjs ver <vídeo> <nombre>                       cuánto dura, el silencio que lleva delante, dónde suena más
//   node motor/efectos.mjs mezclar <vídeo>                            efectos.json → medios/efectos.wav y efectos.txt
//
// efectos.json, una entrada por sonido:
//   { "sonido": "pop", "en": { "palabra": "manda", "vez": 1, "mas": 0.03 }, "parte": "ataque", "db": -10,
//     "semitonos": 2, "dura": 0.6, "por": "sale el ✓ del coche lejano" }
//   - sonido: un archivo de medios/sonidos/ (sin extensión) o una ruta dentro de medios/
//   - en: el segundo de la imagen, o una palabra de la voz ({ palabra, vez, mas: segundos de más o de menos })
//   - parte: lo que cae en ese instante. "ataque": donde empieza a oírse (un golpe, algo que aparece). "pico": donde suena
//     más (un whoosh, en el momento más rápido del movimiento). "final": donde acaba (una subida que termina justo en la
//     revelación, un coche que acaba de frenar al pararse).
//   - db: cuánto queda su parte más fuerte respecto al volumen normal de la voz (0 = igual; -10 = bastante por debajo)
//   - semitonos: para que un sonido que se repite no suene idéntico cada vez
//   - dura: lo corta a esa duración con un fundido, para que dure lo que dura lo que se ve
//   - por: lo que pasa en la imagen. Si no sabes qué escribir aquí, ese sonido sobra.
//   - limpio: false lo deja tal cual. Por defecto se le quita el silencio de delante y los graves que embarran en el móvil
//     («graves», 140 Hz), se le hace un hueco suave donde se entiende la voz («hueco», -3 dB en 3,2 kHz) y se le pone
//     una cola con fundido.
import fs from "fs";
import path from "path";
import { spawnSync } from "child_process";
import { carpeta, claveVoz, normal } from "./lib/proyecto.mjs";

const [orden, ...resto] = process.argv.slice(2);
const SR = 48000;
const TIPOS = [".mp3", ".wav", ".ogg", ".flac", ".m4a", ".aac"];

function ffmpeg(args, salida = false) {
  const r = spawnSync("ffmpeg", ["-v", "error", "-y", ...args], { encoding: salida ? "buffer" : "utf-8", maxBuffer: 1 << 30 });
  if (r.status !== 0) throw new Error(`ffmpeg falló: ${String(r.stderr).trim().split("\n").slice(-3).join(" ")}`);
  return r.stdout;
}
/** las muestras de un audio, en mono */
function muestras(f) {
  const b = ffmpeg(["-i", f, "-ac", "1", "-ar", String(SR), "-f", "f32le", "-"], true);
  return new Float32Array(b.buffer, b.byteOffset, Math.floor(b.byteLength / 4));
}
/** el volumen en ventanas de 100 ms cada 10 ms: lo más fuerte, dónde, cuánto dura y el silencio de delante */
function medir(x) {
  const w = Math.round(0.1 * SR), paso = Math.round(0.01 * SR);
  const niveles = [];
  let max = -1e9, picoT = 0;
  for (let i = 0; i + w <= Math.max(w, x.length); i += paso) {
    let s = 0;
    for (let j = i; j < Math.min(x.length, i + w); j++) s += x[j] * x[j];
    const db = 10 * Math.log10(s / w + 1e-12);
    niveles.push(db);
    if (db > max) { max = db; picoT = (i + w / 2) / SR; }
  }
  let k = 0;
  while (k < x.length && Math.abs(x[k]) < 0.003) k++; // -50 dB
  return { max, picoT, dura: x.length / SR, silencio: k / SR, niveles };
}
const buscarArchivo = (dir, nombre) => {
  const medios = path.join(dir, "medios");
  if (path.extname(nombre) && fs.existsSync(path.join(medios, nombre))) return path.join(medios, nombre);
  for (const ext of TIPOS) {
    const f = path.join(medios, "sonidos", `${nombre}${ext}`);
    if (fs.existsSync(f)) return f;
  }
  throw new Error(`No encuentro el sonido «${nombre}» en medios/sonidos/ (bájalo o créalo antes).`);
};
const lufs = (f) => {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", f, "-af", "ebur128", "-f", "null", "-"], { encoding: "utf-8" });
  const m = (r.stderr || "").match(/I:\s+(-?[\d.]+) LUFS/g);
  return m ? Number(m[m.length - 1].replace(/[^-\d.]/g, "")) : NaN;
};

if (orden === "buscar") {
  const im = resto.indexOf("--max");
  const q = resto.filter((a, i) => im < 0 || (i !== im && i !== im + 1)).join(" ");
  const max = Number(im >= 0 ? resto[im + 1] : 10);
  if (!q) throw new Error('Uso: node motor/efectos.mjs buscar "qué suena, en inglés" [--max 10]');
  const url = `https://api.openverse.org/v1/audio/?q=${encodeURIComponent(q)}&license_type=commercial&page_size=${max}`;
  let j = null;
  for (let intento = 0; intento < 2 && !j; intento++) {
    try {
      const r = await fetch(url, { headers: { "User-Agent": "reels-virales/1.0" }, signal: AbortSignal.timeout(25000) });
      if (r.ok) j = await r.json();
    } catch {}
  }
  if (!j) {
    console.log("Openverse no contesta ahora (a veces pasa). Mientras, saca el sonido de otro sitio:");
    console.log("- un paquete libre: los de Remotion se bajan directos (node motor/efectos.mjs bajar <vídeo> https://remotion.media/ding.wav ding;");
    console.log("  hay whoosh, whip, page-turn, switch, mouse-click, shutter-modern, ding, record-scratch…), y Kenney o soundcn;");
    console.log("- o créalo: node motor/efectos.mjs crear <vídeo> <nombre> \"cómo suena, en inglés\" [segundos].");
    process.exit(1);
  }
  console.log(`${j.result_count} resultados para «${q}» (todos se pueden usar en comercial; cc0 = sin nombrar a nadie):`);
  for (const s of j.results ?? []) {
    console.log(`${s.id}  ${((s.duration ?? 0) / 1000).toFixed(1).padStart(5)} s  ${`${s.license} ${s.license_version ?? ""}`.padEnd(9)}  ${s.title} (${s.source})`);
  }
} else if (orden === "bajar") {
  const [video, id, nombre] = resto;
  if (!video || !id || !nombre) throw new Error("Uso: node motor/efectos.mjs bajar <vídeo> <id o url> <nombre>");
  const dir = carpeta(video);
  let url = id, credito = `fuente: ${id} (comprueba que se puede usar en comercial)`;
  if (!/^https?:\/\//.test(id)) {
    const r = await fetch(`https://api.openverse.org/v1/audio/${id}/`, { headers: { "User-Agent": "reels-virales/1.0" }, signal: AbortSignal.timeout(30000) });
    if (!r.ok) throw new Error(`Openverse no encuentra «${id}» (${r.status}).`);
    const s = await r.json();
    url = s.url;
    credito = `«${s.title}» de ${s.creator ?? "autor desconocido"}, licencia ${s.license} ${s.license_version ?? ""}${s.license === "cc0" ? " (no hace falta nombrarlo)" : " (hay que nombrarlo al publicar)"}, ${s.foreign_landing_url}`;
  }
  const r = await fetch(url, { signal: AbortSignal.timeout(60000) });
  if (!r.ok) throw new Error(`No he podido bajar ${url} (${r.status}).`);
  const ext = TIPOS.find((e) => new URL(url).pathname.toLowerCase().endsWith(e)) ?? ".mp3";
  const destino = path.join(dir, "medios", "sonidos", `${nombre}${ext}`);
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  fs.writeFileSync(destino, Buffer.from(await r.arrayBuffer()));
  fs.appendFileSync(path.join(dir, "medios", "sonidos", "CREDITOS.md"), `- ${nombre}${ext}: ${credito}\n`);
  console.log(destino);
} else if (orden === "crear") {
  const [video, nombre, texto, seg] = resto.filter((a) => a !== "--bucle");
  if (!video || !nombre || !texto) throw new Error('Uso: node motor/efectos.mjs crear <vídeo> <nombre> "<cómo suena, en inglés>" [segundos] [--bucle]');
  const destino = path.join(carpeta(video), "medios", "sonidos", `${nombre}.mp3`);
  if (fs.existsSync(destino)) {
    console.log(`ya existe (no lo vuelvo a pagar): ${destino}. Bórralo para rehacerlo.`);
    process.exit(0);
  }
  const body = { text: texto, prompt_influence: 0.6, ...(seg ? { duration_seconds: Number(seg) } : {}), ...(resto.includes("--bucle") ? { loop: true } : {}) };
  const r = await fetch("https://api.elevenlabs.io/v1/sound-generation", { method: "POST", headers: { "xi-api-key": claveVoz(), "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(`ElevenLabs no ha hecho el sonido (${r.status}): ${(await r.text()).slice(0, 300)}`);
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  fs.writeFileSync(destino, Buffer.from(await r.arrayBuffer()));
  fs.appendFileSync(path.join(path.dirname(destino), "CREDITOS.md"), `- ${nombre}.mp3: generado con ElevenLabs («${texto}»)\n`);
  console.log(destino);
} else if (orden === "ver") {
  const [video, nombre] = resto;
  if (!video || !nombre) throw new Error("Uso: node motor/efectos.mjs ver <vídeo> <nombre>");
  const m = medir(muestras(buscarArchivo(carpeta(video), nombre)));
  console.log(`${nombre}: dura ${m.dura.toFixed(2)} s, empieza a sonar a los ${m.silencio.toFixed(2)} s, suena más fuerte a los ${m.picoT.toFixed(2)} s (${m.max.toFixed(1)} dB)`);
} else if (orden === "mezclar") {
  const dir = carpeta(resto[0]);
  const lista = JSON.parse(fs.readFileSync(path.join(dir, "efectos.json"), "utf-8"));
  const pj = path.join(dir, "palabras.json");
  const voz = fs.existsSync(pj) ? JSON.parse(fs.readFileSync(pj, "utf-8")) : null;
  const video = JSON.parse(fs.readFileSync(path.join(dir, "video.json"), "utf-8"));
  const total = video.duracion ?? voz?.duracion ?? 0;
  const salida = path.join(dir, "medios", "efectos.wav");
  if (!lista.length) {
    fs.rmSync(salida, { force: true });
    console.log("efectos.json está vacío: el vídeo va sin efectos.");
    process.exit(0);
  }
  // el volumen normal de la voz: la mediana de sus ventanas con habla
  const vozMp3 = path.join(dir, "medios", "voz.mp3");
  let vref = -20;
  if (fs.existsSync(vozMp3)) {
    const habla = medir(muestras(vozMp3)).niveles.filter((d) => d > -40).sort((a, b) => a - b);
    if (habla.length) vref = habla[Math.floor(habla.length / 2)];
  }
  const cuando = (en) => {
    if (typeof en === "number") return en;
    if (!voz) throw new Error("Para poner un sonido en una palabra hace falta la voz (palabras.json).");
    let n = 0;
    const w = voz.palabras.find((p) => normal(p.texto) === normal(en.palabra) && ++n === (en.vez ?? 1));
    if (!w) throw new Error(`efectos.json: no encuentro la palabra «${en.palabra}» (vez ${en.vez ?? 1}) en la voz.`);
    return w.inicio + (en.mas ?? 0);
  };
  const tmp = path.join(dir, "revision", "efectos");
  fs.rmSync(tmp, { recursive: true, force: true });
  fs.mkdirSync(tmp, { recursive: true });
  const pistas = [];
  lista.forEach((e, i) => {
    const t = cuando(e.en);
    const r = Math.pow(2, (e.semitonos ?? 0) / 12);
    const filtros = [
      `aresample=${SR}`,
      e.semitonos ? `asetrate=${Math.round(SR * r)},aresample=${SR},atempo=${(1 / r).toFixed(5)}` : null,
      e.limpio === false ? null : `silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.004,highpass=f=${e.graves ?? 140},equalizer=f=3200:t=q:w=1.2:g=${e.hueco ?? -3}`,
      e.dura ? `atrim=0:${e.dura}` : null,
    ].filter(Boolean).join(",");
    const limpio = path.join(tmp, `_${i}.wav`);
    ffmpeg(["-i", buscarArchivo(dir, e.sonido), "-af", filtros, "-ac", "1", limpio]);
    const m = medir(muestras(limpio));
    const ganancia = vref + (e.db ?? -10) - m.max;
    const cola = Math.min(0.12, m.dura * 0.25);
    const hecho = path.join(tmp, `${String(i + 1).padStart(2, "0")}-${path.basename(e.sonido)}.wav`);
    ffmpeg(["-i", limpio, "-af", `volume=${ganancia.toFixed(2)}dB,afade=t=out:st=${(m.dura - cola).toFixed(3)}:d=${cola.toFixed(3)}`, "-c:a", "pcm_s24le", hecho]);
    fs.rmSync(limpio);
    const parte = e.parte ?? "ataque";
    const empieza = parte === "pico" ? t - m.picoT : parte === "final" ? t - m.dura : t - 0.01;
    if (empieza < 0) console.warn(`aviso: «${e.sonido}» (${e.por ?? "sin por qué"}) empezaría antes del principio: lo adelanto a 0.`);
    pistas.push({ archivo: hecho, empieza: Math.max(0, empieza), dura: m.dura, sonido: e.sonido, por: e.por, semitonos: e.semitonos ?? 0 });
  });
  pistas.sort((a, b) => a.empieza - b.empieza);
  const fin = Math.max(total, ...pistas.map((p) => p.empieza + p.dura));
  const filtro = pistas.map((p, i) => `[${i}:a]adelay=${Math.round(p.empieza * 1000)}[a${i}]`).join(";") + ";" + pistas.map((_, i) => `[a${i}]`).join("") + `amix=inputs=${pistas.length}:normalize=0,apad=whole_dur=${fin.toFixed(3)}[fx]`;
  ffmpeg([...pistas.flatMap((p) => ["-i", p.archivo]), "-filter_complex", filtro, "-map", "[fx]", "-ac", "1", "-ar", String(SR), salida]);
  fs.writeFileSync(path.join(dir, "efectos.txt"), pistas.map((p) => `${p.empieza.toFixed(2).padStart(6)} s  ${p.sonido.padEnd(12)}  ${p.por ?? "¿por qué?"}`).join("\n") + "\n");
  // lo que conviene mirar, porque no se puede oír
  const avisos = [];
  for (const [i, e] of lista.entries()) if (!e.por) avisos.push(`el sonido ${i + 1} («${e.sonido}») no dice por qué está: si no pasa nada que lo pida, sobra`);
  for (let i = 1; i < pistas.length; i++) {
    const a = pistas[i - 1], b = pistas[i];
    if (a.sonido === b.sonido && a.semitonos === b.semitonos) avisos.push(`«${b.sonido}» suena dos veces seguidas idéntico (${a.empieza.toFixed(2)} y ${b.empieza.toFixed(2)} s): cámbiale el tono con «semitonos»`);
    if (b.empieza - a.empieza < 0.08) avisos.push(`dos sonidos casi a la vez en ${b.empieza.toFixed(2)} s: «${a.sonido}» y «${b.sonido}»`);
  }
  const lv = fs.existsSync(vozMp3) ? lufs(vozMp3) : NaN, lf = lufs(salida);
  console.log(`${pistas.length} sonidos → medios/efectos.wav (la lista con su porqué, en efectos.txt)`);
  if (Number.isFinite(lv) && Number.isFinite(lf)) console.log(`los efectos, en conjunto, quedan ${(lv - lf).toFixed(1)} dB por debajo de la voz`);
  for (const a of avisos) console.warn("aviso:", a);
} else {
  console.log("Uso: node motor/efectos.mjs buscar | bajar | crear | ver | mezclar (mira la cabecera de este archivo)");
}
