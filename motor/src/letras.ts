// La letra del subtítulo, Figtree (libre, OFL), desde motor/letra/: así no depende de la red al renderizar. Cualquier
// otra que use un vídeo se carga desde ese vídeo (de medios/, con FontFace, o de @remotion/google-fonts si hay red).
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import figtree from "../letra/Figtree-Bold.ttf";

export const cargarLetras = async () => {
  const ff = new FontFace("Figtree", `url(${figtree})`, { weight: "400 900" });
  await ff.load();
  document.fonts.add(ff);
};
