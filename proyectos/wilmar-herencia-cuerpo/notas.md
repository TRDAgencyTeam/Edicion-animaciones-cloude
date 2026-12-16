# Cuerpo común de Wilmar · Herencia (de «En Colombia…» al final)

- `cuerpo.tsx` lo importan `wilmar-herencia-a|b|c/video.tsx`: cada uno pone su gancho hasta 8 fotogramas antes de «En»
  y entra aquí con un latigazo (zoom + giro + desenfoque) y un whoosh.
- Mismo lenguaje que el gancho C: nueve paneles oscuros con borde dorado que flotan en 3D y un reflejo que los barre;
  la cámara salta de detalle en detalle en cada palabra, con giro propio en cada plano y golpes de zoom en 9 %, «suena
  bien», «herencia», «veintinueve», «reales» y «regístrate».
- Solo cifras del guion: 9 %, 45 millones, 29 y 30 de enero, Bogotá, Hotel La Fontana. La inflación y la moneda se
  enseñan sin números (barra que el rojo se come, moneda que gira, zigzag).
- `efectos-cuerpo.json`: los 49 sonidos del cuerpo; se copian al final de cada `efectos.json` de a, b y c.
- Primera prueba: los textos se cortaban por el zoom (45.000.000 a 1.4, «portafolio conservador» a 1.6) y el
  subtítulo blanco no se leía sobre la entrada color crema. Arreglado: zoom máximo ~1.25 en textos largos y una
  franja oscura suave detrás del subtítulo.
- Alex pidió el título fijo «La cuenta que casi nadie hace con una herencia de 500 millones» en cajas blancas con
  letra negra (como su referencia). Va arriba en y 272–515 todo el vídeo (`Titulo` en cuerpo.tsx); la escena entera
  se encoge al 80 % hacia abajo (origen 540, 1520) para dejarle sitio sin tapar lo importante.
