# Performance web de apps/web (paso 25)

Medido el 2026-12-08 en el mismo equipo y con el mismo script antes y después de los cambios: Intel Core i7-12650H, 16 GB, Windows 11, Google Chrome 130 headless. Lighthouse 13.7.0 con el preset móvil (Moto G Power emulado, 4G lenta simulada, CPU ×4), 3 ejecuciones por página. La tabla da la **mediana**. Los informes completos están en `docs/mediciones/antes/` y `docs/mediciones/despues/`.

| | Antes | Después |
| --- | ---: | ---: |
| **/** · LCP | 3 930 ms | 3 763 ms |
| **/** · CLS | 0,096 | 0,096 |
| **/** · TBT | 107 ms | 52 ms |
| **/** · Rendimiento | 82 | 84 |
| **/catalogo** · LCP | 19 518 ms | 3 988 ms |
| **/catalogo** · CLS | 0,096 | 0,096 |
| **/catalogo** · TBT | 120 ms | 48 ms |
| **/catalogo** · Rendimiento | 69 | 82 |
| Imágenes descargadas en /catalogo | 3 218 KB | 148 KB |
| JS de primera carga (gzip) · / y /heroes/[id] | 205,7 KB | 144,9 KB |
| JS de primera carga (gzip) · /catalogo | 207,2 KB | 146,6 KB |
| JS de primera carga (gzip) · /formacion/[id] | 228,1 KB | 233,8 KB |
| Peticiones a la API en el navegador (navegación típica) | 12 (6 a /heroes) | 9 (3 a /heroes) |
| Peticiones a /catalogo desde el servidor (SSR) | 5 | 5 |

La navegación típica es: /catalogo → / → /formacion/1 → volver → /formacion/2 → volver → /catalogo, con clics y sin recargar. Las otras peticiones del navegador son 2 de GraphQL (briefing) y 4 a /equipos y /asignaciones (datos privados, sin caché).

## Cómo reproducir

`node scripts/performance/medir.mjs antes|despues`, con el puerto 3000 libre. El script hace `npm run build:web` y lee el JS por ruta de `.next/diagnostics/route-bundle-stats.json` (Next 16 ya no lo imprime en el build). Después ejecuta `next analyze --output`, arranca `next start`, pasa Lighthouse 3 veces por página y recorre la navegación con Playwright. Cuenta las peticiones del navegador y también las del servidor, con un `fetch` instrumentado solo para medir.

## Qué cambió

- **Imágenes con `next/image`:** era el problema principal. El LCP de /catalogo era el primer retrato, recortado del atlas `agentes.png` (PNG de 3,3 MB). Ahora `Retrato` usa `next/image` con `sizes` igual al ancho real del atlas dibujado, y Next lo sirve en WebP de 640 px (65 KB). El primer retrato y el del expediente se precargan con `preload` y `fetchPriority="high"`, porque `priority` está obsoleto en Next 16. El resto se carga en diferido (`lazy`).
- **Portada:** tiene imagen nueva con `preload` y tamaños declarados. Es el atlas de cuerpos completos, porque la API no publica una imagen de la ciudad.
- **Caché del catálogo público:** `cacheCatalogo.ts` es el código aprobado, y `catalogoCliente.ts` lo aplica solo a los héroes. Al pasar de una formación a otra el planificador ya no vuelve a pedir las 3 páginas de héroes. «Actualizar» (en el planificador y en /catalogo) invalida la caché y recarga.
- **Carga diferida de Zod:** el proveedor de sesión (en el layout) importaba Zod de forma estática, así que estaba en el JS de primera carga de todas las rutas. Ahora `lib/acceso.ts` lo carga con `import()` al validar, y el «Actualizar» de /catalogo carga la caché al pulsarlo. Así se quitaron unos 60 KB gzip de primera carga en /, /catalogo, /acerca y /heroes/[id].
- **Lo que no se difirió:** no usé `next/dynamic` en «Guardar equipo» ni en el diálogo de confirmación. El primero se ve al cargar y el segundo es pequeño y siempre está montado, y la guía de Next dice que esos se importan de forma normal.

## Limitaciones

- **Son datos de laboratorio**, de un solo equipo, con red y CPU simuladas. Sirven para comparar el antes con el después, no para saber qué vive una persona real. No hay datos de campo: no hay INP real, y TBT no equivale a INP porque solo mide bloqueos durante la carga, sin interacciones.
- **La API docente es remota (fly.dev).** Su latencia entra en el SSR. Las 5 peticiones del servidor a /catalogo no cambian, porque esta caché es solo del navegador.
- **El antivirus del equipo inyecta un script de 155 KB en cada página.** Se excluyó del «JS propio», pero sí afecta a TBT por igual antes y después.
- **Bytes totales:** Lighthouse ve casi el mismo JS total en / (227 → 232 KB), porque los `<Link>` precargan después el código de /formacion, que incluye Zod. Esa descarga tiene prioridad baja y ya no retrasa la hidratación: el TBT bajó a la mitad.
- **CLS de 0,096:** lo provoca el pie de página, que se mueve cuando el contenido sustituye al esqueleto de carga. Igual antes y después, y por debajo de 0,1 (bueno); queda pendiente.
- **/formacion/[id] sube 5,7 KB gzip**, por `next/image` y la caché, y sigue cargando Zod porque valida los héroes.
