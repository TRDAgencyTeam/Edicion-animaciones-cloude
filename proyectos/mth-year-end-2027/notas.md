# Mauricio Total Health: agradecimiento de fin de año (Year-End & 2027)

Lo que se probó, lo que falló y por qué, y lo que pidió el creador, con sus palabras.

- ClickUp 1dfjxwvda65. Guion: pestaña 6 del documento «GUIONES MTH - DICIEMBRE». Referencia: reel navideño de Dental Avenue.
- Material real: Scene_1, 2 y 3 (4K vertical, 24 fps), una sola persona. No es el guion: es un saludo de fiestas.
- `cortes.json` manda en imagen y sonido. Se une el final de la toma 1 («…to all our patients») con la 2 («who entrusted
  us…») para no repetir la frase. La frase del final de la toma 2 («that's why we want to thank…») no se usa.
- PENDIENTE de que lo decida el creador: se quitó «Merry Christmas and» de la toma 3 porque se entrega el 29 de
  diciembre. Para recuperarlo: último tramo en el fotograma 98 y no en el 128, y rehacer voz, palabras y subtítulo.
- El cierre «Here's to a wonderful 2027 · Orlando · Kissimmee · Melbourne» sale del guion; nadie lo dice en las tomas.
- Sin música. Falló: letra fina con borde sobre la blusa blanca (ahora siempre negrita) y un color demasiado cálido.
- `medios/toma1-3.mp4` no van en git: se rehacen de los originales con ffmpeg (1620×2880, eq=contrast=1.05:
  brightness=0.015:saturation=1.04). `montar-voz.py` monta la voz con el sonido original.

## Segunda versión, lo que pidió el creador
«deja los subtitulos sin contorno de linea, coloca musica navideña, corta el final en thank you ya que se queda unos
segundo en silencio, y el final donde esta el fondo azul, hazlo mas llamtivo esta muy plano»
- Subtítulo sin contorno: sombra difusa y un velo suave detrás, porque la blusa es blanca.
- Música: «We Wish You a Merry Christmas», caja de música, CC0 (medios/sonidos/CREDITOS.md). Se monta con montar-musica.sh.
- La última toma acaba al terminar «you». El cierre (cierre.tsx) rueda de 2026 a 2027 con confeti.
- «Merry Christmas»: preguntado, sin respuesta; sigue fuera.

## Opciones de música que pidió el creador (revision/opcion-*.mp4)
Las tres de Kevin MacLeod (incompetech.com), CC BY 4.0: hay que nombrarlo al publicar. Trozo de 18,1 s y volumen con voz/cierre:
1. «We Wish You a Merry Christmas», orquesta: desde 109,71 s (0,17 / 1,0).
2. «Jingle Bells» (USUAN1100889), piano y vientos: desde 118,81 s (0,24 / 1,4).
3. «Oh, Christmas Tree», jazz suave: desde 22,7 s (0,27 / 1,5).
Descartada «Deck the Halls A»: silencios largos.

El creador eligió la opción 3 («deja la ultima pero bajale a la musica un tris»): 3 dB menos. Final en salida/.
