# La máquina

- 2026-12-15 · Máquina en la nube: el Chrome de Remotion arranca con `--no-proxy-server`/`--proxy-server=direct://` y aquí
  la red solo sale por el proxy de la sesión, así que no cargaba las letras de Google (ERR_CERT_AUTHORITY_INVALID).
  Arreglo: `node_modules/.remotion/chrome-headless-shell/linux64/chrome-headless-shell-linux64/chrome-headless-shell`
  es ahora un lanzador que quita esos flags y pone `--proxy-server=$HTTPS_PROXY`; el binario original es
  `chrome-headless-shell.remotion`. Si se reinstala node_modules, hay que repetirlo.
