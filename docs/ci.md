# CI · workflow «Calidad»

Archivo: [`.github/workflows/ci.yml`](../.github/workflows/ci.yml). Se ejecuta en cada `push` y en cada `pull_request`, con un solo job, `verificar`, en `ubuntu-latest`. La variable `NEXT_PUBLIC_NEXO_API` del job es la URL pública de la API v2. No es un secreto: el navegador la ve de todos modos.

## Qué hace cada paso

| Paso | Para qué |
|---|---|
| `actions/checkout@v4` | Descarga el commit que se va a verificar. |
| `actions/setup-node@v4` (Node 22, `cache: npm`) | Instala Node 22, que cumple `engines` (`>=22.12`), y guarda en caché la carpeta de npm. |
| `npm ci` | Instala exactamente lo que dice `package-lock.json`. |
| `npm run lint` | ESLint en todo el repositorio. |
| `npm run typecheck` | `tsc` en la raíz, en `apps/web` y en `labs/signals`. |
| `npm test -- --run` | Vitest una sola vez, sin modo vigilancia. |
| `npm run build` | Build del laboratorio Vite (vuelve a pasar el typecheck). |
| `npm run build:web` | Build de producción de la app Next.js (`apps/web`). |
| `npm run build:signals` | Build del laboratorio de signals (`labs/signals`). |
| `npm run build:wasm` | Compila `wasm/potencia.wat` con wabt. |
| `npm run format:check` | Prettier sin escribir nada: falla si un archivo no tiene el formato del proyecto. |

Los cinco primeros comandos son los del workflow aprobado y van en ese orden. Los otros cuatro van después, cada uno en su propio `run`. En CI no se ejecuta Playwright.

## Por qué `npm ci` y no `npm install`

`npm ci` borra `node_modules` e instala solo lo que dice el lockfile. Si `package.json` y `package-lock.json` no coinciden, falla, en vez de reescribir el lockfile como haría `npm install`. Así CI prueba exactamente las versiones que subimos, y ninguna versión nueva puede colarse entre dos ejecuciones.

## Cómo se bloquea la integración

Cada `run` termina con su código de salida y no hay `continue-on-error` ni `|| true`. Si un paso falla, el job se detiene, los pasos siguientes quedan como *skipped* y el check `verificar` sale en rojo. La prueba se hizo en la rama `paso-27`, sin tocar main:

| Ejecución | Commit | Resultado |
|---|---|---|
| [48149915064](https://github.com/ValeR000/Nexo-S3/actions/runs/48149915064) | `7d54626` Paso 27: workflow de CI | Verde |
| [48150247455](https://github.com/ValeR000/Nexo-S3/actions/runs/48150247455) | `c6a1ae6` CI: prueba que falla a propósito | **Rojo**: `npm test` → `Tests 1 failed \| 489 passed (490)`. Lint y typecheck pasaron; `build` y lo que sigue quedaron *skipped*. |
| [48150474999](https://github.com/ValeR000/Nexo-S3/actions/runs/48150474999) | `653b0f8` CI: revertir prueba fallida | Verde: `Tests 490 passed (490)` y todos los builds. |

La prueba rota cambiaba el valor esperado de `normalizarIds` en `tests/normalizarIds.test.ts` de `[2, 9]` a `[2, 9, 99]`.

## Protección de main y despliegue

Regla de protección de rama en `main`, creada con `gh api` (`PUT /repos/ValeR000/Nexo-S3/branches/main/protection`):

- **Check obligatorio:** `verificar`. Si está rojo o pendiente, GitHub no deja fusionar el PR.
- **Se aplica también a administradores** (`enforce_admins`), así que tampoco yo puedo saltármela.
- **Sin revisiones obligatorias**, para poder fusionar sola cuando el check está en verde.
- **Sin force push ni borrado** de main.

Vercel (paso 28) desplegará la rama `main`. Como a main solo llega código con `verificar` en verde, lo que se despliega ya pasó lint, tipos, pruebas y los cuatro builds.
