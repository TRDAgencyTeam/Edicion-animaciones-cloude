// La voz del vídeo: guion.txt → medios/voz.mp3 + palabras.json (cuándo empieza y acaba cada palabra).
//
//   node motor/voz.mjs <vídeo>                      una toma entera con la voz de video.json, alineada palabra a palabra
//   node motor/voz.mjs <vídeo> --toma grabacion.m4a  una toma que ya existe (la voz del creador, por ejemplo): no se
//                                                   genera nada; se alinea con guion.txt, que tiene que decir lo mismo
//   node motor/voz.mjs <vídeo> --pausas             solo vuelve a recortar las pausas de la toma que ya hay
//
// video.json → "voz": { "id", "modelo", "estabilidad", "similitud", "estilo", "velocidad", "pausa" }.
// Una toma nunca se parchea ni se empalma (se oye): si algo suena mal, cambia la frase o la voz y hazla entera otra vez.
// "pausa": los silencios más largos que eso se acortan a eso, sin tocar ninguna palabra (sin "pausa", no se tocan).
// «[pausa 2.5]» en guion.txt deja ese silencio justo ahí (para que quien mira haga algo): no se dice, se pone al recortar.
// La toma sin tocar queda en voz.cruda.mp3 y palabras.crudas.json.
import fs from "fs";
import path from "path";
import { spawnSync } from "child_process";
import { carpeta, claveVoz, leerGuion, normal } from "./lib/proyecto.mjs";

const args = process.argv.slice(2);
const dir = carpeta(args[0]);
const video = JSON.parse(fs.readFileSync(path.join(dir, "video.json"), "utf-8"));
const v = { modelo: "eleven_multilingual_v2", estabilidad: 0.5, similitud: 0.8, estilo: 0, velocidad: 1, ...(video.voz ?? {}) };
const API = "https://api.elevenlabs.io/v1";
const duracion = (f) => parseFloat(spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], { encoding: "utf-8" }).stdout);

async function hablar(texto) {
  if (!v.id) throw new Error('Falta la voz en video.json: "voz": { "id": "..." }.');
  const body = JSON.stringify({ text: texto, model_id: v.modelo, voice_settings: { stability: v.estabilidad, similarity_boost: v.similitud, style: v.estilo, speed: v.velocidad, use_speaker_boost: true } });
  for (const formato of ["mp3_44100_192", "mp3_44100_128"]) {
    const r = await fetch(`${API}/text-to-speech/${v.id}?output_format=${formato}`, { method: "POST", headers: { "xi-api-key": claveVoz(), "Content-Type": "application/json" }, body });
    if (r.ok) return Buffer.from(await r.arrayBuffer());
    const msg = await r.text();
    if (!(r.status === 403 && msg.includes("output_format"))) throw new Error(`ElevenLabs no ha hecho la voz (${r.status}): ${msg.slice(0, 300)}`);
  }
}

/** cuándo se dice cada palabra: alineación forzada de ElevenLabs (audio + texto → palabras con su tiempo) */
async function alinear(mp3, texto) {
  const form = new FormData();
  form.append("file", new Blob([fs.readFileSync(mp3)], { type: "audio/mpeg" }), "voz.mp3");
  form.append("text", texto);
  const r = await fetch(`${API}/forced-alignment`, { method: "POST", headers: { "xi-api-key": claveVoz() }, body: form });
  if (!r.ok) throw new Error(`ElevenLabs no ha alineado la voz (${r.status}): ${(await r.text()).slice(0, 300)}`);
  const out = await r.json();
  return out.words.filter((w) => normal(w.text)).map((w) => ({ texto: w.text.trim(), inicio: w.start, fin: w.end }));
}

/**
 * acorta los silencios largos por la mitad, sin tocar las palabras, y alarga a su medida los que lleva «[pausa]» en el
 * guion; devuelve las palabras con sus tiempos nuevos
 */
