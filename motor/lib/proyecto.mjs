// Abre la carpeta de un vídeo y prepara lo que el motor le pasa a su video.tsx: las palabras de la voz con su tiempo,
// los bloques del subtítulo y los ajustes de video.json. Si algo no encaja, lo dice claro y con el sitio exacto.
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

export const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

/** «uber», «proyectos/uber» o una ruta → la carpeta del vídeo */
export function carpeta(arg) {
  if (!arg) throw new Error("Falta el vídeo: por ejemplo «node motor/render.mjs mi-video».");
  const cands = [path.resolve(arg), path.join(RAIZ, arg), path.join(RAIZ, "proyectos", arg)];
  const dir = cands.find((d) => fs.existsSync(path.join(d, "video.json")));
  if (!dir) throw new Error(`No encuentro el vídeo «${arg}»: busco una carpeta con video.json en proyectos/.`);
  return dir;
}

/** las palabras se comparan sin tildes, mayúsculas ni signos */
export const normal = (s) => String(s).toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");

/**
 * guion.txt → lo que dice la voz y sus esperas. «[pausa 2.5]» es un silencio de 2,5 s en ese sitio, para que quien mira
 * tenga tiempo de hacer algo: no se dice ni se alinea, y voz.mjs lo pone al recortar las pausas.
 */
export function leerGuion(dir) {
  const crudo = fs.readFileSync(path.join(dir, "guion.txt"), "utf-8");
  const esperas = {}; // n.º de la palabra tras la que va el silencio → segundos
  let texto = "", desde = 0, n = 0;
  for (const m of crudo.matchAll(/\[pausa\s+(\d+(?:[.,]\d+)?)\s*s?\]/gi)) {
    const antes = crudo.slice(desde, m.index);
    n += antes.split(/\s+/).filter((t) => normal(t)).length;
    if (n > 0) esperas[n - 1] = parseFloat(m[1].replace(",", "."));
    texto += antes + " ";
    desde = m.index + m[0].length;
  }
  texto += crudo.slice(desde);
  return { texto: texto.replace(/\s+/g, " ").trim(), esperas };
}
const esIcono = (t) => !/[\p{L}\p{N}]/u.test(t) && /\p{Extended_Pictographic}/u.test(t);
const esClave = (t) => /^[^\p{L}\p{N}*]*\*[^*]+\*[^\p{L}\p{N}*]*$/u.test(t);

/**
 * subtitulos.txt: cada línea es un bloque del subtítulo; *palabra* es su clave; «/» parte el bloque en dos líneas; un
 * emoji va pegado a la palabra siguiente; las líneas que empiezan por // o # no cuentan.
 */
export function leerSubtitulos(texto) {
  const bloques = [];
  for (const [n, raw] of texto.split(/\r?\n/).entries()) {
    const linea = raw.trim();
    if (!linea || linea.startsWith("//") || linea.startsWith("#")) continue;
    const tokens = [];
    let icono = null, salto = false;
    for (const t of linea.split(/\s+/)) {
      if (t === "/") { salto = true; continue; }
      if (esIcono(t)) { icono = t; continue; }
      const texto = t.replace(/\*/g, "");
      if (!normal(texto)) continue; // un signo suelto («—») no es una palabra
      tokens.push({ texto, clave: esClave(t), icono, salto });
      icono = null;
      salto = false;
    }
    if (tokens.length) bloques.push({ tokens, linea: n + 1 });
  }
  return bloques;
}

