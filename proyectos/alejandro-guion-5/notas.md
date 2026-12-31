# Alejandro_PrimerosGuiones_Guion 5

Reel grabado, POV: un vendedor de carros habla con Alejandro en una casa modelo. 9:16, 50-55 s, logo AM al final.
Tarea: https://app.clickup.com/t/1dfjxwve04j · máximo lunes 4-ene.
Entrega: `Alejandro_PrimerosGuiones_Guion 5_v1.mp4`

La voz es la grabada, no se genera. Los crudos (Drive, 4K vertical, 30 fps) no se suben al repositorio.

## Lo que pide el equipo
- Edición muy pulcra. Azul oscuro de la marca, sin amarillo ni cursiva.
- Degradados profesionales, billetes, animación semirrealista con fotos reales.
- Nivel y línea de sus últimos reels, sin copiarlos.
- Cortar la voz de quien graba. Sin datos de contacto en pantalla. Cifras: las del vídeo.
- Pendiente: la usuaria va a mandar más información y vídeos de referencia. Esperar antes del plan definitivo.

## Lo que se dice (transcripción automática; los tiempos hay que afinarlos al cortar)
- P1 0:00-0:16: «Alejandro, tú sabes que vendo carros, gano bastante bien y pago más de 3.000 dólares en renta» /
  «¿Y por qué no has comprado casa?» / línea del 20 % inicial (dudosa, confirmar de oído) / «No, para la primera casa
  no. Yo puedo ayudarte a conseguir préstamo desde tan solo el 3 % de inicial si calificas».
- P1 0:16-0:18 y P2 0:00-0:03,5: la pregunta de los gastos de cierre está dos veces. Usar una.
- P2 0:03,8-0:18,9: constructoras, caso Mauricio (todos los gastos de cierre + menos tasa), «nada de eso sale de tu bolsillo».
- P2 0:19,7 y P3 0:00: «¿cuál me conviene?» está dos veces. Usar la de P3.
- P3 0:02-0:12: ingresos de los últimos dos años, comisión, taxes.
- P4 desde ~0:03: CTA, hasta 0:13,3.
- Sobra (quien graba o fuera de guion): P1 desde 0:19, P2 desde 0:21,5, P4 antes de ~0:03.

## Lo que se vio en las v2 (guiones 1, 3 y 4)
- Título condensado en mayúsculas detrás de la cabeza, con caja azul; subtítulo condensado blanco en el pecho.
- Planos a pantalla completa: azul con degradado o blanco; fajos y billetes de foto, tarjetas blancas, foto de casa.
- Preguntas del cliente en globo blanco (guion 4). Cierre: logo AM blanco sobre azul.
- La marca pide Montserrat; las v2 usan una condensada. Por decidir.

## Ojo con el material
- Gran angular: Alejandro sale pequeño y hay mucho techo. Hay 4K para acercar.
- La mano y el reloj del que graba ocupan la parte baja izquierda: el subtítulo no puede ir siempre en el mismo sitio.
- Instagram (perfil y reel de referencia) pide iniciar sesión: no se han podido ver.

## Segunda entrega de información
- Mauro ya vio las v2 de los guiones 1, 3 y 4: «La edición le gustó, lo que pide mejorar es el audio». Reglas de música en `preferencias.md`.
- Cuatro capturas de sus reels: tarjeta de cristal con borde fino blanco y cifra enorme blanca; fondo blanco con marcos
  finos azul marino, cifra ancha y pesada con degradado azul y foto real de casa montada sobre el borde; línea de tiempo
  con fechas y foto en hexágono; barra de cristal «CASA» con botón de enviar. Son su línea: no se copian.

