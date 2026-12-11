# Cuánto invertir en anuncios sin tener sueldo fijo (Mauro, guion 2)

Lo que se probó, lo que falló y por qué, y lo que pidió el creador, con sus palabras.

## Encargo
- Tarea de ClickUp «Mauro_CuantoInvertirEnAnuncios_RRSS» (Gleinis). Guion: `GUION 02 - Cuanto invertir en anuncios - FINAL.pdf`.
- Cifras exactas, notas al pie obligatorias (comisión, coste por persona, tasa de cierre). En la escalera, la columna
  «$1.000 AL MES» fija y resaltada al final; solo se mueve la derecha. Cierra con «Mándaselo al colega…».
- Archivo final: `Mauro_CuantoInvertirEnAnuncios_Guion 2_v1.mp4`.

## Montaje
- Los archivos de «Gente que no califica» v3 (kit, fotos) no están en esta carpeta: kit rehecho en `kit.tsx` desde la
  receta (paleta petróleo, Poppins + DM Serif cursiva, logos FB/IG). Letras en `medios/fuentes`.
- Gancho: la ecuación 1 CASA = 8 MESES ya entera en el fotograma 0; la casa vendida reparte monedas a 8 meses de
  anuncios ($1.000 cada uno = $8.000). En «apaga… segundo mes» salta el interruptor y de MAR a AGO se apagan.
- Opción 1 (ilustración plana, gancho1.tsx): al creador le parece bien. Pidió ver una opción 2.
- Opción 2 (gancho2.tsx): estilo de las referencias, 3D con three.js. Balanza: casa vendida contra 8 bloques de
  meses de $1.000 en equilibrio; en «segundo mes» de MAR a AGO salen volando y la balanza se vence hacia la casa.
  En esta máquina el 3D solo renderiza con `--cpu` (sin GPU no hay contexto WebGL).
- Creador: «como concepto está bien, la ilustración la veo muy simple, la quiero más potente», «incluso con fondo
  claro». Rehecha la balanza como render de producto: latón con cadenas, pedestal torneado petróleo, casa con
  ventanas encendidas, setos y letrero, sombras y estudio de luz (drei: Environment/Lightformer, ContactShadows,
  RoundedBox). Dos fondos: claro (crema de estudio) y oscuro.
- Creador: «estos números y botones los veo aplastados». Causa: la textura de la cara de cada bloque tenía otra
  proporción que la cara (se estiraba a lo ancho). Ahora la textura se hace con la proporción exacta de la cara, logo de
  Facebook dibujado con su trazo y la cifra centrada. Las cadenas pasaban por delante de los números: ahora bajan
  rectas desde un aro, por los lados y por detrás.
