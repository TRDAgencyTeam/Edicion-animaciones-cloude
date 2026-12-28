# Esta máquina (sesión en la nube)

- Remotion abre su Chrome con `--no-proxy-server`, y aquí sin el proxy no baja Figtree
  (ERR_CERT_AUTHORITY_INVALID). Arreglo: en `node_modules/.remotion/…/chrome-headless-shell`, un script que abre el
  navegador ya instalado, `/opt/pw-browsers/chromium_headless_shell`, con el proxy puesto (`$HTTPS_PROXY`). Se rehace si se reinstala node_modules.
