# La máquina

- Entorno en la nube con proxy HTTPS: el Chrome de Remotion no confiaba en el certificado del proxy y no podía bajar
  Figtree de Google Fonts (ERR_CERT_AUTHORITY_INVALID). Arreglo: `motor/src/letras.ts` carga Figtree desde el paquete
  `@fontsource/figtree` (instalado con npm), sin red.
