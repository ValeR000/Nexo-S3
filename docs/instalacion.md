# Instalación de NEXO

## Requisitos

- Node.js 22.12 o superior.
- npm (viene con Node). El proyecto declara `npm@11.17.0` en `packageManager`.

Verifica las versiones:

```sh
node --version
npm --version
```

`package.json` tiene `"engines": { "node": ">=22.12" }` y `.npmrc` tiene `engine-strict=true`, así que npm se niega a instalar si la versión de Node es menor.

## Instalación reproducible con npm

```sh
npm ci
```

Diferencias con `npm install`:

| | `npm ci` | `npm install` |
|---|---|---|
| Fuente de verdad | `package-lock.json` | `package.json` (puede actualizar el lock) |
| Modifica el lockfile | Nunca | Sí, si encuentra rangos nuevos |
| `node_modules` | Lo borra y lo instala desde cero | Reutiliza lo que ya existe |
| Si lock y `package.json` no coinciden | Falla | Corrige el lock |
| Uso | CI, clonar el repo, instalaciones reproducibles | Agregar o actualizar dependencias |

Regla: `npm install <paquete>` solo para cambiar dependencias; `npm ci` para todo lo demás.

## Equivalentes con pnpm y Yarn

En este repositorio **solo se conserva `package-lock.json`**. Lo siguiente es de referencia y no se debe subir `pnpm-lock.yaml` ni `yarn.lock`.

### pnpm

```sh
pnpm import                          # crea pnpm-lock.yaml a partir de package-lock.json
pnpm install --frozen-lockfile       # instala sin modificar el lockfile
```

### Yarn

Yarn 1 (classic):

```sh
yarn import                          # crea yarn.lock a partir de package-lock.json
yarn install --frozen-lockfile
```

Yarn 2+ (Berry):

```sh
yarn install                         # sin yarn.lock, importa las versiones de package-lock.json
yarn install --immutable             # instalaciones siguientes, falla si yarn.lock cambiaría
```

## Por qué npm

- Viene incluido con Node: no hay que instalar nada extra en clase ni en CI.
- `npm ci` da instalaciones reproducibles a partir de `package-lock.json`.
- El README y la guía del taller usan npm, así todos seguimos los mismos comandos.
- El proyecto es pequeño; las ventajas de espacio y velocidad de pnpm no son decisivas aquí.

## Correr el laboratorio

```sh
npm run dev
```

Vite muestra una URL local (por defecto `http://localhost:5173`). Al abrirla se ve el encabezado **NEXO**, primero el mensaje "Buscando héroes…" y luego **18 héroes disponibles** con su retrato, rol, nombre y coste. Si el catálogo no responde, aparece el error con un botón **Reintentar**.

Para comprobar el proyecto:

```sh
npm run typecheck
npm run build
```
