# Esta máquina (sesión en la nube)

- El navegador del render no puede bajar letras de Google (certificado de la red). Arreglo: las letras Figtree de
  `node_modules/@remotion/google-fonts/dist/**/Figtree.*js` se cambian por su archivo en base64, bajado con curl. Se
  pierde con cada `npm install`: hay que repetirlo.
- Sin tarjeta gráfica: el 3D se dibuja con el procesador, despacio.
- WebGL sin tarjeta: el `chrome-headless-shell` de `node_modules/.remotion/...` es un envoltorio que añade
  `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader` y llama al original (`.original`).