## Propuesta (pendiente del visto bueno de la usuaria)
- Promesa: «vendo carros, gano bien y pago +$3.000 de renta» se ve en el primer fotograma. Idea única: no hace falta el 20 %.
- Motivo propio del tema: la etiqueta de precio que cuelga en los carros. Con ella se abre el vídeo.
- 20 % contra 3 %: dos pilas de billetes a escala (20 alturas y 3). Siempre con «si calificas».
- Mauricio: tarjeta de cristal azul. Se dice «cubiertos», sin cifra. Es su caso, no una promesa general.
- Letra: Archivo ancha 900 para cifras (se acerca a sus reels), Montserrat (la de la marca) para lo demás.
- Música por tramos: gancho con tensión → corte en seco antes de «No, para la primera casa no» → base cálida que abre en
  el 3 % → baja a casi nada en «¿y los gastos de cierre?» → sube con Mauricio → corte en «¿cuál me conviene?» → pulso
  sobrio con los dos años → cierre firme en el CTA, que acaba en el logo.
- Color: los crudos son HLG BT.2020. Vale zscale (tin=bt709, pin=bt2020 → bt709) con curva suave; el tonemap mobius
  dejaba la piel naranja y quemada.
- El fajo de la prueba está recortado de la v2 del Guion 1: hace falta el PNG original o una foto nueva.
- Fotos: Openverse y Wikimedia limitaron las búsquedas. El banco conectado cobra 40 créditos por foto y quedan 49. No se gastó nada.

## Color
- La usuaria: «mejora el color si lo ves muy saturado y blanco, que se vea más natural».
- Vale para todos los clips: conversión a bt709 + `curves=all='0/0 0.2/0.17 0.5/0.48 0.8/0.76 1/0.93',eq=saturation=0.92`.
- P2 (y mirar P3, misma luz) lleva además `colorbalance=rh=-0.012:bm=0.012:bh=0.018`, porque tira a amarillo (con más azul el techo salía rosado).
- Saturación 0.86 con blancos a 0.90 se probó: quedaba apagado.

## Gancho y primer tramo (0-16,5 s), en revisión
- La línea dudosa del cliente es «Porque tengo que poner el 20 % inicial» (transcripción más precisa). Confirmar de oído.
- Cortes de P1: 1,22-7,10 · 7,58-9,35 · 9,46-18,25. Las respuestas de Alejandro venían unos 8 dB más bajas: niveladas.
- Los clips con color (medios/s1.mp4 y s2.mp4, 1620×2880) no se suben: se rehacen desde P1.mov con el color de la «Segunda vuelta»
  (s1: -ss 1.22 -t 6.1; s2: -ss 7.58 -t 10.9).
- Música y efectos propios, hechos con `sonido/musica.py`. `page-turn` es de Kenney (CC0). Billete: imagen de dominio público.
- Se probó y se quitó: velo azul en toda la parte baja (volvía gris la imagen) y billetes que cruzaban la cara.
- Los fajos (pila1…20.png) salen de una captura de la v2 del Guion 1: provisionales hasta tener el PNG.
- Máquina: en este entorno el motor no puede bajar Figtree. Se renderizó con una copia temporal de render.mjs que no la
  pide. Las letras del vídeo van en `medios/`.

## Segunda vuelta del gancho
- La usuaria mandó 4 capturas de los reels de Alejandro: «Maneja los textos y los subtítulos de esta manera». Una línea
  fina en minúsculas y debajo la clave grande en MAYÚSCULAS, blanco, centrado al pecho. Montserrat 500 y 800 en todo
  (también etiqueta, cifras y tarjetas); Archivo ancha, fuera.
- «Dale corrección de color al video, se ve muy blanco él», con los Guiones 1 y 3 v2 de referente. **Este color sustituye
  al de «Color»**: conversión a bt709 y `color/piel.cube` (lo genera `color/lut.py`): baja medios y calienta solo la piel.
  Rostro, rojo/azul: antes 1,4-1,6; ahora 1,7-2,2; referentes 1,6-2,0. El plano sentado lleva además brillo 0,89.
- Para P2, P3 y P4: partir de este mismo color y comparar la cara con los referentes.
- «menos saturado el color»: saturación general a 0,84 y la de la piel de 1,42 a 1,16; la luz se queda igual. El plano
  sentado ya no lleva saturación extra. Este es el color vigente.
