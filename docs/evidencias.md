# Evidencias de NEXO

Cada tema necesita implementación y prueba. Este archivo no es una calificación.

> **Nota:** Pasos 1–6 se integraron directamente en main; ver [docs/incidencias.md](incidencias.md) (INC-01). Desde el paso 7 cada paso tiene rama y PR.

## Módulo 3 · Gestores de paquetes

- **Requisito:** Un solo gestor de paquetes (npm) con instalación reproducible; en el repo solo existe `package-lock.json` y se exige Node 22.12+.
- **Archivo y símbolo:**
  - `package.json` → `engines.node` (`>=22.12`) y `packageManager` (`npm@11.17.0`)
  - `.npmrc` → `engine-strict=true`
  - `package-lock.json` → lockfile único (sin `yarn.lock` ni `pnpm-lock.yaml`)
  - `docs/instalacion.md` → requisitos, `npm ci` vs `npm install`, equivalentes pnpm/Yarn, justificación
- **Prueba o captura:** `npm ci` y `npm run build` sin errores; `docs/capturas/paso01.png` muestra el laboratorio en `localhost:5173` con "18 héroes disponibles".

- **Explicación:**
Use npm ci porque instala exactamente las versiones del package-lock.json y falla si no coincide con package.json npm install en modifica el lockfile. En package.json puse engines con Node>22.12 Solo conserva package-lock.json porque si mezclo lockfiles de npm o los otros cada uno puede resolver versiones diferentes y el proyecto deja de ser reproducible. Elegí npm porque viene incluido con Node y no requiere instalar otra herramienta (y fue lo que vimos en clase)

- **Commit:** 744d82f

## Módulo 4 · Primer proyecto React y Vite

- **Requisito:** Laboratorio Vite que consume el catálogo de la API v1 y comparte tipos con Next.js; explicar las diferencias de build.
- **Archivo y símbolo:**
  - `labs/vite/src/TarjetaHeroe.tsx` → `TarjetaHeroe`
  - `labs/vite/src/App.tsx` → `App`
  - `packages/dominio/tipos.ts` → `Heroe`
- **Prueba o captura:** salida de `npm run build` (genera `dist/index.html`, `dist/assets/index-*.js` y `dist/assets/index-*.css`) y captura `docs/capturas/paso02.png`.
- **Explicación:**
HMR (Hot Module Replacement) cambia en el navegador solo el módulo que edité, sin recargar la página ni perder el estado.
`npm run dev` levanta el servidor de desarrollo de Vite, que sirve el código como módulos ES sin empaquetar y los transforma a medida que el navegador los pide, por eso arranca rápido.
`npm run build` crea un bundle estático y minificado en `dist`, listo para subir a cualquier servidor de archivos.
El build de Next.js es distinto porque, además del código del navegador, compila código de servidor para SSR y React Server Components.
Los tipos se comparten desde `packages/dominio/tipos.ts`, así Vite y Next usan el mismo `Heroe` y si cambia el contrato los dos proyectos lo notan.
- **Commit:** e1f1adc

## Módulo 3 · TypeScript profundizado

- **Requisito:** TypeScript en modo `strict`, unión discriminada para el estado de carga, tipo genérico, type guard y validación en ejecución de la respuesta de la API, sin `any` ni `as`.
- **Archivo y símbolo:**
  - `packages/dominio/estado.ts` → `EstadoCarga`, `esObjeto`
  - `packages/dominio/esquemas.ts` → `esquemaHeroe`, `esquemaListaHeroes`, `validarCatalogo`
  - `labs/vite/src/App.tsx` → `App`
  - `labs/vite/src/fixtures/catalogo-invalido.json` → fixture con `"coste": "120"` (texto en vez de número)
  - Prueba en la interfaz: `http://localhost:5173/?fixture=invalido` (solo con `npm run dev`).
  - `tests/catalogo.test.ts` → valida el fixture con `validarCatalogo` y espera el error en `heroes[1].coste` (agregada en el commit 5ea7e54).
