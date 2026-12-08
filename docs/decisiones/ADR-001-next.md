# ADR-001 · Next.js (App Router) para la app de NEXO

- **Estado:** aceptada
- **Fecha:** 2026-12-07
- **Paso:** 15 (tema 4.4 · Meta-frameworks)

## Contexto

Hasta el paso 14, NEXO vive en `labs/vite`: una SPA con Vite y React 18 que pide el catálogo a la API v1 (solo lectura) desde el navegador. Desde el paso 15 la app tiene que:

- usar la API v2, con sesión, equipos, asignaciones y GraphQL;
- tener rutas propias que se puedan abrir y recargar directamente (`/catalogo`, `/heroes/[id]`, `/formacion/[id]`, `/equipos`, `/ingresar`, `/coordinacion`);
- responder 404 de verdad cuando un héroe no existe, y mostrar pantallas de carga y de error por ruta;
- reutilizar la lógica de `packages/dominio` (tipos, esquemas Zod, carga) sin copiarla.

## Opciones

| | Seguir con Vite (SPA) + un enrutador cliente | Next.js 16 (App Router) |
| --- | --- | --- |
| Rutas | Hay que añadir un enrutador (por ejemplo React Router) y configurar el servidor para que cualquier URL devuelva `index.html`. | Cada carpeta de `app/` es una ruta; `[id]` es un segmento dinámico. Recargar `/heroes/7` funciona sin configuración extra. |
| Dónde se piden los datos | En el navegador, después de cargar el JavaScript (`useEffect`): primero se ve «Cargando…». | En el servidor (componentes de servidor `async`): el HTML ya llega con los héroes. |
| 404 | La SPA siempre responde 200 con `index.html`; el «no encontrado» solo es visual. | `notFound()` responde HTTP 404 y muestra `not-found.tsx`. |
| Carga y errores | A mano, con estado en cada componente (lo hicimos en `useCatalogo`). | Convenciones por segmento: `loading.tsx` (Suspense), `error.tsx` (límite de error con `retry`), `not-found.tsx`. |
| Variables de entorno | `VITE_*`, siempre visibles en el navegador. | `NEXT_PUBLIC_*` para el navegador; las demás quedan solo en el servidor (útil para lo que llegue con la sesión). |
| Complejidad | Menor: todo es cliente y el build es estático. | Mayor: hay que distinguir componentes de servidor y de cliente, y el despliegue necesita un servidor Node o Vercel. |
| Velocidad de desarrollo | Arranque y HMR muy rápidos. | También rápidos con Turbopack, aunque el build es más pesado. |

## Decisión

Usar **Next.js 16.5.1 con App Router** en `apps/web` (creada con `create-next-app` y el esqueleto de `plantillas/web`). Mantener `labs/vite` sin cambios como laboratorio de los pasos 1 a 14.

## Consecuencias

- `/catalogo` y `/heroes/[id]` son componentes de servidor que usan `cargarHeroes` y `cargarHeroe` de `packages/dominio`, validados con Zod. El alias `@dominio/*` está en `apps/web/tsconfig.json`. No hace falta `transpilePackages`: con `turbopack.root` en la raíz del repositorio (lo trae `next.config.ts` del esqueleto), Turbopack compila los archivos de `packages/dominio` directamente.
- `/catalogo` usa `connection()`: se renderiza en cada petición y no durante `next build`. Así el build no depende de que la API esté disponible. La caché llega en el paso 25.
- `loading.tsx` está en `app/catalogo/` y no en `app/`. Si estuviera en la raíz, también envolvería `/heroes/[id]` en un `<Suspense>`: el streaming empezaría antes de `notFound()` y la respuesta saldría con HTTP 200 en lugar de 404 (lo comprobamos con `next start`). Si el paso 16 pide `app/loading.tsx` para la campaña, habrá que tenerlo en cuenta.
- `error.tsx` es un componente cliente. En Next 16 recibe `error: unknown` y `retry()`, ya no `reset()`. En producción el mensaje real de un error de servidor no llega al navegador, solo un `digest`.
- Hay dos versiones de React en el repositorio: 18.3.1 en `labs/vite` y 19.3.1 en `apps/web`. npm instala la 19 dentro de `apps/web/node_modules`. Las pruebas de componentes de la raíz siguen con React 18.

### Gestor de paquetes: un workspace de npm y un solo lockfile

El proyecto exige un solo gestor (npm) y un solo `package-lock.json` en la raíz. `create-next-app` instala por su cuenta y crea `apps/web/package-lock.json` y `apps/web/node_modules`. Por eso:

1. Se ejecutó con `--skip-install`, así no se generó ningún lockfile dentro de `apps/web`.
2. El `package.json` raíz declara `"workspaces": ["apps/web"]` y `npm install` se ejecuta solo desde la raíz. Resultado: un único `package-lock.json` con las dependencias del laboratorio y de la app.
3. Las versiones de `apps/web/package.json` son exactas. TypeScript 5.6.3, ESLint 10.16.0 y `@types/node` 22.20.7 coinciden con las de la raíz para no duplicarlas.
4. Los scripts de la raíz llaman a la app con `-w web`: `dev:web`, `build:web` y `typecheck`, que también ejecuta `next typegen && tsc --noEmit` en `apps/web`.

Alternativa descartada: dejar `apps/web` como proyecto independiente con su propio lockfile. Rompía la regla del lockfile único y obligaba a instalar en dos carpetas.
