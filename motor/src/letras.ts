// La letra del subtítulo, Figtree (libre, OFL), desde node_modules/@fontsource/figtree: sin red, así el render no
// depende de Google Fonts (en máquinas con proxy el Chrome de Remotion no podía bajarla). Pesos 400 a 900.
// Cualquier otra letra que use un vídeo se carga desde ese vídeo.
import w400 from "@fontsource/figtree/files/figtree-latin-400-normal.woff2";
import w700 from "@fontsource/figtree/files/figtree-latin-700-normal.woff2";
import w800 from "@fontsource/figtree/files/figtree-latin-800-normal.woff2";
import w900 from "@fontsource/figtree/files/figtree-latin-900-normal.woff2";

const pesos: [string, string][] = [["400", w400], ["700", w700], ["800", w800], ["900", w900]];

export const cargarLetras = async () => {
  await Promise.all(
    pesos.map(async ([peso, url]) => {
      const f = new FontFace("Figtree", `url(${url}) format("woff2")`, { weight: peso, style: "normal" });
      await f.load();
      document.fonts.add(f);
    }),
  );
};