- «Esta chueco el recuadro» (tarjeta de gastos de cierre): hoja recta y dentro de la tarjeta. De paso, todo centrado en
  540 (tarjetas, pila, subtítulos) y nada inclinado en reposo; la etiqueta solo se mece al caer y con el golpe.
- «El sonido de dinero en el 0:07 suena raro y si me dejas ver 3 opciones»: `contar` era sintetizado. Tres opciones con
  grabaciones reales CC0 (`sonido/dinero.py`): op1 contar a mano, op2 ráfaga, op3 fajos que caen; cada una con `sube`
  (6,62) y `baja` (11,3). También se cambia `billetes` (4,12) por `vuelan`. Volúmenes: op1 -7/-8, op2 -10/-11, op3 -6/-7.
- Eligió **«Opción 1 billetes»**: `op1-sube`, `op1-baja` y `vuelan`. Regla para el resto: el dinero suena con grabaciones
  reales, nunca sintetizado.
- El sonido que sale del render entra 43 ms tarde. En esta versión se montó aparte (voz + música a 0,5 + efectos, y el
  master del motor sobre un .mov con PCM) y queda a 25 ms de la cámara. Hacer lo mismo en la versión final.

## Resto del vídeo (16,46-54,6), v1 completa
- «Seguir con el resto»: gancho aprobado, no se toca.
- Montaje: P2 3,76-18,95 → 16,46 · P3 0,55-1,90 → 31,65 · P3 2,13-12,12 → 33,00 · P4 3,25-13,35 → 42,99 · logo desde 53,0.
- Clips (30 fps, `color/piel.cube`, 1620×2880): s3 = P2 desde 3,76, recorte 1620×2880+270+800; s4 = P3 desde 0,55, igual;
  s5 = P4 desde 3,25, recorte 1960×3484+100+0 (más cerca, el texto le tocaba la barbilla).
- Voz: `sonido/voz.py` (cada frase al volumen del gancho). Música: `sonido/musica2.py`, un tramo por tema; se corta en
  «¿Y cuál me conviene?» y acaba con el logo. Efectos: libro real (CC0), switch y mouse-click de Remotion.
- Foto de la casa: la de la valla del manual de marca de Alejandro (marca.pdf, pág. 8). Falta la original si la hay.
- Gráficos de los dos años sin cifras: son ilustrativos. La barra de «gastos de cierre» no se llena («aportan»); en
  Mauricio sí se dice «cubiertos», que es su caso.
- Se le oye «mi cliente de Mauricio» y «rellena (en) formulario»: el subtítulo pone «mi cliente Mauricio» y «rellena el formulario».
- Render: el vídeo entero de una vez falló; por tramos de ~570 fotogramas (988-1555, 1556-2125, 2126-2695, 2696-3275) va bien.
  Se unen al gancho aprobado sin recodificar (concat de los mp4) y el sonido se mezcla aparte (voz + música×0,5 + efectos).
- Enviada la v1 completa para aprobar. Pendiente de confirmar de oído: «tengo que poner» (0:06) y la música.

## Música: «no me gustó la música de fondo, me das 3 opciones»
- La sintetizada queda descartada. Tres opciones con música real de Kevin MacLeod (incompetech.com, CC BY 4.0, hay que nombrarlo
  en el texto de la publicación), montadas con `sonido/opciones.py`: tensión en el gancho, corte en el «No», esperanza, vuelve la
  duda en los gastos de cierre, solución, sube con Mauricio, se aparta en «nada de eso», silencio en la pregunta, seria en «la
  clave», y la llamada con golpe final en el logo.
  1 I Can Feel it Coming + Chill Wave · 2 Industrial Cinematic + Inspired + Dreamer · 3 Deadly Roulette + Miami Viceroy + Your Call
- Efectos con sentido en el gancho: mando del carro tras «vendo carros» (y en la llamada) y llaves en «comprado casa». El logo ya
  no lleva el golpe de billetes. La mezcla nueva va en estéreo.