/** junta los bloques del subtítulo con las palabras de la voz, en orden */
export function juntar(bloquesTxt, palabras) {
  const out = palabras.map((p) => ({ texto: p.texto, inicio: p.inicio, fin: p.fin, clave: false, icono: null }));
  const bloques = [];
  let i = 0;
  for (const b of bloquesTxt) {
    const idx = [];
    let salto;
    for (const t of b.tokens) {
      const p = out[i];
      if (!p) throw new Error(`subtitulos.txt, línea ${b.linea}: «${t.texto}» sobra; la voz ya ha terminado.`);
      if (normal(p.texto) !== normal(t.texto)) {
        throw new Error(`subtitulos.txt, línea ${b.linea}: pone «${t.texto}» pero la voz dice «${p.texto}» (palabra ${i} de palabras.json). El subtítulo tiene que decir lo mismo que la voz.`);
      }
      // el texto que se ve es el del subtítulo (con sus signos); el tiempo, el de la voz
      p.texto = t.texto;
      p.clave = t.clave;
      p.icono = t.icono;
      if (t.salto) salto = i;
      idx.push(i++);
    }
    bloques.push({ palabras: idx, ...(salto !== undefined ? { salto } : {}) });
  }
  if (i < out.length) throw new Error(`subtitulos.txt se acaba en la palabra ${i}, pero la voz sigue: «${out.slice(i, i + 6).map((p) => p.texto).join(" ")}…».`);
  return { palabras: out, bloques };
}

/** sin subtitulos.txt: un bloque por trozo de frase, cortado en cada signo o cada pocas palabras, sin palabra clave */
export function bloquesSolos(palabras, max = 5) {
  const bloques = [];
  let actual = [];
  palabras.forEach((p, i) => {
    actual.push(i);
    if (/[.,;:!?…»"]$/.test(p.texto) || actual.length >= max) {
      bloques.push({ palabras: actual });
      actual = [];
    }
  });
  if (actual.length) bloques.push({ palabras: actual });
  return bloques;
}

/** todo lo del vídeo, listo para el motor */
export function abrir(arg) {
  const dir = carpeta(arg);
  const slug = path.basename(dir);
  const video = JSON.parse(fs.readFileSync(path.join(dir, "video.json"), "utf-8"));
  const medios = path.join(dir, "medios");
  const avisos = [];
  let palabras = [], bloques = [], duracionVoz = 0;
  const pj = path.join(dir, "palabras.json");
  if (fs.existsSync(pj)) {
    const voz = JSON.parse(fs.readFileSync(pj, "utf-8"));
    duracionVoz = voz.duracion;
    const st = path.join(dir, "subtitulos.txt");
    const escritos = fs.existsSync(st) ? leerSubtitulos(fs.readFileSync(st, "utf-8")) : [];
    if (escritos.length) ({ palabras, bloques } = juntar(escritos, voz.palabras));
    else {
      palabras = voz.palabras.map((p) => ({ texto: p.texto, inicio: p.inicio, fin: p.fin, clave: false, icono: null }));
      bloques = bloquesSolos(palabras);
      avisos.push("no hay subtitulos.txt: el subtítulo se parte solo y sin palabra clave");
    }
  } else {
    avisos.push(`todavía no hay voz («node motor/voz.mjs ${slug}»): el vídeo dura lo que diga video.json («duracion») o 10 s`);
  }
  const hay = (f) => fs.existsSync(path.join(medios, f));
  const datos = {
    slug,
    fps: video.fps ?? 60,
    ancho: video.ancho ?? 1080,
    alto: video.alto ?? 1920,
    duracion: video.duracion ?? (duracionVoz || 10),
    voz: hay("voz.mp3") ? "voz.mp3" : null,
    efectos: hay("efectos.wav") ? "efectos.wav" : null,
    adelanto: video.adelanto ?? 0.08,
    palabras,
    bloques,
    subtitulo: video.subtitulo === false ? false : (video.subtitulo ?? {}),
  };
  return { dir, slug, video, medios, datos, avisos };
}

/** la clave de ElevenLabs: de ELEVENLABS_API_KEY o de .env.local (nunca se escribe ni se enseña) */
export function claveVoz() {
  let k = process.env.ELEVENLABS_API_KEY ?? "";
  const env = path.join(RAIZ, ".env.local");
  if (!k && fs.existsSync(env)) {
    const linea = fs.readFileSync(env, "utf-8").split(/\r?\n/).find((l) => l.startsWith("ELEVENLABS_API_KEY=")) ?? "";
    k = linea.split("=").slice(1).join("=").trim().replace(/^["']|["']$/g, "");
  }
  if (!k) throw new Error("No hay clave de ElevenLabs: «node motor/clave.mjs» abre una página para pegarla (nunca en el chat).");
  return k;
}
