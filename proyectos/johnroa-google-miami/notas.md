# John Roa — Los fundadores de Google acaban de comprar en Miami

Tarea ClickUp: https://app.clickup.com/t/1dfjxwv9x2w · guion: Google Doc, pestaña 9 · bruto: Drive «Los-dos-fundadores-de-20261211-133527.mov» (89 s, un plano fijo).

## Corte limpio (revision/corte-limpio.mp4, ~69 s)
- Quitadas pausas, «se mudó,» repetido y el «señores,» antes de «Florida».
- John dice «cientos de MILES de millones» (falso; el guion dice «cientos de millones»): cortado «de miles» → «cientos de millones».
- Cada corte alterna plano abierto / plano cerrado (crop 1.4x) para que no se note el salto.
## Pendiente
- B-roll (aéreas Coconut Grove/Miami Beach, fotos Page/Brin, oficinas Google Brickell, grúas, California vs Florida) y textos en pantalla.
- «Florida, vas a tener cero impuesto…» queda algo raro gramaticalmente; se puede tapar con el gráfico.

## Versión 1 (salida/johnroa-google-miami.mp4, 69,8 s)
- Marca de John (Brand Hub TRD): rojo #B91E23, granate #720E10, gris #7E9297, azul noche #042B3F.
- Letras: Poppins + Playfair Display (una de las combinaciones de Mauro), en medios/letras/.
- B-roll de Freepik (stock, licencia premium): Brickell (2 clips), Venetian Islands, canal de Miami Beach, grúas en Miami.
  No hay clip de Coconut Grove como tal: el pin lo nombra sobre el canal de Miami Beach.
- Sin fotos de Page y Brin: van fichas con su nombre (mejor que usar fotos de personas reales sin licencia).
- Apertura en Brickell (el bruto empieza con John andando hacia la silla, con la silla vacía).
- Gráficos en código: título del gancho, fichas, pines, ×1→×4 de oficinas, Palantir/Citadel/Google, línea del mercado,
  California vs Florida (0 %), «Decisión financiera > Lifestyle», CTA «Comenta BRICKELL».
- Sin efectos de sonido ni música todavía.

## v2 (feedback de Alex)

- Corte nuevo a 1.10x sin silencios (57,3 s). Silencios largos quitados en «y justo después / la compañía» y «¿por qué todos miran hacia acá?».
- Portada (fotograma 0): Brickell + GOOGLE gigante + recortes de Page y Brin + John recortado. Es la portada de IG.
- Gráficos siempre detrás de John: recorte con MediaPipe (selfie_multiclass), `medios/john_recorte.webm` con alfa.
- Palantir: mapa de EE. UU. con vuelo Denver → Miami (sede global, anunciado feb. 2026, Aventura).
- Citadel: torre de 54 plantas que crece, contador a 314 m, 1201 Brickell Bay Dr, Foster + Partners.
- California/Florida: mapa animado, CA roja «hasta 13,3 %», billetes volando a FL, «0 %» gigante.
- «Es una decisión financiera»: fondo rojo, zoom, la música se corta y entra el golpe.
- Música y SFX añadidos. Márgenes de IG respetados (contenido entre y 285 y 1440; x < 950 abajo).
- Retoques tras revisar fotogramas: COINCIDENCIA y YA LO HEMOS VISTO más pequeños (se salían); DENVER→MIAMI subido bajo el título (chocaba con el subtítulo).

## Créditos que hay que poner en la descripción

- Foto de Larry Page: «Larry Page in the European Parliament, 17.06.2009», Wikimedia Commons, CC BY 2.0.
- Foto de Sergey Brin: «Sergey Brin Ted 2010», Wikimedia Commons, CC BY 2.0.
- Música: «Hip-Hop 1», Deff Syndicate (Jamendo), CC BY 3.0.
- SFX: whoosh de tyops (CC BY 4.0) y pop de elmasmalo1 (CC BY 3.0), de Freesound. El resto está en `medios/sonidos/CREDITOS.md`.
- Vídeo de archivo: Freepik (premium).

## Lo que falló

- Los créditos de ElevenLabs se acabaron, así que la transcripción por palabras salió de la v1, recalculada con los cortes y el 1.1x.
- Freepik solo tenía 6 créditos: no alcanzaba para música con IA, así que la música es de Jamendo.

## v3 (feedback de Alex, 16-12)

- «a John le falta una parte»: el recorte de MediaPipe se comía la manga y metía la silla. Rehecho con Robust Video
  Matting (ONNX, mobilenetv3, downsample 0,4), unos 5 fotogramas/s en CPU. Brazo completo y sin silla. Portada
  rehecha con el mismo recorte.
- «el fotograma 0 es literalmente el fotograma 0»: la portada solo existe en f=0. Desde f=1, gancho animado:
  - golpe de cámara y empuje continuo;
  - título que entra línea a línea;
  - GOOGLE en contorno que se desliza;
  - Larry y Sergey entran volando;
  - John entra andando, recortado delante del fondo de Brickell.
- La cámara respira siempre (zoom y deriva suaves) y los textos gigantes crecen despacio: nunca hay un fotograma quieto.
- «el rojo está muuuuy rojo»: fondo rojo al 62 % de opacidad, con la ventana visible detrás.
- «cuidar las márgenes del texto»: los textos gigantes caben en 720 px estimados (DECISIÓN se salía).
- «mucho espacio vacío»: «es una / DECISIÓN / FINANCIERA» apilado más abajo y John más grande (solo John hace el zoom, no
  los textos).
- Subtítulos que tapaban «Larry Page / Sergey Brin»: las pegatinas suben y «$ CIENTOS DE MILLONES» baja.
- CAPITAL entra con «Quiere» (había un segundo vacío) y se quita «en el centro financiero», que repetía el subtítulo.
