# Reel recorrido casa modelo Shenandoah (Mattamy Homes, Port St. Lucie) para Andrea Hidalgo: ~45 s, ritmo pausado, sin voz, música de fondo y textos cortos

Lo que se probó, lo que falló y por qué, y lo que pidió el creador, con sus palabras.

## Reel Shenandoah (Andrea Hidalgo) – 15/12/2026
- Material: «Shenandoah floor plan.mp4» (2:48, 886×1920, sin sonido). Referencia IG DFbh1_dvy7w (12 s, otra casa con piscina).
- El guion técnico describe la casa de la referencia (piscina, lanai); el material no tiene piscina. Valentina aprobó el recorrido adaptado:
  fachada 3–10.5 · recibidor 12.5–17 · sala/comedor 28–35 · cocina 38–46 · habitación principal 133–141 · patio 56–70 (segundos del material), fundidos de 0,6 s, 46 s en total.
- Sin voz (no hay grabación de Andrea). Textos cortos en Figtree con datos del cartel (4 hab, 2.5 baños, 2,582 sq ft) y de la URL (Cadence at Tradition, Port St. Lucie).
- Cierre provisional: «¿Te la imaginas tuya? / Escríbeme y te cuento más» (la llamada a la acción no venía en el guion).
- Música: «background music» de ZHRØ (freesound, CC BY 4.0): hay que nombrar al autor en el texto de la publicación. Magnific: solo 6 créditos, la música cuesta 80–960.
- Montaje con ffmpeg (montar.py), no con Remotion: es vídeo real, sin animación.
- Correcciones de Valentina: sin textos; dejar entero el plano de la puerta (antes se cortaba feo) y quitar el tramo de pared/consola (8–10 s). Ahora: fachada y puerta 3–12.9 · pasillo 13.1–14.4 · pasillo a comedor y sala 24–35 · cocina 38–46 · habitación 133–141 · patio 56–67. 46 s.
- Corrección 3 de Valentina: quitar 9–10 s (puerta muy cerca) y que la música suene desde el principio y case con las transiciones.
  La pista tiene ~2 s de silencio al inicio: ahora empieza en su segundo 2.72, y los fundidos caen en los arranques de frase y compases de la música (≈103 BPM, compás 2.32 s): 8.70, 9.28, 17.92, 24.88, 31.84, 38.66; final 43.30 en compás.
  En el patio se quitó la columna y las plantas de cerca (64–67 s del material, con un salto que ya trae el original); el cierre es la casa vista desde el jardín (68–72.9).
- Corrección 4 de Valentina: quitar 7–8 s (pasando la columna del porche) y pasar de la puerta directo al comedor, sin el pasillo.
  Ahora: fachada 3–10 → salto corto (0,2 s) a la puerta 11–12 a 1/2,2 de velocidad (minterpolate) para sostenerla y que el fundido al comedor siga cayendo en 8,70 → comedor y sala 24–33.82. El resto, igual. 43,3 s.
- Corrección 5 de Valentina: quitar 32–38 s (patio con parque y zona cubierta) y poner antes de la habitación la sala de estar de arriba (1:26 del material).
  Ahora: fachada → puerta → comedor y sala → cocina → sala de estar 85.4–92.96 → habitación 133–140.42 → casa desde el jardín 68–72.94. Fundidos en los mismos tiempos de la música. 43,3 s.

## Versión 2 (después de la revisión)
- Valentina: muy lento, la música lo hace más lento, tomas inestables; más rápido, 43–45 s, se pueden añadir habitaciones.
- montar2.py: cada plano estabilizado con vidstab (smoothing 24, zoom 6 %), acelerado ×1,73 (fachada y puerta ×1,37, cierre ×1,21), 13 planos y cortes en el pulso de la música, con fundidos de 0,2 s.
- Música nueva: «Free Uplifting Music» de Seth_Makes_Sounds (freesound, CC0, no hace falta nombrarlo), 103,5 BPM. La anterior (ZHRØ) ya no se usa.
- Planos: fachada · puerta · comedor de diario · comedor y sala · cocina · sala de estar · habitación azul · habitación rosa · habitación principal · baño principal · vestidor · habitación principal (ventana) · la casa desde el jardín. 43,4 s.
- A Valentina no le gustó «Free Uplifting Music». Opciones de música (mismo montaje, cortes reajustados al pulso de cada una; `python3 montar2.py <salida> summer|futurepop`):
  1. «Inspiring Advertising – Upbeat Summer Corporate» de Rafael Krux (CC BY 4.0), 120 BPM, desde el segundo 7,98 de la pista. 43,4 s.
  2. «Dance (Upbeat Creative Future Pop)» de Infraction (CC BY 3.0), 105,5 BPM, desde el segundo 13,8. 43,2 s.
  Las dos piden nombrar al autor al publicar. Están en salida/opciones-musica/.
- Valentina eligió la opción 2 (Infraction, «Dance»). Corrección: salto en 34–35 s (el vestidor acababa en una pared vacía y saltaba a la habitación).
  Vestidor recortado a 153.4–156.9 (acaba en las perchas) y fundido de 0,6 s en ese corte. Versión final en salida/AndreaHidalgo_Proyecto-Shenandoah_14122026_RRSS.mp4, 43,2 s.
  Al publicar: «Música: Dance de Infraction (CC BY 3.0)».
- Seguía viéndose raro el paso vestidor → habitación (en el material también hay un corte ahí y la habitación ya salía antes). Se quitó el plano «habitación principal, ventana»; el vestidor pasa con fundido de 0,6 s al cierre (la casa desde el jardín). Se alargaron habitación principal, baño, vestidor y cierre. 43,2 s.
- Valentina: «estabiliza más para que no se muevan». Medido (correlación de fase sobre el vídeo): el material NO tiembla (va con estabilizador de mano);
  lo que se mueve son los giros de cámara de un lado a otro (0,1–0,4 Hz), y al acelerarlos ×1,7 se notan bruscos. vidstab con paredes lisas añadía saltos
  (sacudidas en la cocina 0,057 → 0,087) y con más suavizado era peor; un estabilizador propio (estabilizar.py, traslación + recorte) tampoco mejoraba: los giros son más anchos que el margen de recorte.
  Solución v4: sin vidstab, tramos más quietos de cada cuarto (elegidos midiendo el giro) y menos acelerados (×1,25). Vídeo entero: velocidad de giro 3,93 → 2,68 y sacudidas 0,396 → 0,271 (−31 %).
- Valentina: tomas un poco más lentas, máximo 45 s, se pueden quitar cosas. v5: casi a velocidad real (×0,94–1,23), 44,9 s.
  Fuera comedor de diario, habitación rosa y vestidor. Planos: fachada · puerta · comedor y sala · cocina · sala de estar · habitación azul · habitación principal · baño principal · la casa desde el jardín.
  Movimiento medido: giro 2,72 → 2,16, sacudidas 0,269 → 0,104.
