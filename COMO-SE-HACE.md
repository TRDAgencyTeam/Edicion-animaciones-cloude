# Cómo se hace un vídeo que se hace viral

Esta carpeta sirve para una cosa: que alguien que pasa vídeos en el móvil se pare, lo vea entero y se lo mande a
alguien. No hay plantilla: hay razones, y un estilo de partida para cuando el creador no elige otro (§4). Tú sabes
mucho de vídeo, de guion y de animación: úsalo todo y piensa cada vídeo desde cero. Si encuentras una forma mejor que
algo de aquí, hazla y apunta por qué en `notas.md`.

## 1. Lo que hace que un vídeo se vea y se comparta

La red enseña un vídeo a más gente cuando la gente lo ve entero, lo vuelve a ver y lo envía. Todo lo demás sirve para
conseguir eso.

- **Se decide en el primer segundo.** Si el primer fotograma no para el dedo, da igual lo bueno que sea el resto. El
  gancho tiene que ser rápido y llamativo: lo que para el dedo pasa ya, no al cabo de unos segundos. En la promo que
  más vendió del creador, un cuarto de la gente se fue en el primer segundo y medio: el contador hablaba de él, no de
  quien lo miraba.
- **Habla de cosas que le afecten a quien mira.** Si no va con él, lo salta.
- **Se quedan si no pueden irse sin saber la respuesta.** Algo que les afecta, algo que creen y es falso, una pregunta
  que ya se habían hecho.
- **Lo envían si les da algo que decirle a alguien**: «mira, por esto el Uber de al lado se va con otro». Un cierre
  que nombra a un tipo de amigo que todos conocemos lo pone fácil.
- **Comentan si pueden probar algo ahí mismo.** El vídeo del teclado tiene miles de comentarios porque la gente
  probaba el truco en la propia caja de comentarios. Pedir «dime en comentarios» casi no funciona.

## 2. Piensa como MrBeast

