# Medición despues (2026-12-08)

Lighthouse 13.7.0, preset móvil, 3 ejecuciones por página. Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/130.0.0.0 Safari/537.36

| Página | Ejecución | Rendimiento | LCP (ms) | CLS | TBT (ms) | FCP (ms) | JS propio (KB) | Imágenes (KB) | Elemento LCP |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| inicio | 1 | 85 | 3695 | 0.096 | 49 | 2260 | 232 | 123.9 | Los dieciocho héroes de Ciudad Nexo, de cuerpo entero, con su equipo de misión |
| inicio | 2 | 84 | 3765 | 0.096 | 52 | 2258 | 232 | 123.9 | Los dieciocho héroes de Ciudad Nexo, de cuerpo entero, con su equipo de misión |
| inicio | 3 | 84 | 3763 | 0.096 | 60 | 2257 | 232 | 123.9 | Los dieciocho héroes de Ciudad Nexo, de cuerpo entero, con su equipo de misión |
| **inicio** | **mediana** | **84** | **3763** | **0.096** | **52** | **2258** | **232** | **123.9** | |
| catalogo | 1 | 82 | 3995 | 0.096 | 48 | 2407 | 239.6 | 148.1 | li > article > div > img |
| catalogo | 2 | 82 | 3988 | 0.096 | 40 | 2407 | 239.6 | 148.1 | li > article > div > img |
| catalogo | 3 | 82 | 3988 | 0.096 | 56 | 2407 | 239.6 | 148.1 | li > article > div > img |
| **catalogo** | **mediana** | **82** | **3988** | **0.096** | **48** | **2407** | **239.6** | **148.1** | |

JS ajeno a la app inyectado en la página (no se cuenta arriba): gc.kis.v2.scr.kaspersky-labs.com (155.4 KB).

## JS de primera carga por ruta (salida de build:web)

| Ruta | JS sin comprimir (KB) | JS gzip (KB) | Chunks |
| --- | ---: | ---: | ---: |
| / | 476.7 | 144.9 | 8 |
| /_not-found | 462.2 | 139.4 | 7 |
| /acerca | 462.2 | 139.4 | 7 |
| /catalogo | 480.9 | 146.6 | 8 |
| /coordinacion | 809.8 | 224.2 | 10 |
| /equipos | 818.5 | 226.7 | 10 |
| /formacion/[id] | 838.6 | 233.8 | 10 |
| /heroes/[id] | 476.7 | 144.9 | 8 |
| /ingresar | 802.5 | 221.9 | 10 |

## Peticiones a la API en la navegación típica

/catalogo → / → /formacion/1 → volver → /formacion/2 → volver → /catalogo (clics, sin recargar la página).

- Navegador: 9 {"graphql":2,"heroes":3,"equipos/asignaciones":4}
- Servidor (SSR): 5 {"catalogo":5}

| Paso | Navegador (acumulado) | Servidor (acumulado) |
| --- | ---: | ---: |
| abrir /catalogo | 0 | 1 |
| → / (clic en Campaña) | 0 | 2 |
| → /formacion/1 | 6 | 3 |
| ← volver a / | 6 | 3 |
| → /formacion/2 | 9 | 4 |
| ← volver a / | 9 | 4 |
| → /catalogo | 9 | 5 |
