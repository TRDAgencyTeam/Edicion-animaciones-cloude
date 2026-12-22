// La letra del subtítulo, Figtree (libre, OFL), desde motor/letra: sin red. Cualquier otra que use un vídeo se carga
// desde ese vídeo (con @remotion/google-fonts si el navegador del render llega a Google Fonts, o desde medios/).
// Antes se cargaba de Google Fonts; en máquinas donde el navegador del render no acepta el proxy, eso tumbaba el render.
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import figtree from "../letra/Figtree-Bold.ttf";

export const cargarLetras = () =>
  new FontFace("Figtree", `url(${figtree})`, { weight: "400 900" })
    .load()
    .then((ff) => {
      document.fonts.add(ff);
    })
    .catch((e) => console.warn(`Figtree no se ha podido cargar (${e}); sigo sin ella.`));