Antes de escribir nada, piensa el vídeo como lo pensaría el que mejor sabe hacer que la gente se quede. Su manual de
producción ([está aquí](https://www.alexanderjarvis.com/memo-how-to-succeed-in-mrbeast-production/)) llevado a un
reel:

- **Enseña la promesa, no la cuentes.** En el primer segundo ya se ve lo que te hace quedarte: un coche a 200 metros
  con una cruz y otro a 2 kilómetros con un tic.
- **Una sola idea, que la entienda un niño.** Si hay dos ideas, sobra una.
- **Lo que está en juego crece.** De dos personas a un concierto, de un concierto a una ciudad. Cada parte, más
  grande que la anterior.
- **La persuasión también se ve.** No basta con el guion: piensa qué imágenes harían que no pudieran dejar de mirar.
  Cada momento del vídeo, un escenario distinto, que crece con lo que está en juego. Nunca la misma pantalla de fondo
  todo el rato.
- **Nada muerto.** Justo cuando alguien podría irse, pasa algo nuevo que importa. No es meter cosas: es que cada
  cambio cuente algo.
- **Abre la siguiente pregunta antes de cerrar la anterior**: «pero aquí viene lo turbio».
- **Personas, no cosas.** Alguien con cara y con nombre a quien le pasa algo.
- **Un momento «wow»** que no hayan visto nunca.
- **Cumple y acaba.** Lo que prometiste al principio, lo pagas. En cuanto está dicho, se acaba: la gente se va en
  cuanto el vídeo se despide. Si el final lleva otra vez al principio, se vuelve a ver.

Antes del guion, escríbelo: la promesa del primer segundo, la idea, qué está en juego y cómo crece, dónde se iría la
gente y qué pasa ahí, el wow y el final.

## 3. Cómo se habla

Lo más importante del guion: **que suene como si se lo contaras en persona a un amigo, en un bar.**

- Frases cortas y palabras de todos los días. Nada de hacerse el listo, ni de guiños que solo pilla quien ya lo sabe.
- Para un amigo que no sabe nada del tema. «Tienen el mismo agujero» no lo entiende nadie: di qué es y qué pasa.
- La prueba de cada frase: ¿se lo dirías así a un colega, y lo pillaría a la primera?
- Lo que hace que quieras escuchar una conversación es que sea curiosa y muy fácil de entender.
- El gancho, lo más simple posible: la pregunta que se haría cualquiera, tal cual. «¿Por qué Uber no te manda el coche
  que tienes más cerca?» «Tu móvil te escucha todo el día. Pero solo entiende dos palabras: "Oye Siri".»
- Que les afecte y que sea verdad. Cada dato sale de su fuente de verdad (el estudio, la empresa, la norma), no de un
  resumen. Nada de alarmas que luego no se cumplen: se van y no lo envían.
- Dura lo que tarda en contarse bien, ni un segundo más. Metro dura 30 segundos y es de los tres más vistos del
  creador.
- El cierre, corto y con una sola petición. Cómo le gusta cerrar al creador está en `preferencias.md`.
- Escrito para que lo diga una voz: las cifras en palabras («trece millones»), frases que se dicen de un tirón.

## 4. Cómo se ve

- **Lo que dice la voz se ve, literal y al momento.** Si dice «una cremallera», se ve una cremallera. Si dice
  «noventa y cinco millones», se ven.
- **Nada vacío.** Un objeto quieto en medio de la pantalla durante unos segundos no engancha a nadie. Cada plano enseña
  algo que llama la atención y cuenta algo.
- **El encuadre, lleno.** Sin bandas negras arriba y abajo, y sin cosas pequeñas flotando en un fondo vacío: lo que
  se enseña llena la pantalla del móvil.
- **Respeta los bordes de seguridad de Instagram.** La app tapa parte del vídeo. En 1080×1920 tapa, más o menos:
  - arriba, por encima de y 270;
  - abajo, por debajo de y 1440, con el nombre, el texto y la música;
  - la columna de botones de la derecha, con x mayor que 950 desde y 1050.

  Lo importante va dentro: caras, textos, números, lo que hace la acción y el subtítulo. En los bordes solo va fondo
  que se puede tapar. `render.mjs --zonas` marca esas zonas en los fotogramas para comprobarlo. Instagram las cambia
  a veces: si dudas, deja más margen.
- **El estilo.** Si el creador pide uno, en su mensaje o en `preferencias.md`, ese. Si no elige, el de los tres reels
  más vistos de `referencias/`: `tactil.mp4`, `metro.mp4` y `teclado.mp4`.
  - Piensa primero qué se ve en cada frase, desde el tema. Después saca fotogramas de los tres y míralos: el estilo se
    copia mirándolo, no de memoria.
  - Lo que vas a ver, más o menos: fondo casi negro; la cosa de verdad en 3D, enorme y muy de cerca, limpia como un
    render de producto, con luz suave y un color cálido (oro, ámbar) en lo que importa; la cámara se mete dentro de la
    cosa para enseñar cómo funciona; las pantallas, recreadas tal cual.
  - De ellos se copia cómo se ve y cómo se mueve. Nunca sus planos, sus objetos ni sus frases: cada vídeo sale de su
    tema.
- **Si quiere otro estilo**, piensa cuál haría más viral ese vídeo, por persuasión y no por costumbre, y enséñale
  varias formas de verdad distintas antes de elegir.
- **Son vídeos animados, y el que anima eres tú.** Con código se puede hacer casi todo, y queda limpio y bonito.
  Fotos o vídeos realistas generados con IA no son lo que se busca aquí.
- **Movimiento natural.** Las cosas arrancan, frenan y se asientan como cosas de verdad. Las transiciones llevan de un
  plano al siguiente sin saltos, y un corte nunca lleva a la misma imagen. Dentro de un mismo sitio, mejor mover la
  cámara que cortar.
- **Mucho movimiento, y siempre con sentido.** Lo ve gente que pasa vídeos sin parar: si nada se mueve, se va. Pero
  cada movimiento cuenta algo, y la cámara no se mueve por moverse.
- **Todo sigue a la voz.** Cada cambio cae en la palabra que lo pide.
- **El subtítulo se lee siempre.** Es el de los vídeos del creador: cámbialo de sitio o ponle borde según el fondo.

## 5. Cómo suena

Los sonidos del vídeo de Uber le encantaron al creador. Así se hicieron, y vale para cualquier vídeo: está en
`referencias/uber.mp4`, con la lista de sus sonidos y el porqué de cada uno en `referencias/uber-sonidos.txt`.

- **La voz manda.** Se entiende siempre, y todo lo demás va por debajo.
- **Pocos sonidos y con intención.** Un sonido en cada cosa que se mueve suena artificial. Suena lo que cuenta algo:
  algo que aparece, un acierto, un fallo, un número que cambia, el momento grande. Si todo suena a golpe, quítalos
  todos y devuélvelos de uno en uno.
- **Cada sonido sale de algo que se ve**, y es del mismo mundo que la imagen: en un mundo de juguete, sonidos de
  juego; en uno de verdad, el sonido de esa cosa. Apunta el porqué de cada uno. Si no sabes qué escribir, sobra.
- **Cae en su sitio.** Lo que se oye cae en el instante de la imagen:
  - algo que llega o aparece, por el principio de su sonido;
  - un movimiento, por su momento más fuerte, en lo más rápido del movimiento;
  - una subida, por su final, justo en la revelación.

  El oído nota enseguida un sonido que se adelanta.
- **Dura lo que dura lo que se ve**, y pesa lo que pesa lo que se ve. Corto y seco para lo pequeño. Grave y con cola
  solo para el momento más grande, y una sola vez.
- **Lo que se repite no suena idéntico**: cámbiale un poco el tono cada vez.
- **Nada de «swoosh» en cada corte ni en cada movimiento.**
- **Nada de fondo continuo**, salvo que se reconozca al momento como lo que es. Un ambiente generado puede sonar a
  viento raro, y si sube y baja con la voz, se nota.
- **Un buen golpe al principio** puede ser parte del gancho.
- **Música, solo si el vídeo la pide.** Táctil, el más visto, no lleva.
- **Dónde sacarlos:**
  - en una biblioteca: `efectos.mjs buscar`, que busca en Openverse sonidos que se pueden usar en comercial;
  - en paquetes libres: [Kenney](https://kenney.nl/assets), [soundcn](https://github.com/kapishdima/soundcn) (sin
    el grupo de World of Warcraft) y [los de Remotion](https://www.remotion.dev/docs/sfx);
  - generándolos: `efectos.mjs crear`, con ElevenLabs.

  Si la licencia pide nombrar al autor, queda apuntado en `CREDITOS.md`.
- **Tú no oyes.** `efectos.mjs ver` y `mezclar` te dicen dónde suena cada uno y cuánto. Enséñale al creador el gancho
  con su sonido antes de sonorizar el resto.

## 6. Las herramientas

- Lo normal es animar en código con Remotion: React, SVG, CSS, canvas, y Three.js si hace falta 3D. Remotion tiene
  [sus propias guías para agentes](https://github.com/remotion-dev/remotion/tree/main/packages/skills/skills).
- Puedes usar o conseguir cualquier otra herramienta si el vídeo la pide de verdad: una biblioteca, Blender, un
  generador. Antes de complicarte, pregúntate si lo va a notar quien lo ve. Lo que cuesta dinero, con permiso del
  creador.
- **El esfuerzo, donde lo nota quien mira**: el primer segundo, que se entienda, el ritmo y el sonido. No pules lo
  que nadie ve.

## 7. El proceso

Tiene paradas para el creador. En sus mejores vídeos, el gancho y un trozo se aprobaron antes de hacer el resto.

1. **La idea.** Entiende qué quiere y para quién. Si la idea es floja, díselo y propón una mejor. Si hay datos de sus
   vídeos (estadísticas, comentarios), úsalos. **Parada: el creador elige la idea.**
2. **Los datos**, de su fuente de verdad, cada uno apuntado con su fuente.
3. **El plan y el guion.** Primero la promesa, la idea, la escalera, el wow y el final. Luego el guion, como se lo
   contarías a un amigo. **Parada: el creador aprueba el guion.**
4. **Cómo se ve.** El primer fotograma, dibujado en el estilo que toca (§4): el que pidió el creador o, si no eligió,
   el de los tres reels de `referencias/`. Dile en una línea que, si prefiere otro estilo, te lo pida; entonces le
   enseñas varias direcciones de verdad distintas, cada una con su primer fotograma. **Parada: el creador da el visto
   bueno** (o elige otro estilo).
5. **La voz**, con `voz.mjs` (o su grabación, con `--toma`). Compruébala con `escuchar.mjs`.
6. **El gancho y un trozo**, animados y con su sonido. **Parada: el creador dice «me gusta, haz el resto igual»** o lo
   corrige.
7. **El resto**, con el mismo cuidado, y después **la revisión en movimiento** del vídeo entero.
8. **La entrega:** `render.mjs --final` lo deja en `salida/`.

## 8. Cómo se revisa

Con los ojos y en movimiento. Un número dice dónde mirar, no si está bien.

- `render.mjs --fotos` saca fotogramas sueltos, `render.mjs --mitad` el vídeo rápido, y `revisar.mjs` lo pasa a hojas,
  con cada cambio de golpe fotograma a fotograma.
- Pregúntate, momento a momento:
  - ¿El primer segundo para el dedo?
  - ¿Pasa algo que importa en cada momento?
  - ¿Se ve lo que dice la voz, cuando lo dice?
  - ¿Se entendería sin sonido?
  - ¿El encuadre está lleno?
  - ¿Todo se mueve de forma natural?
  - ¿Se lee el subtítulo?
  - ¿Cada sonido suena donde y como debe?
  - ¿Hay algo cortado por el borde?
  - ¿Queda algo importante debajo de lo que tapa Instagram? (míralo con `--zonas`)
- Pon tus fotogramas al lado de los de las referencias.
- Si algo se ve mal y no sabes por qué, mide lo que se está dibujando antes de rediseñar.

## 9. Cuando el creador corrige

- Lo que dice es un ejemplo de algo que hay que entender: busca la causa, no tapes el síntoma.
- No deshagas lo que ya le gustaba: compara con la versión que aprobó.
- Cambia una cosa, mírala, y después la siguiente.
- Lo que quiere para todos sus vídeos va a `preferencias.md`, con sus palabras.

## 10. Los comandos

| Para | Comando |
|---|---|
| Ver si el ordenador está listo | `node motor/doctor.mjs` |
| Guardar la clave de la voz sin pasar por el chat | `node motor/clave.mjs` |
| Empezar un vídeo | `node motor/nuevo.mjs <nombre> "<la idea>"` |
| La voz y el tiempo de cada palabra | `node motor/voz.mjs <vídeo>` (`--toma archivo` si ya está grabada) |
| Comprobar la voz | `node motor/escuchar.mjs <vídeo>` |
| Fotogramas sueltos | `node motor/render.mjs <vídeo> --fotos 0,1.5,4` (`--zonas` marca lo que tapa Instagram) |
| Un tramo, o todo, para revisar | `node motor/render.mjs <vídeo> [--desde s --hasta s] [--mitad]` |
| Hojas de revisión | `node motor/revisar.mjs <vídeo>` |
| Buscar, bajar, crear, mirar y mezclar sonidos | `node motor/efectos.mjs buscar \| bajar \| crear \| ver \| mezclar` |
| Rehacer solo un tramo | `node motor/retocar.mjs <vídeo> <desde> <hasta>` (`--final` deja también el vídeo final) |
| El vídeo final | `node motor/render.mjs <vídeo> --final` |

Cómo está hecho el motor y qué puede usar `video.tsx`: `motor/LEEME.md`.
