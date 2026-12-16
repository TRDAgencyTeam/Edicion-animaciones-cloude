// La letra del subtítulo, Figtree (libre, OFL), en local (@fontsource/figtree): así el render no depende de bajarla de
// Google Fonts, que falla sin red o detrás de un proxy que el navegador del render no atraviesa. Cualquier otra letra que
// use un vídeo se carga desde ese vídeo (mejor desde sus medios/, en local).
import f400 from "@fontsource/figtree/files/figtree-latin-400-normal.woff2";
import f700 from "@fontsource/figtree/files/figtree-latin-700-normal.woff2";
import f800 from "@fontsource/figtree/files/figtree-latin-800-normal.woff2";

const pesos: [string, string][] = [["400", f400], ["700", f700], ["800", f800]];

export const cargarLetras = () =>
  Promise.all(
    pesos.map(async ([w, url]) => {
      const ff = new FontFace("Figtree", `url(${url}) format("woff2")`, { weight: w });
      document.fonts.add(await ff.load());
    }),
  ).then(() => undefined);
