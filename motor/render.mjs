// Renderiza un vídeo de proyectos/.
//
//   node motor/render.mjs <vídeo>                      el vídeo entero → proyectos/<vídeo>/revision/<vídeo>.mp4
//   node motor/render.mjs <vídeo> --fotos 1.2,3,9.5    fotogramas sueltos (en segundos) → revision/fotos/, y una hoja
//   node motor/render.mjs <vídeo> --desde 4 --hasta 9  solo ese tramo → revision/<vídeo>-tramo.mp4
//   node motor/render.mjs <vídeo> --final              el vídeo entero → salida/<vídeo>.mp4 (y su copia en revision/)
//   opciones: --mitad (media resolución, para revisar rápido)  --cpu (sin tarjeta gráfica)  --hilos 4
//             --sin-subtitulos  --salida ruta.mp4  --crudo (sin masterizar el sonido)
//             --zonas (pinta en rojo lo que tapa Instagram, para revisar; nunca en el vídeo final)
//
// Lo que se oye sale siempre masterizado como se publica (-14 LUFS): lo que escucha el creador es lo que oirá en el
// móvil. Dibuja con la tarjeta gráfica; si un render falla o sale distinto, prueba --cpu. Un render a la vez.
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import fs from "fs";
import path from "path";
import { abrir, RAIZ } from "./lib/proyecto.mjs";
import { masterizar } from "./lib/master.mjs";
import { hojaDeFotos } from "./lib/hojas.mjs";

const args = process.argv.slice(2);
const opt = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : undefined);
const flag = (n) => args.includes(n);

const p = abrir(args[0]);
for (const a of p.avisos) console.warn("aviso:", a);
const entrada = path.join(p.dir, "video.tsx");
if (!fs.existsSync(entrada)) throw new Error(`Falta ${entrada}: ahí se dibuja el vídeo (con export default).`);
fs.mkdirSync(p.medios, { recursive: true });
const tramo = opt("--desde") !== undefined || opt("--hasta") !== undefined;
if (flag("--final") && tramo) throw new Error("--final es el vídeo entero: quita --desde y --hasta.");
if (flag("--final") && flag("--zonas")) throw new Error("--zonas es para revisar: el vídeo final va sin las marcas.");

console.log("preparando…");
const serveUrl = await bundle({
  entryPoint: path.join(RAIZ, "motor", "src", "index.ts"),
  publicDir: p.medios, // todo lo de medios/ se usa con staticFile("nombre"): la voz, los sonidos, imágenes y vídeos
  webpackOverride: (c) => ({
    ...c,
    resolve: {
      ...c.resolve,
      alias: { ...(c.resolve?.alias ?? {}), "@video": entrada, "@motor": path.join(RAIZ, "motor", "src", "api.ts") },
    },
  }),
});
const inputProps = { datos: { ...p.datos, sinSubtitulos: flag("--sin-subtitulos"), zonas: flag("--zonas") } };
// REMOTION_CHROME: otro Chrome (por ejemplo, uno que confíe en el certificado de un proxy); sin ella, el del motor
const browserExecutable = process.env.REMOTION_CHROME || null;
const composition = await selectComposition({ serveUrl, id: "video", inputProps, browserExecutable });
const chromiumOptions = flag("--cpu") ? {} : { gl: "angle" };
const scale = flag("--mitad") ? 0.5 : 1;
const revision = path.join(p.dir, "revision");
fs.mkdirSync(revision, { recursive: true });

if (opt("--fotos")) {
  const out = path.join(revision, "fotos");
  fs.mkdirSync(out, { recursive: true });
  const hechas = [];
  for (const s of opt("--fotos").split(",").map(Number)) {
    const frame = Math.min(composition.durationInFrames - 1, Math.round(s * composition.fps));
    const output = path.join(out, `t_${s.toFixed(2).padStart(6, "0")}.png`);
    await renderStill({ serveUrl, composition, inputProps, chromiumOptions, browserExecutable, frame, output, scale });
    hechas.push({ s, output });
    console.log(output);
  }
  if (hechas.length > 1) console.log(hojaDeFotos(hechas, path.join(out, "hoja.jpg")));
} else {
  const destino = opt("--salida") ? path.resolve(opt("--salida")) : path.join(revision, `${p.slug}${tramo ? "-tramo" : ""}.mp4`);
  const crudo = flag("--crudo") ? destino : path.join(revision, `_crudo-${process.pid}.mp4`);
  const frameRange = tramo
    ? [Math.round(Number(opt("--desde") ?? 0) * composition.fps), Math.min(composition.durationInFrames - 1, Math.round(Number(opt("--hasta") ?? 1e9) * composition.fps))]
    : undefined;
  const t0 = Date.now();
  await renderMedia({
    serveUrl, composition, inputProps, chromiumOptions, browserExecutable, scale, frameRange,
    outputLocation: crudo,
    codec: "h264", crf: 16, pixelFormat: "yuv420p", x264Preset: "slow",
    concurrency: Number(opt("--hilos") ?? 4),
    onProgress: ({ progress }) => process.stdout.write(`\r${Math.round(progress * 100)} %`),
  });
  console.log(`\nrenderizado en ${Math.round((Date.now() - t0) / 1000)} s`);
  if (!flag("--crudo")) {
    console.log(masterizar(crudo, destino, p.video.sonido ?? {}));
    fs.rmSync(crudo, { force: true });
  }
  console.log(destino);
  if (flag("--final")) {
    const salida = path.join(RAIZ, "salida", `${p.slug}.mp4`);
    fs.mkdirSync(path.dirname(salida), { recursive: true });
    fs.copyFileSync(destino, salida);
    console.log(salida);
  }
}
