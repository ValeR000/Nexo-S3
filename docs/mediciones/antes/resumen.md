# Medición antes (2026-12-08)

Lighthouse 13.7.0, preset móvil, 3 ejecuciones por página. Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/130.0.0.0 Safari/537.36

| Página | Ejecución | Rendimiento | LCP (ms) | CLS | TBT (ms) | FCP (ms) | JS propio (KB) | Imágenes (KB) | Elemento LCP |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| inicio | 1 | 82 | 3927 | 0.096 | 116 | 2259 | 227.2 | 0 | Agrega la imagen de Ciudad Nexo con next/image (prioridad y tamaños declarados)… |
| inicio | 2 | 82 | 3931 | 0.096 | 107 | 2259 | 227.2 | 0 | Agrega la imagen de Ciudad Nexo con next/image (prioridad y tamaños declarados)… |
| inicio | 3 | 82 | 3930 | 0.096 | 96 | 2259 | 227.2 | 0 | Agrega la imagen de Ciudad Nexo con next/image (prioridad y tamaños declarados)… |
| **inicio** | **mediana** | **82** | **3930** | **0.096** | **107** | **2259** | **227.2** | **0** | |
| catalogo | 1 | 70 | 19559 | 0.096 | 90 | 2258 | 229.1 | 3218.6 | Retrato de Voltaria |
| catalogo | 2 | 68 | 19518 | 0.096 | 176 | 2259 | 229.1 | 3218.5 | Retrato de Voltaria |
| catalogo | 3 | 69 | 19404 | 0.096 | 120 | 2259 | 229.1 | 3218.5 | Retrato de Voltaria |
| **catalogo** | **mediana** | **69** | **19518** | **0.096** | **120** | **2259** | **229.1** | **3218.5** | |

JS ajeno a la app inyectado en la página (no se cuenta arriba): gc.kis.v2.scr.kaspersky-labs.com (155.4 KB).

## JS de primera carga por ruta (salida de build:web)

| Ruta | JS sin comprimir (KB) | JS gzip (KB) | Chunks |
| --- | ---: | ---: | ---: |
| / | 754.7 | 205.7 | 8 |
| /_not-found | 754.7 | 205.7 | 8 |
| /acerca | 754.7 | 205.7 | 8 |
| /catalogo | 757.8 | 207.2 | 9 |
| /coordinacion | 806.4 | 223.5 | 10 |
| /equipos | 815 | 226.2 | 10 |
| /formacion/[id] | 820.1 | 228.1 | 10 |
| /heroes/[id] | 754.7 | 205.7 | 8 |
| /ingresar | 804.5 | 223 | 10 |

## Peticiones a la API en la navegación típica

/catalogo → / → /formacion/1 → volver → /formacion/2 → volver → /catalogo (clics, sin recargar la página).

- Navegador: 12 {"graphql":2,"heroes":6,"equipos/asignaciones":4}
- Servidor (SSR): 5 {"catalogo":5}

| Paso | Navegador (acumulado) | Servidor (acumulado) |
| --- | ---: | ---: |
| abrir /catalogo | 0 | 1 |
| → / (clic en Campaña) | 0 | 2 |
| → /formacion/1 | 6 | 3 |
| ← volver a / | 6 | 3 |
| → /formacion/2 | 12 | 4 |
| ← volver a / | 12 | 4 |
| → /catalogo | 12 | 5 |
