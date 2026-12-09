// Empieza un vídeo: node motor/nuevo.mjs <nombre-corto> "<la idea, con sus palabras>"
// Crea proyectos/<nombre>/ con lo mínimo para que el motor funcione. Todo lo demás lo decides tú (COMO-SE-HACE.md).
import fs from "fs";
import path from "path";
import { RAIZ } from "./lib/proyecto.mjs";

const [slug, ...idea] = process.argv.slice(2);
if (!slug || !/^[a-z0-9-]+$/.test(slug)) throw new Error('Uso: node motor/nuevo.mjs <nombre-en-minusculas-con-guiones> "<la idea>"');
const dir = path.join(RAIZ, "proyectos", slug);
if (fs.existsSync(dir)) throw new Error(`Ya existe ${dir}.`);
fs.mkdirSync(path.join(dir, "medios"), { recursive: true });

const titulo = idea.join(" ") || slug;
// la voz de partida es la de los vídeos del creador; si preferencias.md dice otra, cámbiala aquí
const video = {
  titulo,
  voz: { id: "851ejYcv2BoNPjrkw93G", nombre: "Tony (ElevenLabs, voz de España, expresiva y rápida)", modelo: "eleven_v4", estabilidad: 0.35, similitud: 0.7, estilo: 0, velocidad: 1, pausa: 0.2 },
};
const escribe = (f, t) => fs.writeFileSync(path.join(dir, f), t);
escribe("video.json", JSON.stringify(video, null, 2) + "\n");
escribe("guion.txt", "");
escribe("notas.md", `# ${titulo}\n\nLo que se probó, lo que falló y por qué, y lo que pidió el creador, con sus palabras.\n`);
escribe(
  "video.tsx",
  `// Lo que se ve. Es tuyo: dibuja, anima y pon lo que el vídeo pida, con Remotion y React normales.
// useVoz() da f (el fotograma del vídeo) y cue("palabra") (el fotograma en que se dice), para que todo pase en su palabra.
// Lo que pongas en medios/ (imágenes, vídeos, sonidos) se usa con staticFile("nombre").
import React from "react";
import { AbsoluteFill } from "remotion";

export default function Video() {
  return <AbsoluteFill />;
}
`,
);
console.log(dir);