function recortar(cruda, salida, palabras, pausa, esperas = {}) {
  const total = duracion(cruda);
  const tramos = []; // [desde, hasta] del audio que se queda, o ["silencio", segundos] que se añade
  let desde = 0, quitado = 0;
  const nuevas = palabras.map((p) => ({ ...p }));
  for (let i = 1; i < palabras.length; i++) {
    const a = palabras[i - 1].fin, b = palabras[i].inicio, hueco = b - a;
    const quiero = esperas[i - 1] ?? (pausa != null && hueco > pausa + 0.02 ? pausa : null);
    if (quiero != null && Math.abs(quiero - hueco) > 0.02) {
      if (quiero < hueco) {
        tramos.push([desde, a + quiero / 2]);
        desde = b - quiero / 2;
      } else {
        tramos.push([desde, (a + b) / 2], ["silencio", quiero - hueco]);
        desde = (a + b) / 2;
      }
      quitado += hueco - quiero;
    }
    nuevas[i].inicio = palabras[i].inicio - quitado;
    nuevas[i].fin = palabras[i].fin - quitado;
  }
  tramos.push([desde, total]);
  // cada trozo con un fundido de 4 ms en sus bordes, para que no suene un clic en el corte; el silencio, del mismo formato
  const f = tramos.map(([x, y], k) => x === "silencio"
    ? `[0:a]atrim=0:0.01,asetpts=PTS-STARTPTS,volume=0,apad=whole_dur=${y.toFixed(4)}[t${k}]`
    : `[0:a]atrim=${x.toFixed(4)}:${y.toFixed(4)},asetpts=PTS-STARTPTS,afade=t=in:d=0.004,afade=t=out:st=${Math.max(0, y - x - 0.004).toFixed(4)}:d=0.004[t${k}]`).join(";");
  const cat = `${tramos.map((_, k) => `[t${k}]`).join("")}concat=n=${tramos.length}:v=0:a=1[out]`;
  const r = spawnSync("ffmpeg", ["-v", "error", "-y", "-i", cruda, "-filter_complex", `${f};${cat}`, "-map", "[out]", "-c:a", "libmp3lame", "-b:a", "320k", salida], { encoding: "utf-8" });
  if (r.status !== 0) throw new Error(`ffmpeg no ha podido recortar las pausas: ${r.stderr}`);
  return { palabras: nuevas, duracion: duracion(salida) };
}

const cruda = path.join(dir, "voz.cruda.mp3");
const crudaJson = path.join(dir, "palabras.crudas.json");
const { texto: guion, esperas } = leerGuion(dir);
if (!guion) throw new Error(`guion.txt está vacío en ${dir}.`);
const toma = args.includes("--toma") ? path.resolve(args[args.indexOf("--toma") + 1] ?? "") : undefined;
if (!args.includes("--pausas")) {
  if (toma) {
    if (!fs.existsSync(toma)) throw new Error(`No encuentro la toma ${toma}.`);
    const r = spawnSync("ffmpeg", ["-v", "error", "-y", "-i", toma, "-vn", "-ar", "44100", "-c:a", "libmp3lame", "-b:a", "320k", cruda], { encoding: "utf-8" });
    if (r.status !== 0) throw new Error(`ffmpeg no ha podido leer la toma: ${r.stderr}`);
  } else {
    console.log("haciendo la voz…");
    fs.writeFileSync(cruda, await hablar(guion));
  }
  console.log("alineando palabra a palabra…");
  const palabras = await alinear(cruda, guion);
  fs.writeFileSync(crudaJson, JSON.stringify({ duracion: duracion(cruda), palabras }, null, 1));
  // a veces el modelo se come la última frase: si la alineación acaba mucho antes que el audio, avisar
  const ult = palabras[palabras.length - 1], dur = duracion(cruda);
  if (ult.fin > dur + 0.05 || dur - ult.fin > 1.5) console.warn(`aviso: la última palabra («${ult.texto}») acaba en ${ult.fin.toFixed(2)} s y la toma dura ${dur.toFixed(2)} s: escucha el final con escuchar.mjs, puede faltar una frase.`);
}
const base = JSON.parse(fs.readFileSync(crudaJson, "utf-8"));
fs.mkdirSync(path.join(dir, "medios"), { recursive: true });
const { palabras, duracion: d } = recortar(cruda, path.join(dir, "medios", "voz.mp3"), base.palabras, v.pausa, esperas);
fs.writeFileSync(path.join(dir, "palabras.json"), JSON.stringify({ duracion: d, palabras }, null, 1));
console.log(`medios/voz.mp3: ${d.toFixed(1)} s, ${palabras.length} palabras${v.pausa != null ? ` (silencios a ${v.pausa} s como mucho)` : ""}. Compruébala con escuchar.mjs antes de seguir.`);
