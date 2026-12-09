# Licencias

La licencia y la versión de cada paquete se tomaron del campo `license` de su `package.json` instalado (`node_modules`), con las versiones exactas de `package-lock.json`.

## Dependencias principales (las usa la app o los laboratorios)

| Paquete | Versión | Licencia | Dónde |
| --- | --- | --- | --- |
| next | 16.5.1 | MIT | `apps/web` |
| react / react-dom | 19.3.1 (`apps/web`) y 18.3.1 (`labs/vite`, `labs/signals`) | MIT | app y laboratorios |
| zod | 4.6.7 | MIT | `packages/dominio`, `apps/web` |
| react-hook-form | 7.93.0 | MIT | `apps/web` |
| @hookform/resolvers | 7.0.12 | MIT | `apps/web` |
| @preact/signals-core / @preact/signals-react | 1.14.5 / 3.12.0 | MIT | `labs/signals` |

## Herramientas de desarrollo (no llegan al navegador)

| Paquete | Versión | Licencia |
| --- | --- | --- |
| typescript | 5.6.3 | Apache-2.0 |
| vite / @vitejs/plugin-react | 8.4.0 / 6.3.0 | MIT |
| vitest | 5.1.2 | MIT |
| @testing-library/react / dom / jest-dom | 16.3.3 / 10.4.2 / 8.0.0 | MIT |
| jsdom | 31.0.1 | MIT |
| @playwright/test | 1.65.2 | Apache-2.0 |
| eslint / typescript-eslint | 10.16.0 / 8.75.0 | MIT |
| prettier | 3.10.2 | MIT |
| wabt | 1.0.39 | Apache-2.0 |
| lighthouse | 13.7.0 | Apache-2.0 |
| tsx | 4.23.15 | MIT (llega con el paso 28) |

MIT y Apache-2.0 permiten usar, modificar y distribuir el código, conservando el aviso de copyright y la licencia. Apache-2.0 incluye además una licencia de patentes. Ninguna obliga a publicar el código de NEXO. El resto del árbol (dependencias transitivas) se puede revisar con `npm ls --all` y el campo `license` de cada paquete.

## Recursos visuales

| Recurso | Origen | Uso |
| --- | --- | --- |
| Arte de los héroes (retratos y cuerpos completos en atlas) | API docente: `https://frontend-ucaldas-yanethm.fly.dev/imagenes/nexo/` y el catálogo `/api/nexo/v1/catalogo` | Uso educativo permitido por el enunciado del reto NEXO. No se copia al repositorio: se carga desde la API (con `next/image`, solo desde esa carpeta; `apps/web/next.config.ts` → `images.remotePatterns`). No se usa fuera del reto. |
| DM Sans | Google Fonts (Colophon Foundry) | SIL Open Font License 1.1: libre para usar, incluir y redistribuir, sin venderla sola. Prevista en el paso 35 con `next/font` (ver el comentario en `apps/web/app/layout.tsx`). |
| Space Grotesk | Google Fonts (Florian Karsten) | SIL Open Font License 1.1, con las mismas condiciones. Prevista en el paso 35 con `next/font`. |

`next/font` descarga las fuentes al construir y las sirve desde el propio sitio, así que el navegador no las pide a Google.

## Código aprobado por la plataforma

Los archivos marcados como «código que pasó las pruebas de la plataforma» (por ejemplo `packages/dominio/normalizarIds.ts`, `packages/dominio/revisarEntrega.ts` y `apps/web/lib/operaciones.ts`) son material del curso. Se usan tal cual, sin cambios, para el reto.
