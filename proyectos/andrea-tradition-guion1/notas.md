# AndreaHidalgo_Tradition_Guion 1: Andrea a cámara, casas en Port St. Lucie frente a precios de Miami

Lo que se probó, lo que falló y por qué, y lo que pidió el creador, con sus palabras.

## Encargo (ClickUp: AndreaHidalgo_Tradition_Guion 1)
Grabado: Andrea a cámara + apoyos MG. 9:16 y 1:1, ~80-90 s. Título superior fijo:
«¿Buscas casa en el sur de Florida, pero los precios de Miami te limitan?»
CTA a mitad (E2) y al final, sin tarjeta extra ni datos de contacto. Mayúscula inicial en títulos.
Entrega: AndreaHidalgo_Tradition_Guion 1_v1.mp4 (carpeta Tradition en Drive).

## Material (medios/crudo)
- camara.mp4: 1080x1920 30fps, 75.8 s. El audio del micro (mic.aac) es el mismo (correlación 0.99), desfase 23 ms.
- e2-parte1.m4a: 13.9 s, solo audio (habla de 1.16 a 11.6 s).
- Transcripción local (faster-whisper; ElevenLabs sin créditos): mic.palabras.json, e2.palabras.json.
- Drive no accesible desde la cuenta conectada; el material lo subió la editora.

## Tomas del vídeo
- 0-14.6 cocina (E1) · 16.1-23.9 comedor (CTA E2) · 26.0-38.6 carrito de golf con papeles (E3, NO hay tablet)
- 40.7-61.6 mesa con ajedrez (E4) · 63.5-75.4 salón (E5 CTA)
- Silencios entre escenas se recortan.

## Estilo (referencia: AndreaHidalgo_Tradition_Guion 2_v1.mp4)
Fondo crema con puntos y aros naranjas suaves; naranja quemado; tipografía sans negrita (tipo Poppins);
título fijo en negro sobre cajas blancas arriba; subtítulo blanco cursiva pequeño palabra a palabra;
Andrea recortada saliendo de una tarjeta con borde naranja desplazado; cifras grandes con pastilla naranja;
mapa claro con ruta naranja; B-roll a pantalla completa con título grande; CTA final: pastilla blanca
«AGENDA UNA LLAMADA» con icono calendario + icono móvil naranja + flechas hacia abajo.

## Dudas
- «el HE» en el audio = HOA → subtítulo «HOA».

## Stock (Freepik vía Magnific, licencia free: pide atribución «Imagen de Freepik»; 80 créditos, aprobado por la editora)
- stock/miami-brickell.jpg: «Cityscape with a bridge and skylines in Brickell Key Park Miami USA»
- stock/hospital.jpg: «Hospital building» (genérico; encima va el título Hospital Cleveland Clinic)
- Casa nueva: se usan las tomas de interior de la casa modelo (no hay stock parecido a Port St. Lucie).
- Openverse y Wikimedia devolvían 429 desde aquí.

## Montaje v0 (primeros 25 s, para aprobar)
- Montaje armado con /tmp script (montaje.py): tramos.json + voz.mp3 + palabras.json; 81.2 s en total.
- Letras Poppins locales (medios/letra): el navegador del render no llega a Google Fonts.
- Pendiente: el subtítulo blanco no se lee sobre el mapa crema → darle borde oscuro o tinta oscura en el mapa.

## Color (pedido por la editora: «el primer video lo veo muy iluminado», corrección de color natural)
- v2 (la editora: «solo en esta primera parte»): solo la cocina (0-15.1 s), más fuerte: YAVG 162→136, negros 93→64. El resto, original.
  Cocina: curvas que bajan medios y negros (YAVG 162→144, negros 93→68), saturación ×1.18, un poco menos amarillo.
  Resto: contraste suave y saturación ×1.1 (carrito ×1.22) para que todas casen.
- video.tsx usa camara-color.mp4. Antes/después: revision/color-antes-despues.jpg.

