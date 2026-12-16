# Wilmar · Evento Bogotá enero · Guion 2: la cuenta que casi nadie hace con una herencia de 500 millones (estilo pizarra, rehecho tras corrección de Dani)

Lo que se probó, lo que falló y por qué, y lo que pidió el creador, con sus palabras.

## Encargo (ClickUp «Wilmar_EventoBOGEneroIAAnimado_Guion 2», 15-12-2026)
- Guion: el de la pestaña del documento de solicitud, ya corregido y aprobado (se dice tal cual; cifras en palabras para la voz).
- Estilo pedido: pizarra animada, mini masterclass; voz IA femenina con acento colombiano; título superior fijo; 9:16; ~55 s.
- La v1 la devolvió Dani: «no se ve visualmente bonito… el fondo se ve muy pixelado». Alex pidió arrancarlo de cero.

## Decisiones
- Pizarra lisa, sin grano ni textura de tiza (la causa del «pixelado»): degradado verde pizarra casi negro, manchas de
  borrador muy difuminadas, viñeta. Letra a mano Caveat 700 (en medios/, OFL), blanco + oro, rojo coral para lo que resta.
- Un marcador azul y oro escribe cada cosa cuando la voz la dice; la cámara viaja por la pizarra (no hay cortes):
  gancho → números → lo que resta → «al otro lado» (USD) → evento → botón.
- palabras.json es PROVISIONAL (tiempos estimados) hasta que haya voz: cuando voz.mjs la haga, todo se reengancha solo.

## Voz
- ElevenLabs: sin créditos (quedan 48, hacen falta ~350). Voz elegida allí: Claudia Isabel (colombiana, cálida).
- Fish Audio: clave guardada en el entorno pero la API responde 401. Candidata: «Colombiana IA» (e296306da5d449999f6e35c2b9f60aea).

## 16-12 · Voz de Sofía y 4 ganchos
- Alex subió la locución (vo_sofia.mp3, 54,5 s) y pidió ignorar las indicaciones de ClickUp: solo vale el guion.
  Ya no hay título fijo ni obligación de pizarra.
- Alineación: ElevenLabs sin créditos (ni para alinear). Se hizo con faster-whisper «medium» en local; dice el guion
  palabra por palabra. Las cifras («500», «9 %», «45», «29», «30») se repartieron entre sus palabras del guion.
  palabras.json ya es el real (no recortado: la toma va tal cual en medios/voz.mp3).
- Ganchos propuestos (código en ganchos/): A · los 50 fajos de billetes en 3D con el contador subiendo a 500.000.000;
  B · la calculadora del móvil con 500.000.000 y el dedo pulsando «×»; C · el cheque «Páguese a mis hijos» firmado, con
  círculo rojo en la cifra; D · la pizarra limpia.
