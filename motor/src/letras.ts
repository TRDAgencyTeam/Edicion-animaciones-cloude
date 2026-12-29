// La letra del subtítulo, Figtree (libre, OFL). Va incluida en la carpeta para que el render no dependa de internet.
// Cualquier otra que use un vídeo se carga desde ese vídeo, por ejemplo
// import { loadFont } from "@remotion/google-fonts/Inter"; const { fontFamily } = loadFont();
import figtree from "./letras-locales/figtree-latin.woff2";

export const cargarLetras = async () => {
  // es una letra variable: un solo archivo sirve para todos los grosores
  const letra = await new FontFace("Figtree", `url(${figtree})`, { weight: "300 900", style: "normal" }).load();
  document.fonts.add(letra);
};
