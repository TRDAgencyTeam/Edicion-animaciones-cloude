# MTH: Stop popping your own neck (reel IA, inglés, estilo DiaTres)

Lo que se probó, lo que falló y por qué, y lo que pidió el creador, con sus palabras.

## Encargo (ClickUp: MTH_Deja de traquearte el cuello tú mismo_14122026_RRSS)
- Guion cerrado en el Google Doc, pestaña 5. Voz masculina en inglés. Reel IA en motion graphics, 9:16.
- Vale pidió: colores y letra del video MTH_DiaTres (aprobado), la estructura de la referencia de Instagram (quiropracticochiriqui, DgNbyDopQqw) y una ilustración más bonita. Personaje ilustrado: sí.
- Letra: Poppins. Paleta MTH que pasó Vale: #0098DA #53B6F4 #2A79C0 #0A4378 #004E9B #004196 #FFD450 #FFDE59 #F6F8FA #FEF3F5. El rojo de DiaTres (#E1252E) solo para el dolor.
- Del brief de DiaTres, que vale para esta serie: subtítulos karaoke quemados, sin cortes duros, último fotograma = primero (loop), Orlando · Kissimmee · Melbourne en pantalla.

## Primer fotograma
- v1: la cara tapaba el título y la mano flotaba. v2: personaje más abajo, brazo que sale del hombro, rayos X del cuello con borde suave.
- v3 (Vale: «la mano se ve rara»): el puño flotaba sobre el cuello. Ahora el codo sale hacia fuera desde el hombro y la mano va con los dedos juntos, apoyada en el lado del cuello.

## Gancho y primer trozo (0–10,6 s), sin voz
- ElevenLabs sin créditos (29.995 de 30.000 usados): palabras.json es PROVISIONAL, con tiempos estimados (~190 ppm). Cuando haya voz, voz.mjs lo reescribe y todo se recoloca solo con cue().
- A: se tuerce el cuello y suena (anillos amarillos en la articulación). B: la cámara entra en el cuello («NOT A BONE»). C: dentro de la articulación, hueso, líquido y la burbuja («GAS BUBBLE»). D: al torcer, los huesos se separan, el medidor de presión baja y se forma la burbuja.
- Probado: carillas blancas rectas parecían cajas y tapaban el subtítulo → hueso redondeado, con textura, que se funde con el fondo.
- v4 (Vale: «que use las dos manos para traquearse el cuello, solo una se ve rara; brazos proporcionales al rostro y al cuerpo»): una mano en la mandíbula y otra en el lado de la cabeza; las manos giran con la cabeza; brazos y manos más gruesos; sin las rayitas rojas, que chocaban con el brazo.
- Voz: Kokoro am_puck (libre, sin créditos; Vale eligió Puck), velocidad 1.1, frases con 0,28 s entre ellas. Tiempos de cada palabra con faster-whisper small.en. Ojo: en «When your neck stays stiff» whisper oye «next day's»: revisar al escuchar.
- v5 (Vale: «que sea igual relleno pero que se vea más realista»; descartó el estilo de línea): PersonajeReal, con proporciones de adulto (cabeza ~1/2,4 de los hombros), cuello largo con músculos, cara con nariz, cejas, ojos apretados y sombras, y manos por el dorso con los dedos juntos (una sobre el pelo y otra en la mandíbula). Probado: con las palmas de frente y los dedos abiertos parecía que saludaba.
- v6 (Vale pasó una referencia de vector plano: jersey naranja, brazo levantado; «mira los brazos, el cuerpo, las manos, que se vea más natural»): PersonajePlano. Colores planos con una sombra, jersey celeste con canalé azul marino en el cuello y los puños, brazos de una pieza con el codo marcado, manos por el dorso más grandes, ojos «> <» y dientes apretados. Probado: las mangas en azul medio se perdían en el fondo; las curvas muy abiertas hacían brazos de fideo.
- (Vale: «que salga de la composición para que no se vea cortada cuando se gira»): los huesos y el líquido de la articulación van de x -420 a 1500, así no se ven los bordes al girar.
- Un render se cortó al 91 % («Target closed»); con --hilos 2 terminó bien.

## Resto del vídeo (v1)
- Escenas nuevas, todas encadenadas sin cortes: lo intenta otra vez y no suena, con un anillo de ~20 min; lo fuerza y aparecen «?»; columna de frente (arterias, músculos, ligamentos) con sacudida en «sudden stress»; el círculo vicioso de 4 pasos; la barra de alivio, que se llena y se vacía; la radiografía lateral, con barrido y mira en C4–C5 y las ciudades en pantalla; el cierre vuelve al personaje y el último fotograma es igual al primero.
- Fallo: cue("It"), cue("The") y cue("At") encontraban antes «it», «the» y «at» en minúscula. Ahora se buscan desde la palabra anterior.
- El zoom hacia dentro en «inside» tapaba el título con la cara: lo dejé en 1.6.
- Etiqueta de arriba: solo «NECK CHECK · ORLANDO, FL» hasta el segundo 3 (lo pidió el creador); las de escena, fuera.

## Sonidos (v3)
- 12 efectos de Openverse (cc0), con su porqué en efectos.json: el chasquido del gancho, las burbujas, el «no pop», la sacudida, los 4 nodos del ciclo, el alivio que se vacía, el escáner y la mira. Sin fondo ni música. En conjunto, 14 dB por debajo de la voz.
- v4 (lo pidió el creador): anillo que se carga (tono que sube, sintetizado), crujido mientras fuerza el cuello, burbujas en los nodos del ciclo, rueda al girar el ciclo, barra que sube y baja (tonos sintetizados).
- Música: en Magnific no se pudo (30 s cuestan 80 créditos y hay 6). Va «Uplifting Corporate» (Jamendo, CC BY 3.0, ver CREDITOS), ~14 dB bajo la voz y se agacha cuando habla; medios/musica.wav con <Audio> en video.tsx.
- v5: música 4 dB más baja (lo pidió el creador), ~18 dB bajo la voz.
- Final: salida/mth-cuello.mp4 (51,4 s, 1080×1920, 60 fps, -14 LUFS).
