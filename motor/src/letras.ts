// La letra del subtítulo, Figtree (libre, OFL), desde motor/letra: sin red, para que el render no dependa de Google
// Fonts (detrás de algunos proxys el navegador del render no llega). Cualquier otra que use un vídeo se carga desde ese
// vídeo (con FontFace y un archivo de su medios/, o con @remotion/google-fonts si el navegador tiene red).
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import figtreeBold from "../letra/Figtree-Bold.ttf";

export const cargarLetras = async () => {
  const cara = new FontFace("Figtree", `url(${figtreeBold})`, { weight: "400 800" });
  await cara.load();
  document.fonts.add(cara);
};
