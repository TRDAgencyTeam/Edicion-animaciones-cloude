# Testimonios IDU: diplomados BIM y BIM + IA con Ascend

## Lo que pidió el creador
- Vertical, con el guion «Vídeos DICIEMBRE 26 - IDU» tal cual (tramos, orden y tiempos), con Astrid Intro y Video 1–4.
- Colores del manual de Ascend (#7723AE, #F77E00, #009CEC, #091543); letra Ubuntu (no Montserrat).
- Limpiar el audio; quitar muletillas y silencios («puede que quede más corto»).
- Subtítulos de 3 o 4 palabras por línea, sin llegar a los bordes; logos de Ascend e IDU.
- Cierre con el logo de Ascend. «Astrid González», con tilde.
- Música de fondo de Magnific: pendiente (la cuenta tiene 6 créditos; una pista de 3 min cuesta 160 con Lyria 3 Pro).

## Cómo está hecho
- `fuentes/montar.py`: tramos del guion → cortes solo en silencios reales (energía) y en las muletillas («bueno»,
  «pues», «ya», «digamos que», «eh», y la repetición «o le sirve mucho») → audio limpio (paso alto, reducción de
  ruido, de-esser, compresión; -16 LUFS) → `medios/base.mp4` + `medios/voz.mp3` + `palabras.json` + `cortes.json`.
- Texto: Whisper (medium, local). Tiempos de palabra: Vosk (es small), mucho más precisos; emparejados palabra a palabra.
- `fuentes/subs.py` → `subtitulos.txt` (≤ 4 palabras, clave de marca con recuadro naranja).
- `video.tsx`: encuadre alterno en cada corte (tapa el salto), logos arriba, rótulos de nombre, textos de apoyo del
  guion, cortinilla con las franjas diagonales del manual entre momentos, cierre con el logo.

## Lo que falló y por qué
- Los MP4 traen el audio ~0,3 s más tarde que el vídeo: los primeros cortes caían 0,3 s antes (muletillas a medias,
  palabras cortadas). Ahora se suma el start_time del audio al cortar.
- Los tiempos de palabra de Whisper fallan ±0,2 s: cortar muletillas con ellos se comía palabras. Por eso Vosk.
- Cortar en todo hueco de energía partía palabras con «s» suave («Recursos»): un hueco < 0,35 s dentro de una palabra
  no se corta.
- Los tramos del guion se ajustan a frase: el gancho corta tras «…Desarrollo Urbano» (no a mitad), el tramo 4 acaba
  en «avanzar», el 5 empieza en «También felicitar» y se quita el «Gracias» de Astrid.
- Queda un «pues ya» pegado en video_4 (≈ 1:14) que no se puede cortar sin comerse «se empiecen».

## Ronda 2 (pedido: cortes estables, apoyos, subtítulos de 3 palabras, sin logos)
- Quitado el zoom alterno por corte: el plano queda fijo. Los saltos de una misma toma se tapan con planos de apoyo
  (fuentes/apoyos.py → apoyos.json: 50 de 55 saltos); los 5 restantes se funden 8 fotogramas desde el último fotograma.
- Apoyos: vídeos del evento (APOYO_2, APOYO_3, BENEFICIOS_CURSOS a media velocidad, SOMOS CONSULTORÍA) y las 10 fotos
  (la de grupo entera sobre fondo desenfocado; las de diplomas, en la entrega). ASTRID_2 no se usa: es Astrid hablando
  y sus labios no irían con la voz.
- Repeticiones quitadas del audio: el «Hola» de Astrid (justo después del de Sebastián) y el primer «con estos» de
  «con estos… con estos cursos».
- Subtítulo propio en video.tsx: una línea de 3 palabras (2 o 4 solo al final de frase) que entra entera, sin cortar
  en «de», «el», «que»; la palabra clave en recuadro naranja. Tamaño ajustado para que no toque los bordes.
- Fuera los logos de arriba; el logo de Ascend del cierre se queda.

## Ronda 3 (pedido: cada apoyo una vez, puntuación, estabilizar, conceptos enteros, foto de grupo, más cara a Astrid)
- Estabilizado con vidstab en dos pasadas (smoothing 45, zoom fijo óptimo por clip): entrevistas en fuentes/X.estable.mp4
  (montar.py toma de ahí la imagen y el sonido del original) y los vídeos de apoyo en medios/apoyo/.
- apoyos.py: cada plano de apoyo una sola vez (4 vídeos + 10 fotos), en la ventana que tapa más saltos; 36/55 tapados,
  el resto con fundido. Cara obligada 4 s cuando cambia la persona (Astrid ya no se corta enseguida) y 2,5 s al abrir
  un momento.
- Puntuación: fuentes/puntuado.txt (texto revisado a mano, mismas palabras que la voz) → subs.py. El punto abre bloque
  nuevo («…a avanzar.» / «Habilidades que…»).
- Conceptos enteros resaltados y sin partir: Inteligencia Artificial, metodología BIM, transformación digital, flujo
  de trabajo, centro común de datos…
- Foto de grupo: llena la pantalla y se recorre de lado a lado.

## Ronda 4
- Más muletillas fuera (QUITAR en montar.py): los «eh» sin palabra se encontraron buscando voz con energía que Vosk no
  reconoce sobre medios/voz.mp3; tartamudeos «del, del, del», «de de», «a al»; «pues ya». Si una palabra de Whisper
  cae en un tartamudeo quitado, pasa a la repetición que queda. 160,5 s de voz.
- «Que no importa si no son arquitectos, si no son ingenieros» (así lo dice; arreglado en montar.py y puntuado.txt).
- foto5 fijada a ≈1:30 (donde la vio el cliente) y alargada hasta el corte siguiente; se acerca al hombre que habla en
  vez de recorrerse. foto10 pasa al momento 3 para que todo apoyo salga una vez.
- Cierre: misma transición; franjas morada arriba a la izquierda y naranja abajo a la derecha, lejos del logo; logo
  más pequeño (500 px) con el eslogan «Dream it, we BIM it» debajo, en Ubuntu (el manual no trae el archivo del logo
  con eslogan: se compuso como en el stand del manual).
- Exportes: el render sale yuvj420p (rango completo) y algunos móviles no lo abren: reexportar a yuv420p.
