# La máquina

- 2026-12-22 (sesión en la nube): el navegador del render no acepta el certificado del proxy de salida, así que
  Google Fonts falla (ERR_CERT_AUTHORITY_INVALID). Arreglo: `motor/src/letras.ts` carga Figtree desde `motor/letra/` (sin red) y no tumba el render si no
  carga, y los vídeos cargan sus letras desde `medios/letra/`.
