# Wilmar · Evento BOG enero · Guion 9 · notas adhesivas

Lo que se probó, lo que falló y por qué, y lo que pidió el creador, con sus palabras.

## Encargo
Tarea de ClickUp «Wilmar_EventoBOGEneroIAAnimado_Guion 9» (Valentina). Guion cerrado por el cliente (pestaña Guion 9
del documento de solicitud): no se reescribe. Estilo pedido: notas adhesivas. Voz IA femenina con acento colombiano.
Título superior fijo. 9:16. Datos exactos: 29 y 30 de enero, Hotel La Fontana, Bogotá. CTA con flecha al botón, sin
contacto. Entrega: Wilmar_EventoBOGEneroIAAnimado_Guion 9_v1.mp4.

## Decisiones
- Voz: Lina (ElevenLabs, paisa, cálida y segura), velocidad 1.05 → 48,5 s.
- Un solo tablero de corcho por el que se mueve la cámara (no cortes): casa en Miami en el centro, cuatro huecos con
  «?» en el primer fotograma (la promesa: te faltan 4), y cada experto se pega al nombrarlo.
- Letra de rotulador (Permanent Marker, OFL) en medios/, cargada con FontFace: sin red al renderizar.
- Notas de la derecha a x ±262 para no meterse en la columna de botones de Instagram.

## Ganchos (14-dic)
Valentina: «Me gusta la voz, mándame 2 opciones más de hook, agrega mucho movimiento, retención y dopamina».
- A: huecos con «?» desde el primer fotograma, la cámara se aleja y las «?» saltan en «hablar».
- B: el tablero lleno de papeles (Notaría, Crédito, Impuestos…) que salen volando; aparecen los 4 huecos.
- C: la casa de Miami se estampa a pantalla completa, la cámara sale disparada en «Miami», huecos 1-2-3-4.
- Para todos: estela de movimiento cuando la cámara va rápida y un golpecito en el tablero cada vez que se pega una nota.
- Sonidos (Openverse, cc0): pegar/pegar2 (papel), pop, zum. efectos.json se rehace para el gancho elegido.
- Pidió colores y tipografía de Wilmar: no hay manual en Drive ni en ClickUp; se los he pedido.

## Gancho C, marca y fondos (14-dic)
- Valentina: «Me gusta la 3, pero el efecto de la casa grande que sea más fluido». La cámara se sigue acercando
  despacio mientras habla y sale en «Miami» con una curva que arranca rápida y se posa suave (44 fotogramas); estela
  más suave (máx. 3,5 px) y sin el segundo temblor.
- Colores de Wilmar (de un anuncio suyo): negro, amarillo oro #F6C21C y blanco; letra Montserrat Black en mayúsculas.
  Título en franja negra con palabras en caja amarilla; evento como su franja amarilla; botón «REGÍSTRATE GRATIS» oro.
- Valentina: «Usa un fondo diferente en cada escena». Corcho oscuro (expertos) → madera (el lío) → salón con luces
  doradas → Bogotá de noche (evento) → atardecer con palmeras (Florida) → rayos oro (cierre). Cada uno entra en
  círculo desde el centro y se mueve con paralaje.
- Sin música: la voz y los sonidos bastan; si la quieren, se añade debajo.
- Entrega v1: salida/Wilmar_EventoBOGEneroIAAnimado_Guion 9_v1.mp4 (48,6 s, 1080×1920, 60 fps, -14 LUFS).

## Fondos, segunda vuelta (14-dic)
- Valentina: «En el hook usa el fondo de corcho que ya tenías, y los fondos en general del cuerpo están feos, propón
  varios fondos, pásamelos en imagen para escoger». El gancho vuelve al corcho cálido (corcho.jpg).
- 9 opciones en medios/fondos/ (pizarra, kraft, rejilla oro, amarillo con puntos, cuaderno, concreto, negro con
  destellos oro, madera clara, fieltro con foco), probadas con FONDO_PRUEBA en video.tsx; hoja en
  revision/fondos-opciones.jpg. Pendiente: que elija.
- Valentina eligió los fondos 3, 5 y 9 «para el cuerpo»: lío → fieltro con foco, salón → cuaderno, evento → rejilla
  oro, es para ti → cuaderno, cierre → fieltro con foco. Florida en amarillo (sin el azul viejo).
- «El del hook que sea tal cual este fondo» (captura de la primera versión): corcho cálido con fondo #b9864f y la
  viñeta marrón; la viñeta oscura solo entra con el cuerpo.

## Subtítulos y hotel (14-dic)
- Valentina: «los subtítulos no me gustan en contorno de línea, que sean en tipografía regular y que se resalte en
  bold lo importante, adicional que cuando vaya avanzando se resalte en color amarillo lo que va diciendo».
  → Subtítulo propio en video.tsx (subtitulo: false en video.json): Montserrat regular, negritas en NEGRITAS, la
  palabra que suena en amarillo, bloque entero visible, caja oscura translúcida para leerse sobre el cuaderno blanco.
  «veintinueve/treinta» se muestran como 29/30.
- «Cuando hable del hotel La Fontana, coloca imágenes reales del hotel»: no hay fotos en su Drive ni en ClickUp
  (la tarea dice que las tiene Audiovisual). Pedidas. Commons respondió con límite de peticiones; no se insiste.
- Valentina mandó una foto del hotel («mira usa esa»): medios/hotel/hotel-1.jpg, en una polaroid que se pega sobre la
  nota del evento en «Hotel» y sale volando en «con». Las de Commons no hacen falta.
- «Borra esas flechas amarillas y ponle un cursor al botón que dice regístrate gratis»: sin flechas; un cursor blanco
  entra desde abajo a la derecha y pulsa el botón en «botón» y en «regístrate» (el botón se hunde, sale una onda y
  suena un pop grave).

- Valentina: el cursor tapaba las letras del botón. Ahora la punta del cursor queda en el borde de abajo del botón (210, 3505), debajo de las letras.

- Valentina: título de arriba más simple, como su referencia: cajas blancas por línea, letra negra Montserrat 800 en altas, sin amarillo.

- Valentina: el título se ve solo los primeros 6 s y se va (fundido y sube un poco, 6.0–6.4 s).
