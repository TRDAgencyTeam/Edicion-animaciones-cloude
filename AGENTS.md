# Reels virales

Esta carpeta hace reels verticales con la IA que la está leyendo, en el ordenador de quien la abre. Le das una idea
(«¿por qué Uber no te manda el coche más cercano?», «hazme un vídeo que venda mi curso») y sale un vídeo hecho para que
la gente se quede y lo envíe, listo para publicar. Nada se publica solo.

## Al abrir la carpeta

- **«Configúrame», «set me up» o es la primera vez:**
  1. `node motor/doctor.mjs`, e instala tú lo que falte (`npm install` en esta carpeta, ffmpeg, Node 20 o más).
  2. Si no hay clave de voz, `node motor/clave.mjs`: abre una página para pegarla.
  3. Si no existe `preferencias.md`, pregunta en un solo mensaje:
     - en qué idioma y para quién son sus vídeos;
     - su cuenta, que sale en el cierre si se enseña la red donde publica;
     - cómo quiere cerrarlos (por ejemplo «Sígueme, y envíaselo a ese amigo que…»);
     - qué voz quiere: la de partida (español de España, rápida y expresiva) u otra.

     Guárdalo en `preferencias.md` con sus palabras.
  4. Dile en una línea que ya puede pedir un vídeo.
- **Cualquier petición de vídeo, guion o ideas para vídeos:** lee `preferencias.md` y `COMO-SE-HACE.md` entero, y
  síguelo. Las referencias se miran para entender por qué funcionan. Si el creador no elige estilo, el vídeo se ve
  como Táctil, Metro y Teclado (`COMO-SE-HACE.md` §4), pero nunca se copian sus planos ni sus frases.
- **«Doctor» o algo se rompe:** `node motor/doctor.mjs`, y lee el error: el motor dice qué falta y dónde.

## La carpeta

```
COMO-SE-HACE.md   qué hace que un vídeo se vea y se comparta, y cómo se hace uno, con las paradas del creador
referencias/      vídeos que funcionaron y por qué (referencias/LEEME.md); tactil, metro y teclado, el estilo de partida
motor/            las herramientas (voz, sonidos, render, revisión) y el motor del vídeo (motor/LEEME.md)
proyectos/        un vídeo por carpeta
salida/           los vídeos terminados
preferencias.md   lo que el creador quiere para todos sus vídeos, con sus palabras (se pregunta al configurar)
.env.local        la clave de la voz; nunca se enseña ni se comparte
```

## Las pocas reglas fijas

- **Habla con el creador en su idioma, corto y claro.** Enséñale lo que va a ver (el guion, los primeros fotogramas,
  el gancho, el vídeo) y pregúntale solo lo que solo él puede decidir. Lo de dentro es tuyo: no le cuentes qué
  herramientas usas ni cómo mides.
- **Nunca le pidas que ejecute un comando.** Tienes una terminal: instalar o arreglar la máquina es trabajo tuyo. Si
  algo falla por la máquina, arréglalo y apúntalo en `maquina.md`.
- **Nunca pidas una clave en el chat:** `node motor/clave.mjs`.
- **Nunca publiques ni envíes nada en su nombre.** Lo que cueste dinero (créditos, servicios), solo con su permiso.
- **Sin subagentes ni agentes en paralelo**, salvo que él diga que sí cuando se lo preguntes. Y sin dos renders a la
  vez: pueden colgar el ordenador.
- **Cada vídeo sale de su tema.** No copies otro proyecto de `proyectos/` salvo que el creador te pida cambiar ese.
- **Lo que pruebas y lo que falla va a `notas.md` del vídeo.** Tus scripts de prueba, a tu carpeta temporal. `motor/`
  y `referencias/` no se tocan al hacer un vídeo; si mejoras el motor, dilo.
- **Lo que el creador quiere para todos sus vídeos** («a partir de ahora», «nunca quiero») va a `preferencias.md`,
  con sus palabras. Tus conclusiones no son preferencias suyas. No guardes en tu memoria cómo se hacen los vídeos:
  está aquí.
- **Un vídeo por conversación:** el siguiente, en una conversación nueva.
