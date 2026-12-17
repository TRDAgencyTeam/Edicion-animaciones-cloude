# VeronicaV_BoliviaIAAnimado_Guion 1: conversación animada Verónica + empresario boliviano sobre Domus Brickell Center (vacacionar en familia y rentarlo el resto del año)

Lo que se probó, lo que falló y por qué, y lo que pidió el creador, con sus palabras.

## Encargo
ClickUp 1dfjxwvbduk (Alex). Guion cerrado por el cliente (doc de solicitud, pestaña Guion 1): no se reescribe.
Cifras dichas en letras para la voz: «cien canales», «quinientos mil dólares». En pantalla: «Desde USD $500.000».
Renders del kit Domus (Drive, carpeta 1RhbbgjUj-UIMNcwt4yyPoo-2phmItR9v): piscina, sala, habitación, torre (closeup de día).
Las dos tomas de torre a pantalla completa (Nightime Hero, Daytime Exterior) pasan de 10 MB y el conector no las baja.

## Voces propuestas
Verónica: Renata (vTh15aXpXCElYDOJnJK0), latina neutra. Empresario: Mayk (rvkKrzjt4AvjaecZ0LRq), latino neutro, adulto.

## Estilo propuesto (pendiente de visto bueno)
Noche cálida y premium: fondo azul noche casi negro, luz ámbar/oro en lo importante, personajes en ilustración plana,
renders reales de Domus dentro de pantallas y ventanas. Subtítulo abajo (arriba: 1250, con borde) porque arriba va el
titular del gancho y la acción.
Gancho (E1): el teléfono del empresario con sus fotos de Miami y la videollamada de Verónica entrando; titular
«Tu departamento en Miami: vacaciones con tu familia y renta el resto del año» (no promete «se paga solo»).
Probado y descartado: fotos de Miami ilustradas a mano (se veían pobres al lado de los renders) y una mano sujetando el
teléfono (tapaba la columna de botones y quedaba tosca).

## Voz (bloqueada)
Alex aprobó estilo y voces (Renata + Mayk). La conversación se hace en una sola toma con text-to-dialogue (eleven_v3),
una línea de guion.txt por turno, alternando empresario / Verónica; luego `voz.mjs --toma` para alinear.
ElevenLabs sin créditos: plan Starter, quedan 5 de 30.000; la toma completa pide unos 650. Se renuevan en unos 8 días
(después de la entrega del jueves 17). mp3_44100_192 no está en Starter: usar 128.
Alex pidió voces gratis. Muestras en revision/voces/ (A/B Kokoro: Dora con Alex o Santa; C/D Piper: Claude MX o
Daniela AR con Ald). Licencias de uso comercial: Kokoro Apache-2.0; Piper claude Apache-2.0, ald Unlicense, daniela CC BY-SA
(pide atribución). Transcritas con whisper local: todas se entienden; en las masculinas «Verónica» arranca comida
(sale «Perónica»): dejar un respiro antes de la primera palabra.