## v1 completa
- E2cta, E3, E4, E5 animados (tarjeta con borde naranja, móvil con aros, lista con checks, CTA final con flechas).
- Subtítulo oscuro sobre fondos claros (mapa, lista de E3).
- 1:1 en ../andrea-tradition-guion1-cuadrado (recorte y 250-1330; tarjeta más baja; subtítulo en 1205).
- Sin efectos de sonido ni música: no se pidieron; la voz es el audio del micro.

## v1.1 (pedido de la editora)
- Cocina: quitado el amarillo. Pared de RGB 104/87/69 a 92/88/79 (casi neutra): colorchannelmixer rr0.93 bb1.11 + curvas + sat 1.08.
- Fotos de Lennar Port St. Lucie (lennar.com, página que mandó la editora) en medios/lennar (no van a git).
  Collage de 3 fotos apiladas (estilo de su referencia) en «casa completamente nueva» y «varias propiedades»;
  piscina/amenidades en «actividades»; sala en «una casa que te encante». «Como Realtor» al empezar E4.
- Las fotos de Lennar son del constructor: confirmar con el cliente que se pueden usar.
- Título de arriba solo hasta 0:14 (pedido de la editora).
- «Condo típico en Miami-Dade»: 5 fotos impresas que caen rápido una sobre otra (Brickell, condo en la playa, downtown, paseo en Brickell, South Beach de noche). Freepik, 4 más = 160 créditos con permiso. Atribución «Imagen de Freepik».
- Hospital: fotos del Cleveland Clinic que mandó la editora (pequeñas, 515 y 679 px de ancho) como fotos impresas sobre fondo desenfocado. Ojo: parecen del campus principal en Cleveland (Ohio), no del de Tradition.
- Hospital, escuelas y actividades: un solo carrusel de fotos impresas como el del segundo 15 (hospital: fotos de la editora; escuela: foto de la editora; actividades: Lennar).
- «Una casa que te encante»: texto arriba y 4 fotos de Lennar superpuestas con marco negro (referencia de la editora).
- Cierre: flechas arriba y botón «Agenda una llamada» debajo (Andrea dice «toca el botón de abajo»).

## Sonido
- Música: Magnific (Lyria 3 Pro, 160 créditos), a -24 dB respecto a la voz. Efectos: Magnific (ElevenLabs, 5 créditos cada uno) + whoosh de Remotion. Lista y porqué en efectos.json / efectos.txt.
- Sonido v2: la editora no quiso la música ni los efectos de Magnific. Música gratis «Werq» de Kevin MacLeod (CC BY 4.0, incompetech.com; hay que nombrarlo), desde su segundo 20. Golpe sintetizado con ffmpeg + whoosh de Remotion en cada texto importante.
- Sonido v3: fotos con obturador moderno (Remotion), textos importantes y botones con látigo (whip, Remotion). Elegido por la editora.
- Ronda: subtítulos en letra normal (no cursiva), cortos de una línea (subtitulos.txt); quitado el icono del móvil en 1:16; fundido de 14 fotogramas entre E2cta y E3 (0:33); obturador también en hospital, escuela y actividades.
- Contraste en las tomas dentro de la casa (fuente 15.2–25.6 s y desde 40 s): curves S suave + eq contrast 1.06, saturation 1.04, gamma 0.97. Cocina del inicio y carrito sin tocar.
- 1:1: fotos de Miami (0.56), hospital/escuela/actividades (0.85) y casas de E4 (0.6) encogidas; pastillas y botón final subidos, para no tapar el subtítulo. La vertical no cambia.
- 1:1 adaptado (no recortado): collages de 3 casas pasan a 2 fotos; tarjetas de vídeo más arriba y cortas, enteras; subtítulo oscuro bajo ellas sobre el crema.
- 1:1: títulos de E2cta/E4 y de casa nueva subidos (top 300-320), bloques casa nueva a 590, tarjetas a top 610 alto 520: todo visible y lejos del subtítulo.
- Velocidad 1.25x (elegida por la editora) y silencios de más de 0.28 s acortados: 81.2 → 63.7 s. Script: medios/v1/retime.py (originales en medios/v1). Cámara nueva: crudo/camara-rapida.mp4 (en el tiempo del montaje). Cocina (E1) más oscura: curves que bajan medios y altas luces, contraste 1.05.
