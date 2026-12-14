# La máquina

- 2026-12-14 · En este equipo en la nube, el Chrome del render no se fía del certificado del proxy y no podía bajar
  letras de Google Fonts (ERR_CERT_AUTHORITY_INVALID). Arreglo: `motor/src/letras.ts` carga Figtree desde
  `motor/letra/Figtree-Bold.ttf`, sin red. Las letras de cada vídeo, en su `medios/` y con FontFace.
