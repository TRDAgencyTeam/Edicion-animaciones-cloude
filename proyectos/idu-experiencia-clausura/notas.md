# idu-experiencia-clausura

Sale del montaje de idu-diplomados (versión 4), partido con idu-diplomados/fuentes/dividir.py: imagen y voz cortadas
por fotogramas del montaje, palabras, cortes y apoyos trasladados. Subtítulos con idu-diplomados/fuentes/subs.py idu-experiencia-clausura.

- Pedido: presentaciones solo con el rótulo (sin subtítulo), bajado a donde iba el subtítulo; todos los subtítulos del
  tamaño de «BIM manager del Instituto» (56 px; solo bajan si la línea no cabe); sin «buenos días» (corte seco, sin
  fundido, a propósito); cierre con el logo y el eslogan; sin música por ahora.
- «Eder Rodríguez» en el subtítulo (el audio dice «Rodríguez»; el nombre lo dio el cliente).
- Tramos del montaje v4: 0:00–0:18 y 1:39–final.

## Ronda 6
- La imagen iba hasta 12 fotogramas atrasada: el montaje con `-t` perdía fotogramas en cada trozo y los cortes reales caían
  después de las transiciones (por eso en el 0:16 se veía Sebastián de cerca justo después de las franjas). La base se
  rehace desde las fuentes, fotograma a fotograma (`idu-diplomados/fuentes/rehacer_base.py`). Ahora todos los cortes caen en su sitio.
- La cortinilla es ahora una banda noche con las franjas que tapa la pantalla entera en el corte. Va en cada cambio de
  momento o de persona: 4.2 (Sebastián → Astrid), 9.0 (Astrid → Sebastián) y 17.27.
- Empalmes (fundido real: la toma que sale sigue medio segundo, `medios/colas`, `fuentes/colas.py`): 39.57 y 60.07.
- foto3 (el grupo) de 63.0 a 70.07, recorriéndola de izquierda a derecha todo el rato.
- Ronda 7: el cliente prefiere la cortinilla de solo líneas (la banda noche «se ve muy pesada»); vuelve la de antes.
  El corte 4.2 (Sebastián → Astrid) pasa a ser un desvanecido (empalme), no cortinilla.
