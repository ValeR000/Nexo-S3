# Evidencias de NEXO

Cada tema necesita implementación y prueba. Este archivo no es una calificación.

## Módulo 3 · Gestores de paquetes

- **Requisito:** Un solo gestor de paquetes (npm) con instalación reproducible; en el repo solo existe `package-lock.json` y se exige Node 22.12+.
- **Archivo y símbolo:**
  - `package.json` → `engines.node` (`>=22.12`) y `packageManager` (`npm@11.17.0`)
  - `.npmrc` → `engine-strict=true`
  - `package-lock.json` → lockfile único (sin `yarn.lock` ni `pnpm-lock.yaml`)
  - `docs/instalacion.md` → requisitos, `npm ci` vs `npm install`, equivalentes pnpm/Yarn, justificación
- **Prueba o captura:** `npm ci` y `npm run build` sin errores; `docs/paso01.png` muestra el laboratorio en `localhost:5173` con "18 héroes disponibles".

- **Explicación:**
Use npm ci porque instala exactamente las versiones del package-lock.json y falla si no coincide con package.json npm install en modifica el lockfile. En package.json puse engines con Node>22.12 Solo conserva package-lock.json porque si mezclo lockfiles de npm o los otros cada uno puede resolver versiones diferentes y el proyecto deja de ser reproducible. Elegí npm porque viene incluido con Node y no requiere instalar otra herramienta (y fue lo que vimos en clase)

- **Commit:** 744d82f (HEAD -> main, origin/main) Paso 1: npm, engines y docs

## Módulo 4 · Primer proyecto React y Vite

- **Requisito:**
- **Archivo y símbolo:**
- **Prueba o captura:**
- **Explicación:**
- **Commit:**

## Módulo 3 · TypeScript profundizado

- **Requisito:**
- **Archivo y símbolo:**
- **Prueba o captura:**
- **Explicación:**
- **Commit:**

## Módulo 3 · Funciones flecha y anónimas

- **Requisito:**
- **Archivo y símbolo:**
- **Prueba o captura:**
- **Explicación:**
- **Commit:**

## Módulo 3 · Recorrer arrays y objetos

- **Requisito:**
- **Archivo y símbolo:**
- **Prueba o captura:**
- **Explicación:**
- **Commit:**

## Módulo 3 · Spread y rest

- **Requisito:**
- **Archivo y símbolo:**
- **Prueba o captura:**
- **Explicación:**
- **Commit:**

## Módulo 3 · JavaScript moderno

- **Requisito:**
- **Archivo y símbolo:**
- **Prueba o captura:**
- **Explicación:**
- **Commit:**

## Módulo 3 · Funciones síncronas y asíncronas

- **Requisito:**
- **Archivo y símbolo:**
- **Prueba o captura:**
- **Explicación:**
- **Commit:**

## Módulo 4 · Hooks desde cero

- **Requisito:**
- **Archivo y símbolo:**
- **Prueba o captura:**
- **Explicación:**
- **Commit:**

## Módulo 5 · Gestión de estado global

- **Requisito:**
- **Archivo y símbolo:**
- **Prueba o captura:**
- **Explicación:**
- **Commit:**

## Módulo 5 · Formatos de intercambio

- **Requisito:**
- **Archivo y símbolo:**
- **Prueba o captura:**
- **Explicación:**
- **Commit:**

## Módulo 4 · Componentes UI modernos

- **Requisito:**
- **Archivo y símbolo:**
- **Prueba o captura:**
- **Explicación:**
- **Commit:**

## Módulo 3 · Tooling y flujo de desarrollo

- **Requisito:**
- **Archivo y símbolo:**
- **Prueba o captura:**
- **Explicación:**
- **Commit:**

## Módulo 3 · Testing frontend

- **Requisito:**
- **Archivo y símbolo:**
- **Prueba o captura:**
- **Explicación:**
- **Commit:**

## Módulo 4 · Meta-frameworks

- **Requisito:**
- **Archivo y símbolo:**
- **Prueba o captura:**
- **Explicación:**
- **Commit:**

## Módulo 4 · Arquitecturas de rendering

- **Requisito:**
- **Archivo y símbolo:**
- **Prueba o captura:**
- **Explicación:**
- **Commit:**

## Módulo 5 · Servicios web

- **Requisito:**
- **Archivo y símbolo:**
- **Prueba o captura:**
- **Explicación:**
- **Commit:**

## Módulo 5 · REST API

- **Requisito:**
- **Archivo y símbolo:**
- **Prueba o captura:**
- **Explicación:**
- **Commit:**

## Módulo 5 · Autenticación y autorización

- **Requisito:**
- **Archivo y símbolo:**
- **Prueba o captura:**
- **Explicación:**
- **Commit:**

## Módulo 5 · Formularios complejos

- **Requisito:**
- **Archivo y símbolo:**
- **Prueba o captura:**
- **Explicación:**
- **Commit:**

## Módulo 5 · APIs type-safe

- **Requisito:**
- **Archivo y símbolo:**
- **Prueba o captura:**
- **Explicación:**
- **Commit:**

## Módulo 5 · GraphQL

- **Requisito:**
- **Archivo y símbolo:**
- **Prueba o captura:**
- **Explicación:**
- **Commit:**

## Módulo 4 · Reactividad y signals

- **Requisito:**
- **Archivo y símbolo:**
- **Prueba o captura:**
- **Explicación:**
- **Commit:**

## Módulo 6 · WebAssembly

- **Requisito:**
- **Archivo y símbolo:**
- **Prueba o captura:**
- **Explicación:**
- **Commit:**

## Módulo 6 · Performance web

- **Requisito:**
- **Archivo y símbolo:**
- **Prueba o captura:**
- **Explicación:**
- **Commit:**

## Módulo 6 · Desarrollo asistido por IA

- **Requisito:**
- **Archivo y símbolo:**
- **Prueba o captura:**
- **Explicación:**
- **Commit:**

## Módulo 6 · CI/CD y DevOps

- **Requisito:**
- **Archivo y símbolo:**
- **Prueba o captura:**
- **Explicación:**
- **Commit:**

## Módulo 6 · Despliegue en producción

- **Requisito:**
- **Archivo y símbolo:**
- **Prueba o captura:**
- **Explicación:**
- **Commit:**

## Módulo 6 · Profesionalización frontend

- **Requisito:**
- **Archivo y símbolo:**
- **Prueba o captura:**
- **Explicación:**
- **Commit:**
