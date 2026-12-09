# NEXO · Taller guiado

NEXO es el frontend de un cuartel de héroes. Se explora y se filtra el catálogo, se ve la ficha de cada héroe, se arma un equipo de hasta 4 integrantes para una misión y se validan su presupuesto y sus roles. Después se guarda en la API, se asigna a la misión y se recupera, edita o elimina; quien tiene rol coordinador ve además una vista de coordinación.

Es el reto 4 del curso de Frontend (taller de 36 pasos). **Solo es frontend:** la API, la base de datos y la autenticación son de la docente (`https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2/`). Este repositorio no tiene backend.

| | |
| --- | --- |
| Producción | https://nexo-s3.vercel.app (Vercel, desde `main`; ver [docs/despliegue.md](docs/despliegue.md)) |
| Commit de entrega | [`3392d62`](https://github.com/ValeR000/Nexo-S3/commit/3392d626333cb1c26ac2d67ce43f4daefe69225f) (merge del PR #47 en `main`, 2026-12-09). Es el commit entregado: contiene el código, las pruebas y las 29 evidencias completas (`npm run revisar-entrega` → `lista=true`), con el rediseño visual basado en la referencia de la docente publicado en producción, la prueba de recorrido con sesión pasando contra producción, la auditoría de accesibilidad con axe sin violaciones en producción (12/12) y la Campaña mostrando también las misiones publicadas por la cuenta con sesión ([INC-14](docs/incidencias.md)). El commit que lo sigue en `main` solo escribe este dato en el README: un commit no puede llevar su propio hash. |
| CI | GitHub Actions, workflow «Calidad» ([docs/ci.md](docs/ci.md)) |

## Requisitos

- Node **22.12 o superior** (`engines` en `package.json`; `.npmrc` tiene `engine-strict=true`).
- npm 11, el que trae Node. El repositorio usa solo npm y un solo lockfile, `package-lock.json`.

## Instalación

```sh
npm ci
```

`npm ci` instala exactamente lo que dice `package-lock.json`, en la raíz y en los workspaces `apps/web` y `labs/signals`. No uses `npm install` salvo para cambiar dependencias.

Variables de entorno: son URL públicas, no secretos. Copia los ejemplos:

```sh
cp .env.example .env                       # VITE_NEXO_API (API v1, laboratorio Vite)
cp apps/web/.env.example apps/web/.env.local   # NEXT_PUBLIC_NEXO_API (API v2, app Next.js)
```

En PowerShell: `Copy-Item .env.example .env` y `Copy-Item apps/web/.env.example apps/web/.env.local`. Si falta `NEXT_PUBLIC_NEXO_API`, la app usa la API v2 por defecto (`apps/web/lib/config.ts`).

## Scripts

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Laboratorio Vite (`labs/vite`, API v1) en http://localhost:5173 |
| `npm run dev:web` | App Next.js (`apps/web`, API v2) en http://localhost:3000 |
| `npm run dev:signals` | Laboratorio de signals (`labs/signals`) |
| `npm test` | Pruebas unitarias y de componentes (Vitest + Testing Library), una sola vez |
| `npm run test:e2e` | Prueba de recorrido con Playwright contra la API real (ver abajo) |
| `npm run build` | Typecheck y build del laboratorio Vite |
| `npm run build:web` | Build de producción de la app Next.js |
| `npm run build:signals` / `npm run build:wasm` | Build del laboratorio de signals / compilación de `wasm/potencia.wat` |
| `npm run humo -- <url-frontend> [url-api]` | Prueba de humo de una publicación (`/catalogo` y `/salud` en 200). Paso 28. |
| `npm run typecheck` · `npm run lint` · `npm run format:check` | TypeScript, ESLint y Prettier |
| `npm run revisar-entrega` | Revisa que `docs/evidencias.md` tenga los 29 temas completos y que sus rutas existan |

### Prueba de recorrido (E2E)

Usa una cuenta de prueba propia. Las credenciales se escriben solo en la terminal: no se guardan en el repositorio, en `.env` ni en el historial de PowerShell (por eso se piden con `Read-Host`).

```powershell
# Una vez: el navegador de Playwright
npx playwright install chromium

# Terminal 1: la app
npm run dev:web

# Terminal 2: la prueba
$env:NEXO_URL = "http://localhost:3000"
$env:NEXO_ALIAS = Read-Host "Alias de prueba"
$clave = Read-Host "Clave" -AsSecureString
$env:NEXO_CLAVE = [Runtime.InteropServices.Marshal]::PtrToStringBSTR([Runtime.InteropServices.Marshal]::SecureStringToBSTR($clave))
npm run test:e2e
Remove-Item Env:NEXO_ALIAS, Env:NEXO_CLAVE; Remove-Variable clave
```

Para probar la versión publicada, cambia `NEXO_URL` por la URL de producción. Si falla, `npx playwright show-report` muestra el paso, la captura y la traza.

## Estructura

```text
nexo-taller/
  apps/web/          App Next.js 16 (App Router): campaña, catálogo, fichas, formación, equipos, ingreso y coordinación
  labs/vite/         Laboratorio Vite + React 18 de los pasos 1–14 (API v1, solo lectura)
  labs/signals/      Laboratorio de reactividad con signals (paso 23)
  wasm/              potencia.wat (WebAssembly, paso 24); el .wasm compilado está en labs/vite/public
  packages/dominio/  Tipos, esquemas Zod y lógica compartida por Vite y Next
  packages/estilos/  Sistema de diseño compartido: primitivos, escalas, semánticos (con el tema dorado), base y contraste.ts (pasos 30–36)
  scripts/           Medición de rendimiento, prueba de humo y revisión de la entrega
  tests/             Pruebas Vitest (unitarias y de componentes) y tests/e2e (Playwright)
  docs/              Evidencias, decisiones, incidencias y documentación técnica
  plantillas/web/    Esqueleto de la docente con el que se creó apps/web
```

## Documentación

- [docs/evidencias.md](docs/evidencias.md): los 29 temas con su requisito, dónde están, cómo se comprueban y su commit.
- [docs/decisiones/](docs/decisiones/): decisiones de arquitectura ([ADR-001 · Next.js](docs/decisiones/ADR-001-next.md), [ADR-002 · sesión en sessionStorage](docs/decisiones/ADR-002-sesion.md)).
- [docs/incidencias.md](docs/incidencias.md): problemas reales del proyecto y cómo se resolvieron.
- [docs/ia.md](docs/ia.md): uso de IA en el desarrollo.
- [docs/demo.md](docs/demo.md): guion de la demo de 5 minutos.
- [docs/licencias.md](docs/licencias.md): licencias de dependencias y recursos visuales.
- Técnica: [instalación](docs/instalacion.md), [rendering](docs/rendering.md), [servicios](docs/servicios.md), [GraphQL](docs/graphql.md), [signals](docs/signals.md), [WebAssembly](docs/wasm.md), [rendimiento](docs/performance.md) y [CI](docs/ci.md).

## Historial y flujo de trabajo

Los pasos 1 a 6 se integraron directamente en main (ver [INC-01](docs/incidencias.md)). Desde el paso 7, cada paso tiene su rama `paso-XX` y un PR que se fusiona con merge commit, para conservar los hashes que citan las evidencias. Desde el paso 27, `main` exige el check «verificar» de la CI.

## Recursos

Catálogo y arte original de los héroes: API docente (`/api/nexo/v1/catalogo` y `/imagenes/nexo/`), con uso educativo en el reto NEXO. Detalle en [docs/licencias.md](docs/licencias.md).
Guía del reto: https://frontend-ucaldas-yanethm.fly.dev/modulo-6/reto-nexo#taller
