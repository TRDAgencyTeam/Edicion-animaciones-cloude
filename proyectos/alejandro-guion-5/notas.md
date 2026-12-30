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
