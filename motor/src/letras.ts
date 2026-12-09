// La letra del subtítulo, Figtree (libre, OFL). Cualquier otra que use un vídeo se carga desde ese vídeo, por ejemplo
// import { loadFont } from "@remotion/google-fonts/Inter"; const { fontFamily } = loadFont();
import { loadFont } from "@remotion/google-fonts/Figtree";

export const cargarLetras = () => loadFont("normal", { weights: ["400", "700", "800"], subsets: ["latin"] }).waitUntilDone();