- **Prueba o captura:** `npm run typecheck` sin errores; `npm test` pasa `tests/catalogo.test.ts`; con `?fixture=invalido` la interfaz muestra "Catálogo inválido: el campo heroes[1].coste no es válido (Entrada inválida: se esperaba número, recibido texto)" y el botón Reintentar; captura `docs/capturas/paso03.png`.
- **Explicación:**
La unión discriminada `EstadoCarga` solo deja leer `datos` cuando `estado` es `"listo"` (y `mensaje` cuando es `"error"`), así que TypeScript me obliga a revisar el estado antes de usar los datos.
El genérico `T` permite reutilizar el mismo tipo para cualquier carga: aquí es `EstadoCarga<Heroe[]>`, pero mañana puede ser de misiones.
El type guard `esObjeto` revisa en ejecución que un valor `unknown` sea un objeto no nulo y le dice a TypeScript que desde ahí puede leer sus propiedades.
TypeScript solo revisa el código al compilar; lo que llega de la API en ejecución puede traer cualquier cosa y los tipos no lo detectan.
Zod sí valida en ejecución: revisa cada héroe y, si un campo como `coste` viene como texto, devuelve un error que dice qué campo falló.
El esquema está en `packages/dominio` y está anotado como `z.ZodType<Heroe>`, así que Next podrá reutilizarlo y no puede quedar desalineado del tipo.
El `tsconfig.json` tiene `"strict": true`.
- **Commit:** f0adf3b

## Módulo 3 · Funciones flecha y anónimas

- **Requisito:** Usar funciones flecha como callbacks de filtros y de eventos, y decidir entre `this` y cierre léxico con un ejemplo del proyecto.
- **Archivo y símbolo:**
  - `packages/dominio/filtrar.ts` → `filtrarHeroes`
  - `labs/vite/src/App.tsx` → `onChange={(evento) => setTexto(evento.target.value)}` del buscador y el callback `(heroe) => heroe.nombre.toLowerCase().includes(busqueda)` del `.filter`
  - `labs/vite/src/TarjetaHeroe.tsx` → `onClick={() => onReclutar(heroe)}`
- **Prueba o captura:** pruebas de la plataforma pasadas (`"BRUMA"` → Bruma, texto vacío conserva todos, texto inexistente → `[]`) y captura `docs/capturas/paso04.png`.
- **Explicación:**
En `TarjetaHeroe` el `onClick` usa la flecha anónima `() => onReclutar(heroe)`; si pusiera `onClick={onReclutar(heroe)}`, la función se ejecutaría al renderizar y no al hacer clic.
Esa flecha forma un cierre léxico: recuerda el `heroe` de su propia tarjeta, así cada botón recluta al héroe correcto.
Las flechas no tienen `this` propio, usan el del lugar donde se escribieron; en componentes de función no uso `this`, así que no hace falta `bind`.
Por eso elegí cierre léxico en vez de `this`: los datos llegan por props y variables, no por un objeto.
`filtrarHeroes` es una función pura: con los mismos héroes y el mismo texto siempre devuelve lo mismo y no modifica el arreglo original (`filter` crea uno nuevo), así es fácil de probar.
- **Commit:** 43932df

## Módulo 3 · Recorrer arrays y objetos

- **Requisito:** Usar `map`, `filter`, `find`, `some`/`every` y `reduce` para el catálogo, los requisitos del equipo y el coste; mostrar las estadísticas sin duplicar marcado.
- **Archivo y símbolo:**
  - `packages/dominio/resumir.ts` → `resumirEquipo` (`reduce` para coste y potencia, `map` + `filter` para roles sin duplicados)
  - `packages/dominio/resumir.ts` → `cubreRoles`: `rolesRequeridos.every((rol) => equipo.some((heroe) => heroe.rol === rol))`; en `App.tsx` se usa con la misión elegida en el `<select>` (misiones del catálogo v1) para mostrar "Roles requeridos: ✔ cubiertos / ✘ faltan: …"
  - `labs/vite/src/App.tsx` → `reclutar`: `equipo.some(...)` evita repetir un héroe (máximo 4, agrega con `[...equipo, heroe]` sin mutar); `quitar`: `equipo.find(...)` obtiene el héroe por id para el aviso y `equipo.filter(...)` lo saca del equipo
  - `labs/vite/src/TarjetaHeroe.tsx` → `estadisticas.map(([etiqueta, valor]) => <li>…</li>)` sobre un arreglo de pares `[etiqueta, valor]`
