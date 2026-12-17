# La máquina

- 2026-12-17: Remotion lanzaba su navegador con «--no-proxy-server», y en esta sesión en la nube todo sale por HTTPS_PROXY: las letras de Google daban ERR_CERT_AUTHORITY_INVALID. Arreglo: envoltorio en node_modules/.remotion/chrome-headless-shell/linux64/chrome-headless-shell-linux64/chrome-headless-shell (el original es .real) que le pone el proxy. Si se reinstala npm, hay que rehacerlo.
