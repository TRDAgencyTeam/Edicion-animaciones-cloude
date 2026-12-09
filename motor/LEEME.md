# El motor

Hace el vídeo de una carpeta de `proyectos/`. Está escrito sobre Remotion (React): lo que se ve lo dibuja el
`video.tsx` de cada vídeo con React, SVG, CSS, canvas o lo que haga falta, y el motor le da el reloj de la voz, el
subtítulo, el sonido y el render. Es poco a propósito: todo lo de un vídeo lo decide su `video.tsx`.

## La carpeta de un vídeo (`proyectos/<nombre>/`)

```
video.json        la voz, el tamaño (si no es 1080×1920 a 60 fps), el subtítulo, el master del sonido, la duración
guion.txt         lo que dice la voz («[pausa 2]» deja 2 s de silencio ahí, para que quien mira haga algo)
subtitulos.txt    cómo se parte el subtítulo: un bloque por línea, *clave*, «/» para partir la línea (opcional)
video.tsx         lo que se ve (export default)
medios/           lo que usa el vídeo: voz.mp3 (lo escribe voz.mjs), sonidos/, imágenes, vídeos → staticFile("…")
palabras.json     cuándo empieza y acaba cada palabra (lo escribe voz.mjs)
efectos.json      los efectos de sonido, con su porqué (efectos.mjs los mezcla en medios/efectos.wav)
notas.md          lo que se probó, lo que falló y lo que pidió el creador
revision/         renders, fotogramas y hojas para revisar
```

## Lo que usa `video.tsx`

```tsx
import { useVoz } from "@motor";
import { AbsoluteFill, Img, OffthreadVideo, staticFile, interpolate, spring } from "remotion";

export default function Video() {
  const { f, fps, cue } = useVoz();      // f: fotograma del vídeo entero; cue("palabra"): cuándo se dice
  const entra = spring({ frame: f - cue("Uber"), fps });
  ...
}
```

- `useVoz()` da `f` (el fotograma del vídeo entero, también dentro de una `<Sequence>`), `t` (segundos), `fps`,
  `frames`, `palabras` (cada una con `f`, `fe` y su texto) y `cue(palabra, vez, desde)` / `cueFin(...)`. Las palabras se
  comparan sin tildes, mayúsculas ni signos.
- Lo demás es Remotion: `interpolate`, `spring`, `Easing`, `<Sequence>`, `<Img>`, `<OffthreadVideo>`, `<Audio>`. Si
  hace falta otro paquete (`@remotion/three`, `@remotion/transitions`, `three`...), se instala con npm en esta carpeta.
- El subtítulo lo pone el motor encima de todo. Se ajusta en `video.json` → `"subtitulo": { "arriba": 1400, "borde":
  true, "tinta": "#111", ... }` (los nombres están en `src/Subtitulo.tsx`), o se quita con `"subtitulo": false` y se
  dibuja otro desde el vídeo (también se puede importar `Subtitulo` y ponerlo donde quieras).
- Otra letra se carga desde el vídeo (`@remotion/google-fonts/...`). Figtree ya viene cargada.
- `ZONAS` (de `@motor`) dice lo que tapa Instagram: por encima de y 270, por debajo de y 1440 y la columna de
  botones (x > 950 desde y 1050). `render.mjs --zonas` lo pinta en rojo encima, solo para revisar.

## Por dentro

- `src/voz.ts`: el reloj (cuándo se dice cada palabra y cuándo vive cada bloque del subtítulo).
- `src/Subtitulo.tsx`: el subtítulo palabra a palabra, con la clave seleccionada.
- `src/Video.tsx`, `src/Raiz.tsx`, `src/index.ts`: la composición.
- `lib/proyecto.mjs`: abre la carpeta del vídeo y junta el subtítulo con la voz (si no encajan, dice dónde).
- `lib/master.mjs`: el master del sonido (-14 LUFS). `lib/hojas.mjs`: las hojas de revisión.
- `render.mjs` empaqueta el motor con el `video.tsx` del vídeo (el nombre `@video` apunta a él) y renderiza con la
  tarjeta gráfica (`--cpu` para no usarla). La carpeta `medios/` del vídeo es la pública: `staticFile("x")` es
  `medios/x`.
- `voz.mjs` y `escuchar.mjs` usan ElevenLabs (voz, tiempo de cada palabra, voz a texto); `efectos.mjs`, Openverse y
  ElevenLabs para los sonidos.

Si mejoras el motor, dilo y apúntalo.
