// La letra del subtítulo, Figtree (libre, OFL). Va dentro de la carpeta (motor/letra/), así el render no depende de
// descargarla: en algunas máquinas el navegador del render no llega a Google Fonts. Es variable: vale para 300–900.
// Cualquier otra que use un vídeo se carga desde ese vídeo, por ejemplo
// import { loadFont } from "@remotion/google-fonts/Inter"; const { fontFamily } = loadFont();
import figtree from "../letra/Figtree-latin.woff2";

export const cargarLetras = async () => {
  const cara = new FontFace("Figtree", `url(${figtree}) format("woff2")`, { weight: "300 900", style: "normal" });
  await cara.load();
  document.fonts.add(cara);
};
