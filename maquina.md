# La máquina

- Detrás del proxy de la sesión en la nube, el Chrome del render no confía en el certificado y no puede bajar letras de
  Google Fonts. Arreglo: Figtree se carga desde motor/letra (motor/src/letras.ts) y cada vídeo carga sus letras desde
  su medios/. render.mjs acepta REMOTION_CHROME para usar otro Chrome si hace falta.