- **Prueba o captura:** pruebas de la plataforma pasadas (equipo vacío → coste 0 y potencia 0; tres héroes → coste 90 y potencia 211; roles sin duplicados) y captura `docs/capturas/paso05.png`.
- **Explicación:**
`reduce` acumula: recorre el equipo y va sumando en un solo valor, por eso lo uso para el coste total y la potencia.
`map` transforma cada elemento en otro: saca el rol de cada héroe y convierte cada par `[etiqueta, valor]` en un `<li>`, así el marcado se escribe una sola vez.
`filter` descarta lo que no cumple: quita roles repetidos y saca del equipo al héroe que quiero quitar, creando un arreglo nuevo sin mutar el anterior.
`find` devuelve un solo elemento: el héroe con ese id, para mostrar su nombre en el aviso. `some` responde sí o no: si el héroe ya está en el equipo, no lo agrego.
`every` responde "¿todos cumplen?" y `some` "¿alguno cumple?": en `cubreRoles`, cada rol requerido debe tener al menos un héroe del equipo con ese rol.
La potencia se redondea al final porque cada promedio puede tener decimales; si redondeara héroe por héroe, esos errores pequeños se irían sumando y el total cambiaría.
- **Commit:** 9b6b4d9

## Módulo 3 · Spread y rest

- **Requisito:** Actualizar el equipo sin mutar el estado, una función de agregación con parámetro rest y una prueba que detecte una mutación accidental.
- **Archivo y símbolo:**
  - `packages/dominio/reclutar.ts` → `reclutar` (devuelve `[...equipo, heroe]`), `sumarCreditos(...costes)`
  - `labs/vite/src/App.tsx` → `manejarReclutar` llama a `reclutar(equipo, heroe)` y elige el aviso según el caso; `sumarCreditos(...equipo.map((h) => h.coste))` muestra los créditos del equipo
  - `tests/reclutar.test.ts` → array nuevo sin modificar el original congelado con `Object.freeze`, sin duplicados ni quinto integrante, `sumarCreditos(20, 30, 40) === 90` y `sumarCreditos() === 0`
- **Prueba o captura:** `npm test` → `Test Files 2 passed (2)`, `Tests 7 passed (7)`. Mutación demostrada: cambiando temporalmente `reclutar` a `equipo.push(heroe); return equipo;`, `npm test` falla con `TypeError: Cannot add property 2, object is not extensible` en "devuelve un array nuevo con el héroe y no modifica el original" (`Tests 1 failed | 6 passed (7)`); luego se revirtió. Captura `docs/capturas/paso06.png`.
- **Explicación:**
Spread (`...`) expande: en `[...equipo, heroe]` saca los elementos del equipo para armar un array nuevo, y en `sumarCreditos(...costes)` pasa cada coste como argumento separado.
Rest (`...` en los parámetros) agrupa: `sumarCreditos(...costes: number[])` recibe cualquier cantidad de números y los junta en un array.
React compara el estado anterior con el nuevo por referencia; si devuelvo un array nuevo, nota el cambio y vuelve a renderizar.
Con `push` modificaría el mismo array: la referencia no cambia, React puede no enterarse y además se altera un estado que debería ser de solo lectura.
En la prueba, `Object.freeze` congela el equipo de entrada; si `reclutar` intenta mutarlo, lanza un error y la prueba falla, así se detecta la mutación accidental.
- **Commit:** 5ea7e54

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
