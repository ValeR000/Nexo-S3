# Evidencias de NEXO

Cada tema necesita implementación y prueba. Este archivo no es una calificación.

> **Nota:** Pasos 1–6 se integraron directamente en main; ver [docs/incidencias.md](incidencias.md) (INC-01). Desde el paso 7 cada paso tiene rama y PR.

## Matriz resumen

Un tema por fila, en el orden del enunciado. El detalle de cada uno está en su sección. `npm run revisar-entrega` comprueba con `revisarEntrega` que haya una evidencia completa por tema y que las rutas citadas existan.

| Tema | | Archivo principal → símbolo | Prueba | Commit |
| --- | --- | --- | --- | --- |
| 3.1 | Funciones síncronas y asíncronas | `packages/dominio/cargar.ts` → `cargarJSON` | `tests/cargar.test.ts` | 2b9f4bc |
| 3.2 | Funciones flecha y anónimas | `packages/dominio/filtrar.ts` → `filtrarHeroes` | `tests/filtrar.test.ts` | 43932df |
| 3.3 | Recorrer arrays y objetos | `packages/dominio/resumir.ts` → `resumirEquipo` | `tests/resumir.test.ts` | 9b6b4d9 |
| 3.4 | Spread y rest | `packages/dominio/reclutar.ts` → `reclutar` | `tests/reclutar.test.ts` | 5ea7e54 |
| 3.5 | Gestores de paquetes | `package.json` → `engines.node` | `npm ci` y `npm run build` | 744d82f |
| 3.6 | JavaScript moderno | `packages/dominio/etiqueta.ts` → `etiquetaMision` | `tests/etiqueta.test.ts` | a3d9e7c |
| 3.7 | TypeScript profundizado | `packages/dominio/estado.ts` → `EstadoCarga` | `tests/catalogo.test.ts` | f0adf3b |
| 3.8 | Tooling y flujo de desarrollo | `package.json` → `scripts` | `tests/entorno.test.ts` y revisión del PR #7 | 099e204, 75910e1 |
| 3.9 | Testing frontend | `tests/equipo.contrato.ts` → `probarReducer` | `tests/equipo.test.ts` | 8eec9fd |
| 4.1 | Primer proyecto React y Vite | `labs/vite/src/ui/Tarjeta.tsx` → `Tarjeta` | salida de `npm run build` | e1f1adc |
| 4.2 | Hooks desde cero | `labs/vite/src/useCatalogo.ts` → `useCatalogo` | `tests/equipoReducer.test.ts` | 5193300 |
| 4.3 | Arquitecturas de rendering | `apps/web/lib/catalogoServidor.ts` → `cargarCatalogoServidor` | `tests/catalogoServidor.test.ts` | 213fedb |
| 4.4 | Meta-frameworks | `apps/web` → `rutaHeroe` | `tests/heroe.test.ts` | 764f418, 589a953 |
| 4.5 | Reactividad y signals | `labs/signals/src/presupuesto.ts` → `crearPresupuesto` | `tests/presupuesto.test.ts` | 36a3c8f |
| 4.6 | Componentes UI modernos | `labs/vite/src/EstadoCatalogo.tsx` → `EstadoCatalogo` | `tests/EstadoCatalogo.test.tsx` | 9fec15e, 9dfc8b5, ac9d6a5, 8f4afc6, 55bac6d, 7a5fe67, 866c70b, 44ff730, 98e342a |
| 5.1 | Servicios web | `apps/web/lib/servicios.ts` → `obtenerHeroes` | `tests/servicios.test.ts` | 3362dc6 |
| 5.2 | REST API | `apps/web/lib/operaciones.ts` → `pedirConToken` | `tests/operaciones.test.ts` | 6d9d66c |
| 5.3 | GraphQL | `apps/web/lib/consultas.ts` → `consultarMision` | `tests/graphql.test.ts` | f3707e4 |
| 5.4 | APIs type-safe | `apps/web/lib/respuestaEquipo.ts` → `Equipo` | `tests/respuestaEquipo.test.ts` | 2b74348 |
| 5.5 | Formatos de intercambio | `packages/dominio/cargar.ts` → `cargarJSON` | `tests/filtros.test.ts` | c707a97 |
| 5.6 | Gestión de estado global | `labs/vite/src/useCatalogo.ts` → `useCatalogo` | `tests/equipoGuardado.test.ts` | c27e9c2 |
| 5.7 | Formularios complejos | `apps/web/lib/formulario.ts` → `equipoSchema` | `tests/formulario.test.ts` | 6d78259 |
| 5.8 | Autenticación y autorización | `apps/web/lib/autenticacion.ts` → `registrarUsuario` | `tests/autenticacion.test.ts` | 6f5c00b |
| 6.1 | Performance web | `scripts/performance/medir.mjs` → `lighthouse` | `tests/cacheCatalogo.test.ts` y `docs/performance.md` | 891c2f0, 465e0a1 |
| 6.2 | Desarrollo asistido por IA | `packages/dominio/normalizarIds.ts` → `normalizarIds` | `tests/normalizarIds.test.ts` | b8342c9 |
| 6.3 | CI/CD y DevOps | `.github/workflows/ci.yml` → `verificar` | [ejecución roja](https://github.com/ValeR000/Nexo-S3/actions/runs/48150247455) y [verde](https://github.com/ValeR000/Nexo-S3/actions/runs/48150474999) | 7d54626, f4d24a3 |
| 6.4 | Despliegue en producción | `scripts/comprobarPublicacion.ts` → `comprobarPublicacion` | `tests/comprobarPublicacion.test.ts` y `npm run humo` contra https://nexo-s3.vercel.app | 1061934 |
| 6.5 | WebAssembly | `wasm/potencia.wat` → `media` | `tests/potenciaWasm.test.ts` | 02a50ce |
| 6.6 | Profesionalización frontend | `packages/dominio/revisarEntrega.ts` → `revisarEntrega` | `tests/revisarEntrega.test.ts` | 3ea5e3b |

## 3.5 · Gestores de paquetes

- **Requisito:** Un solo gestor de paquetes (npm) con instalación reproducible; en el repo solo existe `package-lock.json` y se exige Node 22.12+.
- **Dónde:**
  - `package.json` → `engines.node` (`>=22.12`) y `packageManager` (`npm@11.17.0`)
  - `.npmrc` → `engine-strict=true`
  - `package-lock.json` → lockfile único (sin `yarn.lock` ni `pnpm-lock.yaml`)
  - `docs/instalacion.md` → requisitos, `npm ci` vs `npm install`, equivalentes pnpm/Yarn, justificación
- **Cómo se comprueba:** `npm ci` y `npm run build` sin errores; `docs/capturas/paso01.png` muestra el laboratorio en `localhost:5173` con "18 héroes disponibles".
- **Explicación:**
Uso `npm ci` porque instala exactamente las versiones de `package-lock.json` y falla si no coincide con `package.json`.
`npm install`, en cambio, puede modificar el lockfile, y cada máquina acabaría con versiones distintas.
Un solo gestor y un solo lockfile evitan que dos herramientas resuelvan las dependencias de forma diferente.
Las versiones exactas (sin `^`) hacen que el lockfile y `package.json` digan lo mismo.
En `package.json` puse `engines` con Node 22.12 o superior, para avisar si alguien usa una versión que no soportan las herramientas.
- **Decisión propia:** Elegí npm porque viene incluido con Node y no requiere instalar otra herramienta (y fue lo que vimos en clase). Solo conservo package-lock.json porque si mezclo lockfiles de npm o los otros cada uno puede resolver versiones diferentes y el proyecto deja de ser reproducible.
- **Commit:** 744d82f

## 4.1 · Primer proyecto React y Vite

- **Requisito:** Laboratorio Vite que consume el catálogo de la API v1 y comparte tipos con Next.js; explicar las diferencias de build.
- **Dónde:**
  - `labs/vite/src/ui/Tarjeta.tsx` → `Tarjeta` (en el commit e1f1adc era labs/vite/src/TarjetaHeroe.tsx → TarjetaHeroe; se renombró en el paso 12)
  - `labs/vite/src/App.tsx` → `App`
  - `packages/dominio/tipos.ts` → `Heroe`
  - En la interfaz: las tarjetas del catálogo (nombre, rol · coste y botón Reclutar).
- **Cómo se comprueba:** salida de `npm run build` (genera `dist/index.html`, `dist/assets/index-*.js` y `dist/assets/index-*.css`) y captura `docs/capturas/paso02.png`.
- **Explicación:**
HMR cambia en el navegador solo el módulo editado, sin recargar ni perder el estado.
`npm run dev` sirve módulos ES sin empaquetar, por eso arranca rápido.
`npm run build` crea un bundle estático y minificado en `dist`, que es lo que se publica.
Next.js además compila código de servidor para SSR y React Server Components.
Los tipos se comparten desde `packages/dominio/tipos.ts`, así Vite y Next usan el mismo `Heroe`.
- **Decisión propia:** Mantuve `outDir: "../../dist"` de `vite.config.ts`: el build queda en `dist/` de la raíz del repo (que está en `.gitignore`), no en `labs/vite/dist`. Al usar `TarjetaHeroe` en el `.map` reemplacé la tarjeta anterior que mostraba el retrato; por ahora la tarjeta no muestra imagen.
- **Commit:** e1f1adc

## 3.7 · TypeScript profundizado

- **Requisito:** TypeScript en modo `strict`, unión discriminada para el estado de carga, tipo genérico, type guard y validación en ejecución de la respuesta de la API, sin `any` ni `as`.
- **Dónde:**
  - `packages/dominio/estado.ts` → `EstadoCarga`, `esObjeto`
  - `packages/dominio/esquemas.ts` → `esquemaHeroe`, `esquemaListaHeroes`, `validarCatalogo`
  - `labs/vite/src/App.tsx` → `App`
  - `labs/vite/src/fixtures/catalogo-invalido.json` → fixture con `"coste": "120"` (texto en vez de número)
  - En la interfaz: mensaje de error con botón Reintentar en `http://localhost:5173/?fixture=invalido` (solo con `npm run dev`).
- **Cómo se comprueba:**
  - `tests/catalogo.test.ts` → valida el fixture con `validarCatalogo` y espera el error en `heroes[1].coste` (agregada en el commit 5ea7e54).
  - `npm run typecheck` sin errores; con `?fixture=invalido` la interfaz muestra "Catálogo inválido: el campo heroes[1].coste no es válido (Entrada inválida: se esperaba número, recibido texto)" y el botón Reintentar; captura `docs/capturas/paso03.png`.
- **Explicación:**
La unión discriminada `EstadoCarga` solo deja leer `datos` cuando `estado` es `"listo"`.
Así TypeScript obliga a revisar el estado antes de usar los datos: un olvido es un error de compilación y no un fallo en pantalla.
El genérico `T` la hace reutilizable (`EstadoCarga<Heroe[]>`).
`esObjeto` comprueba en ejecución que un `unknown` sea un objeto no nulo.
TypeScript solo revisa al compilar; Zod valida en ejecución lo que llega de la API, que el compilador no puede ver.
El `tsconfig.json` tiene `"strict": true`.
- **Decisión propia:** Anoté el esquema como `z.ZodType<Heroe>` para que typecheck falle si el esquema y el tipo se desalinean, y lo dejé en `packages/dominio` para que Next lo reutilice. Uso `esObjeto` antes de Zod para comprobar que la respuesta es un objeto con `heroes`. El fixture solo se carga con `import.meta.env.DEV`, y comprobé que no entra en el bundle de producción.
- **Commit:** f0adf3b

## 3.2 · Funciones flecha y anónimas

- **Requisito:** Usar funciones flecha como callbacks de filtros y de eventos, y decidir entre `this` y cierre léxico con un ejemplo del proyecto.
- **Dónde:**
  - `packages/dominio/filtrar.ts` → `filtrarHeroes`
  - `packages/dominio/filtrar.ts` → callback `(heroe) => heroe.nombre.toLowerCase().includes(busqueda)` del `.filter`
  - `labs/vite/src/ui/Filtros.tsx` → `onChange={(evento) => onNombre(evento.target.value)}` del buscador
  - `labs/vite/src/ui/Tarjeta.tsx` → `onClick={() => onReclutar(heroe)}`
  - (En el commit 43932df el buscador estaba en App.tsx y la tarjeta en TarjetaHeroe.tsx; en el paso 12 pasaron a `labs/vite/src/ui/`.)
  - En la interfaz: el campo «Buscar héroe» sobre el catálogo; si nada coincide aparece «Ningún héroe coincide con «texto»».
- **Cómo se comprueba:**
  - `tests/filtrar.test.ts` → `"BRUMA"` → Bruma, texto vacío conserva todos, texto inexistente → `[]` (agregada en el commit f9c2a85).
  - Pruebas de la plataforma pasadas (los mismos tres casos) y captura `docs/capturas/paso04.png`.
- **Explicación:**
`onClick={onReclutar(heroe)}` se ejecutaría al renderizar, no al hacer clic.
La flecha `() => onReclutar(heroe)` deja la llamada para el clic.
Además forma un cierre léxico: recuerda el `heroe` de su tarjeta aunque se ejecute después.
Las flechas no tienen `this` propio, así que en componentes de función no hace falta `bind`.
`filtrarHeroes` es pura: con los mismos datos da el mismo resultado y no modifica el arreglo original, por eso es fácil de probar.
- **Decisión propia:** Elegí cierre léxico en vez de `this`, porque los datos llegan por props y variables, no por un objeto. El filtro trabaja sobre el catálogo completo ya validado y el encabezado sigue mostrando el total de héroes, no los filtrados.
- **Commit:** 43932df

## 3.3 · Recorrer arrays y objetos

- **Requisito:** Usar `map`, `filter`, `find`, `some`/`every` y `reduce` para el catálogo, los requisitos del equipo y el coste; mostrar las estadísticas sin duplicar marcado.
- **Dónde:**
  - `packages/dominio/resumir.ts` → `resumirEquipo` (`reduce` para coste y potencia, `map` + `filter` para roles sin duplicados)
  - `packages/dominio/resumir.ts` → `cubreRoles`: `rolesRequeridos.every((rol) => equipo.some((heroe) => heroe.rol === rol))`
  - `packages/dominio/equipoReducer.ts` → `equipoReducer`: `includes` evita repetir un héroe al reclutar y `filter` lo saca al retirarlo
  - `labs/vite/src/PanelEquipo.tsx` → `heroes.find((h) => h.id === id)` obtiene cada héroe del equipo por id
  - `labs/vite/src/ui/Tarjeta.tsx` → `estadisticas.map(([etiqueta, valor]) => <li>…</li>)` sobre un arreglo de pares `[etiqueta, valor]`
  - (En el commit 9b6b4d9, `some`, `find` y `filter` del equipo estaban en App.tsx; en el paso 9 pasaron a `equipoReducer` y en el paso 12 la tarjeta pasó a `ui/Tarjeta.tsx`.)
  - En la interfaz: el panel «Mi equipo» (nombres con botón Quitar, coste, potencia y roles) y el selector de misión, que muestra «Roles requeridos: ✔ cubiertos / ✘ faltan: …».
- **Cómo se comprueba:**
  - `tests/resumir.test.ts` → equipo vacío → coste 0 y potencia 0, roles sin duplicados, `cubreRoles` con `every` (todos cubiertos, falta uno, misión sin roles) (agregada en el commit f9c2a85).
  - Pruebas de la plataforma pasadas (equipo vacío → coste 0 y potencia 0; tres héroes → coste 90 y potencia 211; roles sin duplicados) y captura `docs/capturas/paso05.png`.
- **Explicación:**
`reduce` acumula: suma el coste y la potencia del equipo.
`map` transforma: los roles y cada estadística en un `<li>`.
`filter` descarta: los roles repetidos y el héroe quitado.
`find` devuelve uno (el héroe por id), y `some`/`every` responden «¿alguno cumple?» y «¿todos cumplen?».
La potencia se redondea al final para no acumular errores de redondeo héroe por héroe.
- **Decisión propia:** Las misiones se validan aparte con `validarMisiones` en `packages/dominio/esquemas.ts`, que devuelve `[]` si faltan o no son válidas. Así no cambié `validarCatalogo`, cuya firma `EstadoCarga<Heroe[]>` describe la sección 3.7; si las misiones fallan, los héroes se siguen viendo.
- **Commit:** 9b6b4d9

## 3.4 · Spread y rest

- **Requisito:** Actualizar el equipo sin mutar el estado, una función de agregación con parámetro rest y una prueba que detecte una mutación accidental.
- **Dónde:**
  - `packages/dominio/reclutar.ts` → `reclutar` (devuelve `[...equipo, heroe]`), `sumarCreditos(...costes)`
  - `labs/vite/src/PanelEquipo.tsx` → `sumarCreditos(...equipo.map((h) => h.coste))` calcula los créditos del equipo
  - `packages/dominio/equipoReducer.ts` → `equipoReducer` añade con `[...estado, accion.id]`, sin mutar; `labs/vite/src/Catalogo.tsx` → `manejarReclutar` elige el aviso comparando referencias
  - (En el commit 5ea7e54, `manejarReclutar` estaba en App.tsx y llamaba a `reclutar`. Desde el paso 9 el equipo se actualiza con `equipoReducer`, que usa el mismo spread; `reclutar` sigue en `packages/dominio` con sus pruebas.)
  - En la interfaz: el botón Reclutar de cada tarjeta, el aviso bajo el panel «Mi equipo» y la línea «Créditos del equipo».
- **Cómo se comprueba:**
  - `tests/reclutar.test.ts` → array nuevo sin modificar el original congelado con `Object.freeze`, sin duplicados ni quinto integrante, `sumarCreditos(20, 30, 40) === 90` y `sumarCreditos() === 0`.
  - `npm test` en el commit 5ea7e54 → `Test Files 2 passed (2)`, `Tests 7 passed (7)`. Mutación demostrada: cambiando temporalmente `reclutar` a `equipo.push(heroe); return equipo;`, `npm test` falla con `TypeError: Cannot add property 2, object is not extensible` (`Tests 1 failed | 6 passed (7)`); luego se revirtió. Captura `docs/capturas/paso06.png`.
- **Explicación:**
Spread expande: `[...equipo, heroe]` crea un array nuevo y `sumarCreditos(...costes)` pasa cada coste como argumento.
Rest agrupa los argumentos en un array (`...costes: number[]`).
React detecta cambios de estado por referencia: con un array nuevo vuelve a renderizar.
Con `push` la referencia no cambia, y se altera un estado que debería ser de solo lectura.
`Object.freeze` hace que esa mutación lance un error en la prueba.
- **Decisión propia:** `Object.freeze` devuelve un tipo `readonly Heroe[]` que no se puede pasar a `reclutar` sin `as`; lo resolví congelando el array en su sitio, con la variable tipada como `Heroe[]`. En `manejarReclutar` el aviso se decide comparando referencias: si `reclutar` devuelve un array distinto, se reclutó; si devuelve el mismo, `some` distingue entre «ya está» y «equipo lleno».
- **Commit:** 5ea7e54

## 3.6 · JavaScript moderno

- **Requisito:** Usar JavaScript moderno con propósito real: encadenamiento opcional (`?.`), fusión de nulos (`??`), destructuring y módulos ES con un import dinámico verificable.
- **Dónde:**
  - `packages/dominio/etiqueta.ts` → `etiquetaMision(mision?)`: `mision?.nombre ?? "Sin misión"` y `mision?.presupuesto ?? 100`
  - `labs/vite/src/App.tsx` → `const { nombre: nombreMision, presupuesto } = etiquetaMision(mision)` y `const BriefingMision = lazy(() => import("./BriefingMision"))` con `<Suspense>`
  - `labs/vite/src/BriefingMision.tsx` → `BriefingMision` (destructuring de la misión y `cubreRoles` para saber si el equipo cubre sus roles)
  - En la interfaz: en el panel «Mi equipo», bajo el selector de misión, la línea «Misión: … · Presupuesto: … créditos» («Sin misión · 100» si no hay ninguna elegida) y el botón «Ver briefing», que muestra presupuesto, objetivo, roles requeridos y si el equipo los cubre.
- **Cómo se comprueba:**
  - `tests/etiqueta.test.ts` → sin misión → «Sin misión» / 100; conserva presupuesto 0; conserva nombre vacío; con `null` usa los valores por defecto y muestra que `??` y `||` solo se separan con 0 (`0 ?? 100` → 0, `0 || 100` → 100).
  - `npm test` → `Test Files 5 passed (5)`, `Tests 19 passed (19)`.
  - `npm run build` genera un chunk aparte: `dist/assets/BriefingMision-BRICWn24.js` (0.68 kB, gzip 0.39 kB), junto al principal `index-CARM5Dd5.js` (234.61 kB). `dist/index.html` no lo carga; el bundle principal solo lo pide con ``import(`./BriefingMision-BRICWn24.js`)``.
  - Pruebas de la plataforma pasadas (sin misión, presupuesto 0, nombre vacío) y captura `docs/capturas/paso07.png`.
- **Explicación:**
`?.` lee una propiedad solo si el objeto existe; si no, devuelve `undefined` en vez de lanzar un error.
`??` da un valor por defecto solo cuando el valor es `null` o `undefined`, no cuando es `0` o un texto vacío.
El destructuring saca varias propiedades de un objeto en una línea y permite renombrarlas, como `nombre: nombreMision`.
`import()` es la versión dinámica de los módulos ES: carga un módulo cuando se necesita.
Vite lo separa en su propio archivo, así la carga inicial no descarga código que quizá no se use.
- **Decisión propia:** Usé `??` y no `||` porque `||` reemplaza cualquier valor falso: una misión con presupuesto 0 mostraría 100 créditos y un nombre vacío se volvería «Sin misión». `??` solo usa el valor por defecto con `null` o `undefined`. El briefing se carga con import dinámico porque solo hace falta cuando el usuario lo pide: queda fuera del bundle inicial y su código se descarga al pulsar «Ver briefing».
- **Commit:** a3d9e7c

## 3.1 · Funciones síncronas y asíncronas

- **Requisito:** Distinguir trabajo síncrono y asíncrono: cargar datos con `async`/`await`, varias peticiones en paralelo con `Promise.all`, cancelación con `AbortController` y manejo de errores diferenciado (red, HTTP, validación).
- **Dónde:**
  - `packages/dominio/cargar.ts` → `cargarJSON<T>(url, signal?)` (`async`/`await`, rechaza si la respuesta no es `ok`)
  - `packages/dominio/catalogo.ts` → `cargarHeroes` (`Promise.all` de `/heroes?pagina=1`, `2` y `3`, valida cada página y une sus `results`), `cargarMisiones` (`/misiones`), `validarPaginaHeroes`, `ErrorValidacion` y `clasificarFallo` (cancelado / red / HTTP / validación)
  - `packages/dominio/esquemas.ts` → `esquemaPaginaHeroes` (`count`, `next`, `previous`, `results`)
  - `labs/vite/src/App.tsx` → `useEffect` con `new AbortController()` y `return () => controller.abort()`; `cancelarCarga`; estado `"cancelado"` (tipo `EstadoCatalogo`); `?lento=1` con `esperar(2000, signal)` solo con `import.meta.env.DEV`
  - `packages/dominio/resumir.ts` → `resumirEquipo` es la parte síncrona: la potencia se calcula al instante, sin esperar red
  - En la interfaz: mientras carga, «Buscando héroes…» con el botón «Cancelar carga»; al cancelar, «Carga cancelada» con «Reintentar» (sin estilo de error); los errores se muestran en rojo con un mensaje distinto para red, HTTP 404 y datos inválidos; en el panel «Mi equipo» la nota «La potencia se calcula al instante con resumirEquipo (síncrono): no espera a la red».
- **Cómo se comprueba:**
  - `tests/cargar.test.ts` con `fetch` simulado (`vi.stubGlobal`): JSON con 200, rechazo con 404, `fetch` recibe el `signal`, una petición abortada rechaza con `AbortError`; además `cargarHeroes` une las tres páginas, rechaza con `ErrorValidacion` si una página no cumple el esquema, y `clasificarFallo` distingue cancelado, red, HTTP y validación.
  - `npm test` → `Test Files 6 passed (6)`, `Tests 26 passed (26)`.
  - Contra la API real: `cargarHeroes` devuelve 18 héroes sin repetir y `cargarMisiones` 6 misiones; `/heroes?pagina=4` responde 404 y se clasifica como HTTP; abortar la carga se clasifica como cancelado.
  - `npm run build`: `lento`, el fixture y el retardo de 2 s no aparecen en el bundle de producción.
  - Pruebas de la plataforma pasadas (JSON con 200, rechazo con 404, envío de la señal a `fetch`) y captura `docs/capturas/paso08.png`: pestaña Network en desarrollo (`npm run dev`, sin `?lento=1` ni limitación de red) con `heroes?pagina=1`, `2`, `3` y `misiones` primero en «(canceled)» y luego las mismas con 200. Es el doble montaje de `React.StrictMode` (`labs/vite/src/main.tsx`): React monta `App`, ejecuta la limpieza del efecto (`return () => controller.abort()`), que cancela la primera tanda de peticiones, y vuelve a montar, lo que lanza la segunda tanda que sí termina. Así se ve que la limpieza aborta las peticiones en curso. StrictMode solo hace esto en desarrollo; en producción el efecto corre una sola vez.
- **Explicación:**
Una función síncrona como `resumirEquipo` termina antes de pasar a la línea siguiente.
Una asíncrona como `cargarJSON` devuelve una promesa, y `await` espera su resultado sin bloquear la interfaz.
`Promise.all` lanza varias promesas a la vez y espera a que todas terminen; si una falla, falla el conjunto.
`AbortController` crea una señal que se pasa a `fetch`.
Al llamar `abort()`, la petición se corta y la promesa rechaza con `AbortError`, así se puede cancelar una carga que ya no interesa.
- **Decisión propia:** Pido las tres páginas con `Promise.all` porque no dependen entre sí: en paralelo tardan lo que la más lenta y no la suma de las tres; si una falla, no muestro un catálogo incompleto. La cancelación no se trata como error porque la decidió el usuario y no indica ningún fallo: muestro «Carga cancelada» con «Reintentar», sin rojo. Valido cada página por separado con Zod porque cada respuesta llega por su cuenta y puede fallar sola; así el mensaje dice qué página y qué campo falló (por ejemplo «página 2: el campo results[0].coste…»).
- **Commit:** 2b9f4bc

## 4.2 · Hooks desde cero

- **Requisito:** Crear un hook propio (`useCatalogo`) que encapsule la carga con `useEffect`, sus estados (cargando, error, cancelado, listo), el reintento y la cancelación con `AbortController` al desmontar; manejar el equipo con `useReducer` y compartirlo con un Context.
- **Dónde:**
  - `labs/vite/src/useCatalogo.ts` → `useCatalogo(url)` devuelve `{ catalogo, misiones, cancelar, reintentar }`; `useEffect` con dependencias `[url, intento]` y limpieza `return () => controller.abort()`; `reintentar` suma 1 a `intento`; `cargarDatos` lanza las peticiones primero y, con `?lento=1`, espera 2 s con `esperar(2000, signal)` bajo el mismo `AbortController`; usa `cargarHeroes` (`Promise.all` + Zod) y `cargarMisiones`, sin `cargarJSON` con tipo sin validar
  - `labs/vite/src/Catalogo.tsx` → `Catalogo` usa `useCatalogo` (la carga ya no está en `App`)
  - `packages/dominio/equipoReducer.ts` → `equipoReducer(ids, accion)` con `AccionEquipo` (`añadir`, `retirar`, `vaciar`) y `MAX_EQUIPO`; mismo nombre y API que importa `plantillas/web/context/equipo.tsx`
  - `labs/vite/src/App.tsx` → `useReducer(equipoReducer, [])`, `EquipoContext.Provider` y el botón que monta o desmonta `<Catalogo>`
  - `labs/vite/src/EquipoContext.tsx` → `EquipoContext` y `useEquipo()`; `labs/vite/src/PanelEquipo.tsx` → `PanelEquipo` lee `ids` y `despachar` del Context y busca cada héroe en el catálogo con `find`
  - En la interfaz: botón «Ocultar catálogo / Mostrar catálogo» arriba; con el catálogo oculto se lee «Catálogo oculto · tu equipo conserva N héroes»; «Buscando héroes…» con «Cancelar carga»; «Carga cancelada» y los errores con «Reintentar»; panel «Mi equipo» con «Quitar» y «Vaciar equipo».
- **Cómo se comprueba:**
  - `tests/equipoReducer.test.ts`: `añadir` no duplica ni pasa de 4, `retirar` y `vaciar` funcionan, el estado anterior (congelado con `Object.freeze`) no se muta y, si nada cambia, se devuelve el mismo array.
  - `npm test` → `Test Files 7 passed (7)`, `Tests 33 passed (33)`; `npm run typecheck` sin errores; `npm run build` correcto y sin `lento` ni el fixture en el bundle.
  - A mano en `npm run dev`: con `?fixture=invalido` aparece el error de validación y «Reintentar» vuelve a pedir sin recargar la página; reclutar, ocultar y volver a mostrar el catálogo conserva el equipo.
  - Captura `docs/capturas/paso09.png`: pestaña Network con `?lento=1` y la red limitada; al pulsar «Ocultar catálogo» durante la carga, `heroes?pagina=1`, `2`, `3` y `misiones` quedan en «(canceled)».
- **Explicación:**
Un hook propio es una función que usa otros hooks; así la lógica de carga se saca del componente y se puede reutilizar.
`useEffect` corre después de pintar y su función de limpieza corre antes de repetir el efecto o al desmontar el componente; ahí se llama `abort()`.
Para reintentar, cambio un contador que está en las dependencias: React limpia la carga anterior y lanza otra.
`useReducer` junta todas las formas de cambiar el equipo en una función pura (`equipoReducer`) que se puede probar sin React.
El Context deja que `PanelEquipo` lea el equipo sin recibirlo por props.
- **Decisión propia:** El equipo vive en `App`, por encima del catálogo, porque al ocultar el catálogo su estado se pierde: si el equipo estuviera dentro se vaciaría. Guardo solo los IDs, como pide la plantilla de Next, y el panel busca los héroes en el catálogo. Con `?lento=1` lanzo las peticiones antes de la espera de 2 s y no después, porque si la espera va primero, al ocultar no hay nada en Network que cancelar. No agregué `useMemo` ni `useCallback`: no medí nada que lo justifique (18 héroes, el filtro y `resumirEquipo` son instantáneos), y memorizar sin medir solo agrega código.
- **Commit:** 5193300

## 5.6 · Gestión de estado global

- **Requisito:** Separar los tres tipos de estado: remoto (catálogo y misiones de la API), local (equipo con Context + `useReducer`, guardado en `localStorage` con lectura validada) y de URL (búsqueda y misión en `?q=` y `?mision=`), sin duplicar ningún dato.
- **Dónde:**
  - Remoto: `labs/vite/src/useCatalogo.ts` → `useCatalogo(url)` (solo lectura de la API v1).
  - Local: `packages/dominio/equipoReducer.ts` → `equipoReducer` y `Accion` (código que pasó las pruebas de la plataforma); `labs/vite/src/App.tsx` → `useReducer(equipoReducer, null, () => leerEquipoGuardado(leerAlmacen()))`, `useEffect(() => guardarAlmacen(ids), [ids])` y `EquipoContext.Provider`; `labs/vite/src/EquipoContext.tsx` → `useEquipo()`.
  - Validación de lo guardado: `packages/dominio/equipoGuardado.ts` → `CLAVE_EQUIPO`, `leerEquipoGuardado(texto)` (Zod: hasta 4 enteros positivos sin repetir; si no, `[]`) y `serializarEquipo(ids)` (`null` = borrar la clave).
  - URL: `packages/dominio/filtrosUrl.ts` → `leerFiltros(search)` y `escribirFiltros(filtros, searchActual)` con `URLSearchParams`; `labs/vite/src/useFiltrosUrl.ts` → `useFiltrosUrl()` con `history.replaceState`.
  - Sin duplicados: `labs/vite/src/PanelEquipo.tsx` → `PanelEquipo` saca los héroes de los `ids` del reducer y del catálogo remoto con `find`; no guarda copia.
  - En la interfaz: al escribir en «Buscar héroe» o elegir una «Misión», la barra de direcciones cambia a `?q=…&mision=…`; al recargar, el filtro, la misión y el panel «Mi equipo» siguen iguales; «Vaciar equipo» borra el equipo guardado.
- **Cómo se comprueba:**
  - `tests/equipoGuardado.test.ts`: acepta `[3,1,7]` y rechaza (empieza vacío) `null`, texto que no es JSON, objetos, textos, `null` dentro de la lista, decimales, negativos, cero, más de 4 ids y repetidos; `serializarEquipo([])` es `null`; lo que se guarda se vuelve a leer igual.
  - `tests/filtrosUrl.test.ts`: `leerFiltros("?q=bruma&mision=2")`, espacios y acentos, misión no válida → `null`; `escribirFiltros` quita filtros vacíos, conserva `?lento=1` y lo escrito se vuelve a leer igual.
  - `tests/equipoReducer.test.ts` (agregada en el commit 5193300, adaptada al reducer de la plataforma): añadir sin duplicar ni pasar de 4, retirar, vaciar, sin mutar el estado anterior.
  - `npm test` → `Test Files 9 passed (9)`, `Tests 50 passed (50)`; `npm run typecheck` sin errores; `npm run build` correcto.
  - Pruebas de la plataforma del reducer pasadas: añade y retira IDs sin mutar, rechaza duplicados y quinto ID, vacía el equipo.
  - Captura `docs/capturas/paso10.png`: la app después de recargar, con el equipo conservado y la URL con `?q=volt&mision=1` visible.
- **Explicación:**
El estado remoto viene de la API y solo se lee: la fuente de verdad es el servidor.
El estado local es del usuario en este navegador: el equipo vive en un reducer, se comparte por Context y se copia en `localStorage` para sobrevivir a la recarga.
El estado de URL es lo que debe poder compartirse con un enlace: búsqueda y misión.
`history.replaceState` cambia la URL sin recargar y sin llenar el historial con cada tecla.
Lo guardado en `localStorage` se trata como dato externo: entra como `unknown` y se valida con Zod.
- **Decisión propia:** Cada dato vive en un solo sitio según quién lo controla. El catálogo y las misiones son de la API: guardarlos aparte arriesga mostrar datos viejos, así que se piden de nuevo. El equipo es una elección personal y no tiene que ver con un enlace: va en `localStorage`. La búsqueda y la misión sí describen lo que se está mirando y tiene sentido compartirlas, por eso van en la URL. El equipo se guarda como ids y no como héroes completos porque los datos de cada héroe (coste, estadísticas) son de la API y pueden cambiar; con ids el panel siempre muestra los datos actuales del catálogo, lo guardado ocupa poco y es fácil de validar. Uso `replaceState` y no `pushState` para que «Atrás» no recorra cada letra escrita. Al adoptar el reducer de la plataforma, `retirar` y `vaciar` ya no devuelven el mismo array si nada cambia; ajusté dos pruebas y el botón «Vaciar equipo», que ahora mira `ids.length`.
- **Commit:** c27e9c2

## 5.5 · Formatos de intercambio

- **Requisito:** Usar y validar tres formatos de intercambio: JSON (respuestas de la API), URLSearchParams (filtros por nombre y rol en la URL, escritos con `serializarFiltros`) y FormData (formulario «Guardar borrador del equipo» validado con Zod, con errores por campo).
- **Dónde:**
  - JSON (sin cambios en este paso): `packages/dominio/cargar.ts` → `cargarJSON<unknown>` (`respuesta.json()`); `packages/dominio/catalogo.ts` → `cargarHeroes` + `validarPaginaHeroes` y `cargarMisiones`; `packages/dominio/esquemas.ts` → `esquemaPaginaHeroes`, `validarMisiones`.
  - URLSearchParams: `packages/dominio/filtros.ts` → `serializarFiltros(nombre, rol)` (código que pasó las pruebas de la plataforma); `packages/dominio/filtrosUrl.ts` → `Filtros` (`nombre`, `rol`, `mision`), `leerFiltros` y `escribirFiltros` (usa `serializarFiltros` y conserva `?mision` y `?lento`); `labs/vite/src/ui/Filtros.tsx` → `<select id="filtrar-rol">`, con los roles del catálogo sin repetir que calcula `labs/vite/src/Catalogo.tsx` (`[...new Set(...)]`) y filtro por rol.
  - FormData: `packages/dominio/borrador.ts` → `validarBorrador(datos: FormData)`, `leerBorradorGuardado`, `CLAVE_BORRADOR`; `labs/vite/src/BorradorEquipo.tsx` → `BorradorEquipo` (`new FormData(evento.currentTarget)` en `onSubmit`, guarda en `localStorage` con la clave `nexo-borrador`); se muestra dentro de `PanelEquipo`.
  - En la interfaz: bajo «Buscar héroe» aparece el selector «Rol» («Todos los roles» o uno del catálogo); al escribir o elegir, la barra de direcciones cambia a `?nombre=…&rol=…`. Al final del panel «Mi equipo», el formulario «Guardar borrador del equipo» (nombre y nota) muestra un error en rojo bajo cada campo inválido o «Borrador guardado: «…»».
- **Cómo se comprueba:**
  - `tests/filtros.test.ts`: `serializarFiltros` codifica ñ (`Pe%C3%B1a`), espacios (`+`) y `&` (`%26`), admite vacíos (`nombre=&rol=`) y hace ida y vuelta con `new URLSearchParams(...)` sin perder ningún valor.
  - `tests/filtrosUrl.test.ts` (adaptada de `?q` a `?nombre` y `?rol`): lee y escribe nombre, rol y misión, quita los vacíos, conserva `?lento=1` y lo escrito se vuelve a leer igual.
  - `tests/borrador.test.ts`: crea un `FormData` en la prueba y comprueba nombre obligatorio, 3–40 caracteres, nota de hasta 200, un error por campo a la vez, un `File` en lugar de texto se rechaza y el borrador guardado se valida al leerlo.
  - `tests/catalogo.test.ts` y `tests/cargar.test.ts` (agregadas en los commits f0adf3b y 2b9f4bc) siguen validando el JSON de la API.
  - `npm run typecheck` sin errores; `npm test` → `Test Files 11 passed (11)`, `Tests 65 passed (65)`; `npm run build` correcto.
  - Captura `docs/capturas/paso11.png`: la app con `?nombre=…&rol=…` en la barra de direcciones y el formulario mostrando un error por campo.
- **Explicación:**
JSON: `respuesta.json()` devuelve datos sin tipo, así que entran como `unknown` y Zod los valida.
JSON no tiene fechas ni `undefined`: una fecha llega como texto y una propiedad `undefined` desaparece.
URLSearchParams: en la URL todo es texto, así que la misión se convierte a número a mano y se rechaza si no es un entero positivo.
`URLSearchParams` codifica ñ, espacios y `&` para que no rompan la URL.
La URL tiene un límite de longitud, por eso solo guarda filtros cortos.
FormData: cada campo llega como `string`, `File` o `null`, nunca como número ni ya validado.
Por eso se valida igual con Zod, con un mensaje por campo.
- **Decisión propia:** `serializarFiltros` siempre escribe los dos parámetros, aunque estén vacíos (`nombre=&rol=`). En `escribirFiltros` recorro su resultado y quito los vacíos para que la URL siga limpia, como en el paso 10. Ya no leo `?q`: un enlace viejo con `?q=` simplemente no filtra. El formulario usa `noValidate` para que los mensajes vengan siempre de Zod y no del navegador. El borrador va en su propia clave de `localStorage` junto a `nexo-equipo`, porque la API v1 es de solo lectura. Al leerlo de vuelta se valida con el mismo esquema, porque lo guardado también es un dato externo.
- **Commit:** c707a97

## 4.6 · Componentes UI modernos

- **Requisito:** Construir componentes de interfaz reutilizables y accesibles: estados del catálogo (cargando, error, vacío, lista), tarjeta, filtros, formulario con errores ligados al campo, avisos y diálogo modal nativo; tokens CSS con contraste AA, foco visible y diseño responsivo a 360, 768 y 1440 px. Después (pasos 30 a 36), un sistema de diseño compartido en `packages/estilos` que usan el laboratorio Vite y la app Next: tokens primitivos, semánticos con un tema dorado, escalas, estilos base, una comprobación de contraste con pruebas y módulos CSS que solo usan tokens.
- **Dónde:**
  - `labs/vite/src/EstadoCatalogo.tsx` → `EstadoCatalogo` y `Props` (código que pasó las pruebas de la plataforma): `role="status"` al cargar, `role="alert"` con «Reintentar» en error, «Sin héroes» y la lista de nombres como `<button>` que llaman a `onSeleccionar(id)`.
  - `labs/vite/src/Catalogo.tsx` → `Catalogo` usa `EstadoCatalogo` para cargando / error / lista, conserva «Cancelar carga», el estado «Carga cancelada», `?lento=1` y `?fixture=invalido` (en `useCatalogo`), y abre la ficha en un `Dialogo` con `abrirFicha(id)`.
  - `labs/vite/src/ui/Tarjeta.tsx` → `Tarjeta` (antes `TarjetaHeroe`; borde con `:focus-within`); `ui/Filtros.tsx` → `Filtros` («Buscar héroe» y «Rol» con `<label htmlFor>`); `ui/Formulario.tsx` → `Formulario` y `Campo` (`aria-invalid` y `aria-describedby` hacia el error); `ui/Aviso.tsx` → `Aviso` (`info` / `exito` con `role="status"`, `error` con `role="alert"`); `ui/Dialogo.tsx` → `Dialogo` (`<dialog>` con `showModal()`, `aria-labelledby`, Esc, botón «Cerrar» y devolución del foco).
  - `labs/vite/src/BorradorEquipo.tsx` → `BorradorEquipo` conserva la lógica (FormData + Zod + localStorage) y pinta con `Formulario`.
  - `labs/vite/src/style.css` → en el paso 12, tokens en `:root` (`--color-*`, `--espacio-*`, `--radio-*`, `--fuente-base`, `--texto-*`, `--foco-*`), `:focus-visible` para todos los elementos interactivos y `@media (min-width: 768px)` / `(min-width: 1440px)`. Desde el paso 33, los tokens y el foco salen de `packages/estilos`, y en `style.css` solo quedan la disposición y las media queries.
  - Configuración de pruebas: `vitest.config.ts` (excluye `tests/e2e`); `@testing-library/react` 16.3.3, `@testing-library/dom` 10.4.2 y `jsdom` 31.0.1 como devDependencies exactas.
  - Sistema de diseño (paso 30): `packages/estilos/primitivos.css` → `--nexo-*` (exacto, fuera de Prettier). Es la paleta con nombre propio (tinta, pino, salvia, niebla, lima, musgo, oro, coral) y las dos familias tipográficas. Ningún componente la usa directamente.
  - Tokens semánticos (paso 31): `packages/estilos/semanticos.css` → `--color-*` y `--fuente-*` en `:root`, cada uno apuntando a un primitivo (`--color-acento: var(--nexo-lima-300)`), y `.tema-formacion`, que solo cambia tres semánticos (`--color-acento`, `--color-acento-hover`, `--color-foco`) a los oros. Exacto, fuera de Prettier. La usa `apps/web/app/formacion/[id]/page.tsx` en su `<main className="pagina tema-formacion">`.
  - Escalas (paso 32): `packages/estilos/escalas.css` → `--texto-*` (xs a display, con `clamp()` en título y display), `--altura-linea*`, `--interletra-*`, `--espacio-1` a `--espacio-9`, `--radio-*`, `--sombra-*`, `--ancho-maximo`, `--margen-pagina`, `--duracion-*` y `--curva-nexo`. Exacto, fuera de Prettier.
  - Base (paso 33): `packages/estilos/base.css` → `box-sizing`, `body` y títulos con tokens, `:focus-visible` con `--color-foco`, las clases globales `.kicker`, `.boton-primario` y `.superficie`, y `prefers-reduced-motion`. Exacto, fuera de Prettier. `labs/vite/src/main.tsx` importa los cuatro archivos en orden (primitivos, escalas, semánticos, base) y después `style.css`. `labs/vite/src/style.css` ya no repite tokens, tipografía, foco ni movimiento reducido: solo queda la disposición del laboratorio y tres colores que el sistema no tiene (`--color-exito`, `--color-info`, `--color-velo`). `labs/vite/src/App.tsx` → `App`: la portada es un `<header className="superficie">` con `<p className="kicker">` y el botón «Ocultar catálogo» usa `boton-primario`.
  - Contraste (paso 34): `packages/estilos/contraste.ts` → `luminancia`, `contraste` y `cumpleAA` (exacto, fuera de Prettier). Es la fórmula de luminancia relativa de WCAG: lanza con un hex que no sea `#rrggbb` y redondea la razón a dos decimales.
  - App web (paso 35): `apps/web/app/globals.css` (exacto, fuera de Prettier) importa los cuatro archivos de `packages/estilos` y conecta las fuentes. `apps/web/app/layout.tsx` → `dmSans` y `spaceGrotesk` con `next/font/google` (variables `--fuente-dm-sans` y `--fuente-space-grotesk`, puestas en `<html>`). `apps/web/next.config.ts` no cambió: su `turbopack.root` en la raíz del monorepo ya permite importar `packages/estilos`. Se borró page.module.css, que ninguna página usaba. Lo que la app aún necesitaba del globals.css de create-next-app (body en columna, `color-scheme: dark`, color de enlaces, `.error-campo`) pasó a `apps/web/app/esqueleto.css` con tokens.
  - Componentes con tokens (paso 36): `apps/web/components/TarjetaHeroe.module.css` (exacto, fuera de Prettier) y `apps/web/components/TarjetaHeroe.tsx` → `TarjetaHeroe` con ``className={`${styles.tarjeta} ${seleccionada ? styles.seleccionada : ""}`}``. «Reclutar» usa la clase global `boton-primario` y es un botón de alternancia con `aria-pressed` (desde la corrección de [INC-13](incidencias.md); antes cambiaba a «Retirar»). El mismo criterio (solo tokens, sin colores ni px de texto o espacio a mano) se aplicó al resto: `apps/web/components/Planificador.module.css` (rejilla de tarjetas), `apps/web/components/MisEquipos.module.css` (y cada equipo es una `superficie`), `apps/web/components/Retrato.tsx` (radio `var(--radio-sm)`), `apps/web/app/(campana)/campana.module.css`, `apps/web/app/catalogo/catalogo.module.css` (sin `--color-enlace` ni hex, con el foco de `base.css`) y `apps/web/app/esqueleto.css`. Este último no tiene valores de respaldo ni reglas `.pendiente` (ningún componente las usaba desde el paso 29), y da a botones secundarios, campos, `fieldset` y `<dialog>` estilos de tokens. Los campos llevan `--color-borde-fuerte`.
  - Accesibilidad final (2026-12-09):
    - `labs/vite/src/ui/Dialogo.tsx` → `Dialogo`: ya no tiene `onKeyDown` en el `<dialog>` (regla `no-noninteractive-element-interactions` de jsx-a11y strict). Esc lo maneja `onCancel`, como `ConfirmarDialogo` y `BriefingEnDialogo`.
    - Títulos por página (WCAG 2.4.2): `apps/web/app/layout.tsx` → `metadata` con la plantilla `%s · NEXO`. Cada ruta pone el suyo: «Campaña», «Catálogo», «Acerca», «Mis equipos», «Ingresar», «Coordinación» y «Página no encontrada». `generateMetadata` da «Formación · <nombre de la misión>» en `apps/web/app/formacion/[id]/page.tsx` y el nombre del héroe en `apps/web/app/heroes/[id]/page.tsx`. `apps/web/app/heroes/[id]/not-found.tsx` da «Héroe no encontrado» y `apps/web/app/error.tsx`, «Error al cargar · NEXO» (con `document.title`).
    - «Saltar al contenido» (WCAG 2.4.1): primer elemento del `<body>` en `apps/web/app/layout.tsx`. Su clase `.saltar-contenido`, en `apps/web/app/esqueleto.css`, usa solo tokens y lo deja fuera de la vista hasta que recibe el foco. Cada `<main>` de `apps/web/app` tiene `id="contenido"` y `tabIndex={-1}`.
    - Lint: `eslint.config.js` aplica `eslint-plugin-jsx-a11y` 6.10.2 en modo strict a los `.tsx`. `apps/web/eslint.config.mjs` sube a strict las reglas del mismo plugin, que ya registra `eslint-config-next`.
    - Auditoría con axe: `tests/e2e/accesibilidad.spec.ts`, con `@axe-core/playwright` 4.14.1 (ver la 3.9).
  - Rediseño visual con la referencia de la docente (`/ejemplos/nexo/`, 2026-12-09). Solo cambia el aspecto; no añade funciones. Los archivos aprobados exactos no cambiaron: `packages/estilos`, `globals.css`, `TarjetaHeroe.module.css`, `EnlaceHeroe.tsx` y `lib/*.ts`.
    - Campaña: `apps/web/app/(campana)/page.tsx` → portada con la imagen guardianes.png de la docente (`next/image` con `fill`, `preload` y `fetchPriority="high"`), degradado, titular con la última línea en acento, «Elegir una misión», contador de agentes y misiones, y franja «Distintos poderes. Un mismo propósito.». `apps/web/components/MisionesCampana.tsx` → `MisionesCampana`: rejilla de 3 columnas (2 en tableta, 1 en móvil). Cada tarjeta muestra el riesgo, «Operación 0N», las cifras, los roles en chips y «Ver briefing y requisitos». El expediente se abre en un `<dialog>` nativo con condiciones, roles, pasos y «Formar equipo para esta misión». La misión abierta queda con borde de acento. `CondicionesMision.tsx` reúne las tres condiciones.
    - Formación (`.tema-formacion`): `apps/web/app/formacion/[id]/page.tsx` → título con el nombre de la misión y disposición en `formacion.module.css` (arsenal y panel de 350 px). `EscenarioCuartel.tsx`: «Cuartel de operaciones» con 4 plazas; las vacías son enlaces al arsenal. `Planificador.tsx` → «Arsenal de héroes» con «Buscar agente», chips de rol con `aria-pressed` y aviso «X se une al escuadrón» en una región `role="status"`. `PanelEquipo.tsx` → «Planificador de misión» con barras de presupuesto y potencia y condiciones ✓/○ (cada una se lee «Cumplida» o «Pendiente»). `PuestosEscuadron.tsx` → retrato pequeño y «×» con el mismo nombre accesible «Retirar a X del escuadrón».
    - Tarjetas: `CuerpoCompleto.tsx` recorta el atlas `arte.cuerpoCompleto` (6 × 3, celdas 3:4) como decorativo (`alt=""`, lazy, `sizes`). `TarjetaHeroe.tsx` suma `TarjetaArsenal.module.css` al módulo exacto, con insignia de rol, «En tu equipo», poder, coste y botón «Reclutar agente». `Estadisticas.tsx` escribe cada valor y añade una barra decorativa (`aria-hidden`).
    - Resto: `Cabecera.tsx` (marca «NEXO / Operations network», navegación centrada y estado de la sesión), pie en `layout.tsx`, catálogo y `heroes/[id]` (figura de cuerpo completo con prioridad y datos en una `superficie`). `esqueleto.css` añade estilos de títulos de página y `.solo-lectores`. Ingresar, Mis equipos y Coordinación solo toman el estilo común de títulos.
    - Dominio: `packages/dominio/tipos.ts` y `esquemas.ts` → campos opcionales `poder`, `descripcion` y `arte.cuerpoCompleto` en el héroe, y `riesgo` y `descripcion` en la misión. Son opcionales porque las misiones publicadas por coordinación llegan sin ellos.
    - Imágenes de la docente registradas en `docs/licencias.md`; se cargan desde https://frontend-ucaldas-yanethm.fly.dev/imagenes/nexo/ (la regla de `images.remotePatterns` ya lo permitía) y no se copian al repositorio.
  - En la interfaz: los héroes aparecen como botones con su nombre (una columna en móvil, rejilla desde 768 px, cuatro columnas en 1440 px). Al pulsar uno se abre «Ficha de …» con estadísticas, «Reclutar» y «Cerrar». Sin resultados se lee «Ningún héroe coincide…» con «Limpiar filtros» y debajo «Sin héroes». Con el equipo vacío, el panel dice «Aún no has reclutado ningún héroe. Abre la ficha de un héroe del catálogo y pulsa «Reclutar»». Al navegar con Tab, cada control muestra un contorno de foco: amarillo en el paso 12; desde el paso 33, `--color-foco` (lima, y dorado dentro de `.tema-formacion`).
- **Cómo se comprueba:**
  - `tests/EstadoCatalogo.test.tsx` (jsdom + Testing Library): `status` «Cargando héroes…», `alert` con el mensaje y «Reintentar» llama a `onReintentar`, «Sin héroes» sin lista, los nombres recibidos como botones, y pulsar «Raíz» llama a `onSeleccionar(37)`.
  - `tests/Dialogo.test.tsx`: abre con `showModal`, el título nombra el diálogo por `aria-labelledby`, Esc lo cierra y devuelve el foco al botón que lo abrió, y «Cerrar» lo cierra. jsdom no implementa `showModal()`/`close()`: la prueba los simula con el atributo `open`; el fondo y el foco atrapado solo se ven en el navegador.
  - Contraste calculado con la fórmula de luminancia de WCAG (AA = 4.5:1): texto/fondo 16.28, texto/superficie 13.17, botón 13.82, error/fondo 7.92, error/superficie 6.41, éxito/fondo 11.77, info/fondo 11.40, foco/fondo 12.54; borde de los campos/fondo 5.99 (AA pide 3:1 en lo que no es texto). Los valores están anotados en `style.css`. Son los del paso 12, con los tokens de entonces; los actuales los comprueba `tests/contraste.test.ts` (paso 34).
  - `npm run typecheck` sin errores; `npm test` → `Test Files 13 passed (13)`, `Tests 74 passed (74)`; con un `tests/e2e/temporal.spec.ts` que falla a propósito siguen 13 archivos (se ignora); `npm run build` correcto.
  - Paso 30: `npx prettier --check packages/estilos/primitivos.css` → «All matched files use Prettier code style!», y el archivo coincide carácter por carácter con el entregado. `npm run typecheck`, `lint`, `format:check`, `npm test` y los builds siguen en verde (el CSS aún no se importa en ningún sitio).
  - Paso 31: `npx prettier --check packages/estilos/semanticos.css` → sin cambios. Cada `var(--nexo-…)` de los semánticos existe en `primitivos.css` (18 colores y 2 fuentes, ninguno huérfano). El cambio de tema no se puede ver hasta que se importen los archivos (pasos 33 y 35).
  - Paso 32: `npx prettier --check packages/estilos/escalas.css` → sin cambios. Los valores de respaldo que ya usaba `apps/web/app/esqueleto.css` (`var(--espacio-7, 3rem)`, `var(--radio-md, 8px)`, `var(--ancho-maximo, 1440px)`…) coinciden con estas escalas, así que al importarlas (paso 35) la disposición no salta.
  - Paso 33: `npx prettier --check packages/estilos/base.css` → sin cambios. `npm run build` del laboratorio genera un único CSS con los cuatro archivos y `style.css`, en ese orden. Contraste del laboratorio con los nuevos tokens, con la misma fórmula de WCAG (anotado en `style.css`): éxito/superficie 10.43, info/superficie 10.10, texto de peligro/superficie 9.49, borde fuerte/fondo 4.74 (los campos y los botones de la lista usan `--color-borde-fuerte`).
  - Paso 34: `tests/contraste.test.ts` (8 pruebas) lee los colores de `primitivos.css` y `semanticos.css`, sin copiarlos: sobre la superficie, texto 14.03, texto suave 9.98 y texto tenue 7.51; acento sobre fondo 13.82; texto sobre acento lima 12.43 y sobre el oro de `.tema-formacion` 9.61; negro/blanco 21 en los dos órdenes; `#777777` sobre blanco 4.48 (falla AA y pasa como texto grande); un hex inválido lanza «Color inválido: … Usa el formato #rrggbb». El borde `#304243` sobre `#0c181a` da 1.71, por debajo del 3:1 que pide un control, y por eso los campos usan `--color-borde-fuerte` (`#6d897a`, 4.74). Comprobé que la prueba sirve: con `--color-borde-fuerte` apuntando a `--nexo-pino-500` falla con `expected 1.71 to be 4.74`. `npm test` → `Test Files 43 passed (43)`, `Tests 536 passed (536)`.
  - Paso 35: `npm run build:web` correcto, con las 9 rutas. Con `next start`, en el navegador `body` usa «DM Sans», `h1` usa «Space Grotesk» (las dos en `document.fonts` como cargadas) y en `/formacion/1` el `.kicker` sale `rgb(223, 196, 138)`, es decir `--nexo-oro-300` del tema dorado. Al revisarlo vi que «Ingresar» de la cabecera quedaba con texto claro sobre lima (1.15:1), porque `.cabecera-app a { color: inherit }` pesa más que `.boton-primario`. Lo corregí en `esqueleto.css` con `.cabecera-app .boton-primario` (sobre-acento/acento 12.43).
  - Paso 36: `grep -rnE "#[0-9a-fA-F]{3,8}" --include=*.module.css apps/web/app apps/web/components` → sin resultados; también sin hex en `esqueleto.css` ni en `globals.css`, y sin `style={{…}}` con colores o px en los componentes. Lo único que queda en línea es la posición calculada del atlas en `Retrato`. Contraste de los nuevos usos: acento sobre la superficie de la tarjeta 12.25, acento sobre la tarjeta seleccionada (`--color-superficie-activa`) 9.58, texto suave sobre la seleccionada 7.81, texto sobre el botón secundario 12.63 y borde fuerte del campo sobre `--color-fondo-profundo` 4.90.
  - Corrección del recorrido ([INC-13](incidencias.md)): `tests/TarjetaHeroe.test.tsx` (3 pruebas). Pulsar el primer «Reclutar» y, buscándolos de nuevo, el segundo recluta a los dos primeros héroes; el nombre accesible no cambia y `aria-pressed` pasa a `true`; un segundo clic retira. Con el código anterior las tres fallan (el equipo queda en `1,3`).
  - Accesibilidad final (2026-12-09):
    - `tests/Dialogo.test.tsx`: Esc se prueba lanzando el evento `cancel`, que es lo que hace el navegador al pulsar Esc en un `<dialog>` modal; jsdom no lo hace. El diálogo cancela el cierre nativo (`defaultPrevented`), se cierra y devuelve el foco.
    - `tests/titulos.test.tsx` (4 pruebas): plantilla del layout; «Formación · Apagón en el puerto» y «Formación · misión 999»; «Voltaria» y «Héroe no encontrado» con `abc` y con un 404; la página de error pone «Error al cargar · NEXO».
    - `npm run lint`, con jsx-a11y strict: solo encontró el `onKeyDown` de `Dialogo`. Sin errores después del cambio.
    - `tests/e2e/accesibilidad.spec.ts` contra `npm run dev:web` → `12 passed`. Antes de desplegar, contra https://nexo-s3.vercel.app solo fallaban los títulos y «Saltar al contenido», que aún no estaban publicados; axe no reportó violaciones en ninguna de las 9 rutas. Después del deploy, contra producción → `12 passed` (detalle en la 3.9).
  - Rediseño visual (2026-12-09):
    - `npm run typecheck`, `lint` (jsx-a11y strict), `format:check`, `npm test` (`Test Files 46 passed (46)`, `Tests 553 passed (553)`), `build`, `build:web` y `revisar-entrega` (`lista=true`) en verde. `tests/TarjetaHeroe.test.tsx` busca ahora «Reclutar agente» y comprueba lo mismo que antes: orden estable, `aria-pressed` y ningún botón «Retirar» en las tarjetas.
    - `tests/e2e/accesibilidad.spec.ts` contra `next start` → `12 passed`. Con un script aparte, axe sin violaciones a 1440 y 360 px en el expediente de la campaña abierto, la formación con el aviso visible y el arsenal filtrado. El foco entra en «Cerrar» y vuelve al botón que abrió el expediente.
    - Sin desbordamiento horizontal a 360 y 768 px en las 8 rutas (`document.documentElement.scrollWidth` igual al ancho de la ventana).
    - Después del merge `57bccc4` (PR #43): `npm run humo` → `{"lista":true,"frontend":200,"api":200}` y `NEXO_URL=https://nexo-s3.vercel.app npx playwright test accesibilidad` → `12 passed`. La prueba de recorrido con sesión también pasó contra producción (ver la 3.9).
  - Pruebas de la plataforma de `EstadoCatalogo` pasadas: carga y error accesibles, lista vacía y nombres recibidos, reintentar y seleccionar llaman al callback.
  - Captura `docs/capturas/paso12.png`: el diálogo abierto con la ficha de un héroe en vista móvil de 360 px (DevTools).
- **Explicación:**
Un componente reutilizable recibe todo por props tipadas y no sabe de dónde vienen los datos: `EstadoCatalogo` solo pinta un estado.
Los roles ARIA avisan al lector de pantalla (`status` anuncia sin interrumpir, `alert` interrumpe) y `aria-invalid` con `aria-describedby` une cada campo con su error.
`<dialog>` con `showModal()` ya trae lo difícil de un modal: bloquea el resto de la página, encierra el foco y tiene fondo propio.
El sistema de diseño separa capas: los primitivos son la paleta en bruto (`--nexo-lima-300`) y los semánticos dicen para qué sirve cada color (`--color-acento`). Los componentes solo usan semánticos.
Por eso el tema dorado no duplica estilos: `.tema-formacion` cambia a qué primitivo apuntan tres semánticos, y todo lo de dentro se vuelve dorado con las mismas reglas. Sin esa separación habría que repetir cada regla con otro color o cambiar la paleta de toda la app.
Las escalas dan una lista corta de tamaños, espacios y tiempos, y la base los aplica al HTML; por eso importa el orden de los imports (primitivos, escalas, semánticos, base).
`contraste.ts` convierte el contraste en una prueba: si un token deja de cumplir AA, `npm test` falla.
`next/font` sirve las fuentes desde el mismo dominio, sin saltos al cargar. Un módulo CSS da clases únicas por componente y, como solo usa tokens, cambia con el tema sin tocar su CSS.
- **Decisión propia:** Uso `<dialog>` nativo en vez de un `div` con `position: fixed` porque el navegador ya vuelve inerte el resto de la página y encierra el foco; hacerlo a mano necesita mucho código y es fácil dejar huecos. Esc lo gestionaba en `onKeyDown` para que el cierre pasara siempre por `onCerrar`, igual que el botón, y guardo el elemento que tenía el foco para devolvérselo al cerrar. (En la revisión final de accesibilidad, Esc pasó a `onCancel`: el navegador ya convierte Esc en el evento `cancel`, y un `onKeyDown` en un elemento no interactivo lo prohíbe jsx-a11y strict. El cierre sigue pasando por `onCerrar`.) Todo lo que se pulsa es `<button type="button">` y no un `div` con `onClick`: el botón ya se enfoca con Tab, se activa con Enter y Espacio, y el lector lo anuncia como botón. Por eso la lista de héroes es de botones y la ficha completa va en el diálogo. Los tokens parten de los colores que ya tenía el laboratorio (fondo `#0c181a`, acento `#c9ee85`). Añadí `--color-borde` más claro (`#7f9a95`), porque el anterior (`#415755`) no llegaba a 3:1 sobre el fondo, y un foco amarillo (`#ffd166`) distinto del acento. El foco va separado del botón con `outline-offset`, porque sobre el verde del botón daría 1.10:1. (Paso 12. Desde el paso 33 esos colores salen del sistema de diseño: los campos usan `--color-borde-fuerte` y el foco es `--color-foco`, también separado con `outline-offset`.) Calculé cada contraste con la fórmula de WCAG y lo anoté junto a los tokens. Sistema de diseño: los archivos de `packages/estilos` se copian exactos y van en `.prettierignore` aunque hoy Prettier no los cambie, porque un `npm run format` futuro no debe poder reescribir código que pasó las pruebas de la plataforma. En el laboratorio no borré `style.css`, aunque la plataforma pedía cambiar el import: al quitarlo se perdían la rejilla del catálogo, el diálogo y los avisos. Lo dejé como último import y solo con lo que el sistema no cubre. El texto de la etiqueta pasó de «RETO 04 / MI LABORATORIO» a «Reto 04 / Mi laboratorio»: `.kicker` ya lo pone en mayúsculas, y así el lector de pantalla no lo deletrea como siglas. Los avisos de error usan `--color-texto-peligro` (coral claro, 9.49 sobre la superficie) y no `--color-peligro`, que dejé para el borde del campo inválido. Las pruebas de contraste leen los hex de los CSS en vez de repetirlos, porque si se copian quedarían en verde aunque alguien cambiara la paleta. En la app web no metí en `globals.css` las reglas que todavía hacían falta (debía quedar exacto). Las pasé a `esqueleto.css`, que ya era la hoja global de la disposición. Quité el `light-dark()` de `.error-campo`, porque la app ahora solo tiene tema oscuro. No borré `esqueleto.css` como sugería su comentario original. Lo que contiene (`.pagina`, la cabecera, `.dos-columnas`, el pie) lo usan casi todas las páginas, y otras evidencias citan esa ruta. Lo dejé como hoja global de disposición, solo con tokens, y llevé a módulos únicamente lo que es de un componente. Los botones que no son primarios tienen un estilo secundario global (`button:not(.boton-primario)`), en vez de añadir una clase a cada botón de cada formulario. La tarjeta pone el retrato dentro de `.cuerpo`, porque el módulo exacto no trae una disposición en fila. Accesibilidad final: el plugin pide `eslint ^9` y el proyecto usa ESLint 10. En vez de `--force` o `--legacy-peer-deps`, que afectarían a todo el árbol, uso un `overrides` solo para ese plugin en `package.json`. La versión es la misma que ya traía `eslint-config-next`, así que queda una sola copia y las dos configuraciones usan la misma instancia. La página de error es un componente cliente y no puede exportar `metadata`: pone su título con `document.title`, porque un `<title>` en el JSX quedaría junto al que ya escribe Next. Con `notFound()`, Next toma los metadatos de `not-found.tsx` y no los de la página; lo vi porque `/heroes/99999` salía con el título por defecto, y por eso la prueba de axe exige el título exacto de cada ruta. En `next dev` la prueba excluye `<nextjs-portal>`, el indicador de desarrollo de Next, que no existe en producción. Antes de fiarme de «sin violaciones» comprobé que axe sí detecta fallos en una página de control (`image-alt`, `button-name`, `color-contrast`, `document-title` y `html-has-lang`). Rediseño: lo que pidió la plataforma va por encima de la referencia. La referencia cambia el texto del botón a «✓ En equipo · retirar», pero así el nombre volvería a cambiar tras cada clic (el fallo de INC-13). Por eso el botón se llama siempre «Reclutar agente»: el estado lo dicen `aria-pressed`, el estilo pulsado y la insignia «En tu equipo», y «+» y «✓» son decorativos. El E2E sigue encontrándolo con `/reclutar/i`. Las plazas vacías del cuartel son enlaces y no botones, para que no cuenten como botones «Reclutar» en el recorrido. Lo que la referencia hacía con colores fijos lo rehíce con tokens y `color-mix()`, en módulos nuevos, porque el módulo exacto de la tarjeta no se puede tocar. A 360 px la formación se desbordaba: el `<main>`, dentro del `body` en columna flexible, tomaba el ancho de su contenido; las columnas implícitas `auto` crecían con los campos; y los `<fieldset>` no se encogen por defecto. Lo corregí con `width: 100%`, `minmax(0, 1fr)` y `min-inline-size: 0`, en vez de ocultar el desborde. El indicador de la cabecera muestra la sesión real («Sesión activa» o «Sin sesión») y no un «Central en línea» que no se comprueba.
- **Commit:** 9fec15e (el commit anterior, 9dfc8b5, solo contiene el renombrado de `TarjetaHeroe.tsx` a `ui/Tarjeta.tsx`: un `git add` falló y se hizo el commit solo con ese cambio). Sistema de diseño: paso 30 ac9d6a5, paso 31 8f4afc6, paso 32 55bac6d, paso 33 7a5fe67, paso 34 866c70b, paso 35 44ff730, paso 36 98e342a. Corrección del recorrido (INC-13): 2599b8a. Accesibilidad final: d498686. Rediseño visual: 81b1d74 (merge 57bccc4, PR #43)

## 3.8 · Tooling y flujo de desarrollo

- **Requisito:** Configurar las herramientas del flujo de trabajo: scripts de desarrollo, build con comprobación de tipos, lint, formato y pruebas sin modo watch; alias de importación; variables por ambiente sin secretos; y revisión del cambio por pull request.
- **Dónde:**
  - `package.json` → `scripts`: `dev`, `build` (`npm run typecheck && vite build …`), `typecheck`, `lint` (`eslint .`), `format:check` (`prettier --check .`), `test` (`vitest run`), que son los seis aprobados por la plataforma; además `format` (`prettier --write .`) y `preview`, que ya existía. Las devDependencies `eslint` 10.16.0, `@eslint/js` 10.0.1, `typescript-eslint` 8.75.0, `eslint-plugin-react-hooks` 7.1.1, `eslint-plugin-react-refresh` 0.5.8, `globals` 17.15.0 y `prettier` 3.10.2 tienen versión exacta y un solo `package-lock.json`.
  - `eslint.config.js` → flat config con `js.configs.recommended`, `tseslint.configs.recommended`, `reactHooks.configs.flat["recommended-latest"]` y `reactRefresh.configs.vite`; `globalIgnores` para `dist`, `node_modules`, `plantillas`, `coverage`. No desactiva ninguna regla.
  - `.prettierrc` (comillas dobles, punto y coma, 2 espacios, `printWidth` 120) y `.prettierignore` (`dist`, `node_modules`, `package-lock.json`, `plantillas`, `docs/capturas`, el Markdown escrito a mano y `labs/vite/src/EstadoCatalogo.tsx`, que es código de la plataforma).
  - Alias `@dominio` → `packages/dominio` en `tsconfig.json` (`paths`), `labs/vite/vite.config.ts` y `vitest.config.ts` (`resolve.alias`); los imports `../../../packages/dominio/…` de `labs/vite/src` pasan a `@dominio/…`.
  - Variables por ambiente: `labs/vite/src/vite-env.d.ts` → `ImportMetaEnv.VITE_NEXO_API`; `packages/dominio/entorno.ts` → `validarUrlApi`; `labs/vite/src/App.tsx` → `const API = validarUrlApi(import.meta.env.VITE_NEXO_API)`; `.env.example` con la URL pública de ejemplo. `.env` y `.env.local` quedan ignorados por `.env*` en `.gitignore`; `.env.example` no, gracias a `!.env.example`.
  - `labs/vite/src/useCatalogo.ts` → `Resultado` y `claveDe`: «cargando» se deriva de la clave de la petición en vez de hacer `setState` dentro del efecto (lo pidió la regla `react-hooks/set-state-in-effect`).
  - En la interfaz: sin `.env`, en lugar del catálogo aparece en rojo «Falta la variable VITE_NEXO_API. Copia .env.example como .env y reinicia npm run dev.».
- **Cómo se comprueba:**
  - `npm run typecheck`, `npm run lint` y `npm run format:check` terminan sin errores («All matched files use Prettier code style!»). `npm test` → `Test Files 14 passed (14)`, `Tests 77 passed (77)`. `npm run build` correcto.
  - `tests/entorno.test.ts`: la URL pública se acepta sin la barra final; si falta la variable, el mensaje dice cómo arreglarlo; se rechaza lo que no es `http(s)`.
  - El build falla con un error de tipos: añadí temporalmente `export const errorTemporal: number = "esto no es un número";` a `labs/vite/src/main.tsx` y `npm run build` se detuvo en `typecheck` con `labs/vite/src/main.tsx(7,14): error TS2322: Type 'string' is not assignable to type 'number'.` y código de salida 2, sin llegar a `vite build`. Después lo revertí con `git restore`.
  - El formateo masivo va en su propio commit, `75910e1` «Formato con Prettier», sin otros cambios, para que el diff del paso se pueda revisar.
  - Revisión del PR: en el PR #7 (https://github.com/ValeR000/Nexo-S3/pull/7) dejé este comentario sobre `labs/vite/src/useCatalogo.ts`: «Este cambio afecta cómo se muestra "cargando". Agrega una prueba que compruebe que al pulsar Reintentar pasa a "cargando" y luego a "listo".» Lo atiende el commit 559aed3, que agrega `tests/useCatalogo.test.tsx` con `fetch` simulado (las respuestas del reintento quedan pendientes hasta que la prueba las libera). Una prueba usa `renderHook`: error, `reintentar()` → `cargando` sin esperar a la red → `listo` con los 3 héroes. La otra pulsa el botón «Reintentar» del catálogo y ve «Cargando héroes…» y después la lista. Si se rompe la derivación de «cargando», las dos fallan con `expected 'error' to be 'cargando'`. `npm test` → `Test Files 15 passed (15)`, `Tests 79 passed (79)`.
  - Captura `docs/capturas/paso13.png`: el PR de este paso en GitHub con el comentario de revisión y el commit que lo atiende.
- **Explicación:**
ESLint encuentra errores de lógica que TypeScript no ve, como usar mal los hooks; Prettier se ocupa solo de la forma y deja el código igual para todos.
Los scripts hacen que todo se ejecute con el mismo comando en cualquier máquina y en CI. `vitest run` termina solo, sin modo watch.
El build ejecuta primero `typecheck` porque Vite quita los tipos sin comprobarlos: sin ese paso, un error de tipos llegaría a producción.
Un alias cambia `../../../packages/dominio/x` por `@dominio/x`. Tiene que estar en TypeScript, en Vite y en Vitest, porque cada herramienta resuelve los imports por su cuenta.
Vite solo expone las variables que empiezan por `VITE_` y las copia al código del navegador: por eso `.env.example` no lleva secretos.
- **Decisión propia:** No desactivé ninguna regla: la única que falló (`set-state-in-effect`) señalaba un render de más en `useCatalogo`, y lo resolví derivando «cargando» de la clave de la petición. Quité el valor de reserva que tenía `App.tsx` para la URL: si falta la variable es mejor ver un error claro que usar en silencio una URL escondida en el código. Dejé fuera de Prettier el Markdown, porque reacomodaba las listas de las evidencias, y `EstadoCatalogo.tsx`, que tiene que quedar igual al que aprobó la plataforma. No metí los archivos `*.config.ts` en `tsconfig.json`: usan `node:url` y comprobarlos obligaría a instalar `@types/node` solo para eso. El formateo masivo va en un commit separado para que el cambio real del paso se lea sin ruido.
- **Commit:** 099e204 (el formateo masivo está en 75910e1)

## 3.9 · Testing frontend

- **Requisito:** Probar el frontend en varios niveles: reglas de negocio con pruebas unitarias y un contrato que distinga implementaciones correctas de defectuosas; componentes con estados de carga y error con Testing Library; y dejar listo el E2E con Playwright para el flujo con sesión.
- **Dónde:**
  - `tests/equipo.contrato.ts` → `probarReducer(reducer)` (código que pasó las pruebas de la plataforma; excluido de Prettier para conservarlo exacto).
  - `tests/equipo.test.ts` → `equipoReducerLibre` (adapta `equipoReducer` validando la acción con `comoAccion`, sin `as`) y seis versiones defectuosas: `aceptaDuplicados`, `aceptaQuinto`, `mutaConPush`, `retirarNoQuita`, `vaciarNoVacia` y `lanza`.
  - `tests/setup.ts` → `import "@testing-library/jest-dom/vitest"`, cargado por `vitest.config.ts` (`setupFiles`). Los matchers se usan en `tests/EstadoCatalogo.test.tsx`, `tests/Dialogo.test.tsx` y `tests/useCatalogo.test.tsx` (`toBeInTheDocument`, `toHaveTextContent`, `toHaveAttribute("open")`, `toHaveFocus`).
  - `playwright.config.ts` y `tests/e2e/recorrido.spec.ts`, copiados sin cambios de `nexo-taller-nuevo`; script `test:e2e` (`playwright test`) en `package.json`. Vitest los ignora (`exclude: tests/e2e/**`) y quedan fuera de Prettier.
  - Dependencias con versión exacta: `@testing-library/jest-dom` 8.0.0, `@playwright/test` 1.65.2 y `@types/node` 22.20.7 (`recorrido.spec.ts` usa `process.env` y sin estos tipos el typecheck fallaba).
  - Accesibilidad (2026-12-09): `tests/e2e/accesibilidad.spec.ts` → `auditar`, con `@axe-core/playwright` 4.14.1. Recorre `/`, `/catalogo`, `/heroes/1`, `/heroes/99999`, `/formacion/1`, `/acerca`, `/ingresar`, `/equipos` y `/coordinacion` sin sesión. En cada una espera a que carguen los datos, comprueba el título exacto («… · NEXO») y falla con cualquier violación de axe con las etiquetas `wcag2a`, `wcag2aa`, `wcag21aa` y `wcag22aa`. También audita el briefing abierto en su diálogo y `/ingresar` con los errores de validación, y comprueba que «Saltar al contenido» es lo primero con Tab, se ve y lleva el foco al `<main>`.
- **Cómo se comprueba:**
  - Hecho · reglas de equipos: `tests/equipo.test.ts`. `probarReducer` devuelve `true` con el `equipoReducer` del paso 10 y `false` con cada una de las seis versiones defectuosas; además, el adaptador lanza con una acción desconocida, para no esconder errores.
  - Hecho · reglas de equipos, pruebas unitarias: `tests/equipoReducer.test.ts` (agregada en el commit 5193300).
  - Hecho · componentes con carga y error: `tests/EstadoCatalogo.test.tsx` (agregada en el commit 9fec15e): `status`, `alert` con «Reintentar», «Sin héroes» y `onSeleccionar(37)`. `tests/useCatalogo.test.tsx` (agregada en el commit 559aed3): con `fetch` simulado, error → «Reintentar» → «Cargando héroes…» → lista. `tests/Dialogo.test.tsx` (agregada en el commit 9fec15e): abre, Esc cierra y devuelve el foco.
  - `npm test` → `Test Files 16 passed (16)`, `Tests 87 passed (87)`; `typecheck`, `lint`, `format:check` y `build` sin errores. `npx playwright test --list` encuentra `recorrido.spec.ts › flujo completo…` (1 prueba), sin ejecutarla.
  - Hecho (paso 19) · caso negativo de autorización en la interfaz: un operador ve «Acceso solo para coordinación» en `/coordinacion`, sin sesión `/equipos` enlaza a `/ingresar`, y un 401 limpia la sesión y muestra el login. Están en `tests/sesion.test.tsx` (agregada en el commit del paso 19, ver tema Autenticación y autorización). La prueba con la API real la hace la estudiante, con la captura `docs/capturas/paso19.png`.
  - Hecho (paso 20) · 403 de coordinación: `tests/FormularioMision.test.tsx` (agregada en el commit 6d78259): con una cuenta operadora, «Intentar publicar igualmente» envía `POST /misiones`, la API simulada responde 403 y se muestra «Acceso denegado». La prueba con la API real la hace la estudiante.
  - E2E de inicio de sesión, creación y persistencia con Playwright: `tests/e2e/recorrido.spec.ts` contra la app Next y la API v2 (ingresar → reclutar en `/formacion/1` → guardar → recargar y encontrar el equipo en `/equipos` → editar → eliminar → salir). Estaba anotado para el paso 26, pero la prueba fallaba porque `page.goto` recarga la página y la sesión vivía solo en memoria. Se corrigió en el paso 29 sin tocar la prueba ([ADR-002](decisiones/ADR-002-sesion.md)). La ejecuta la estudiante con su cuenta de prueba y las credenciales solo en variables de entorno de la terminal; el comando está en el README.
  - Hecho (2026-12-09) · E2E contra producción: `npm run test:e2e` con `NEXO_URL=https://nexo-s3.vercel.app` y la cuenta de prueba de la estudiante pasó el flujo completo (los 7 pasos: ingresar, reclutar, guardar, recargar y recuperar, editar, eliminar, salir). Antes falló en el paso 3: el botón «Reclutar» cambiaba de nombre y el equipo quedaba sin el rol Control ([INC-13](incidencias.md)). Se corrigió en la app sin tocar la prueba, con su prueba de regresión `tests/TarjetaHeroe.test.tsx` (agregada en el commit 2599b8a).
  - Hecho (2026-12-09) · accesibilidad con axe: `npx playwright test accesibilidad` contra `npm run dev:web` → `12 passed`. Contra https://nexo-s3.vercel.app, después de que Vercel publicara el merge `752c8ee` (PR #40): `NEXO_URL=https://nexo-s3.vercel.app npx playwright test accesibilidad` → `12 passed`. Pasaron las 9 rutas con su título exacto y sin violaciones, el briefing abierto en su diálogo, `/ingresar` con errores de validación y «Saltar al contenido». Ver la 4.6.
  - Hecho (2026-12-09) · E2E contra producción después del rediseño visual (merge `57bccc4`, PR #43): `npx playwright test recorrido` con `NEXO_URL=https://nexo-s3.vercel.app` y la cuenta de prueba de la estudiante pasó el flujo completo, sin cambios en la prueba. El botón se llama ahora «Reclutar agente» y `/reclutar/i` lo sigue encontrando. Dos intentos anteriores fallaron por la red, no por la app. En el primero, «Salir» tardó más de 5 s en aparecer tras el login. En el segundo, la traza muestra los 7 pasos completos, pero la prueba superó su límite de 60 s: abrir `/ingresar` tardó 36 s, la recarga de `/formacion/1` 11 s, y Vercel optimizaba por primera vez el atlas de cuerpos completos. La ejecución siguiente pasó. Axe contra producción con el rediseño: `12 passed` (ver la 4.6).
  - Captura `docs/capturas/paso14.png`: la terminal con `npm test` pasando.
- **Explicación:**
Una prueba unitaria comprueba una función pura sin interfaz; un contrato es una batería que cualquier implementación debe cumplir.
Probar el contrato contra versiones con errores demuestra que de verdad los detecta, y no que pasa con cualquier cosa.
Testing Library busca por rol y por texto, como un lector de pantalla, y no por clases CSS. Así la prueba no se rompe al cambiar estilos.
`jest-dom` agrega comprobaciones del DOM (`toBeInTheDocument`, `toHaveFocus`) con mensajes de error más claros que comparar `textContent`.
El E2E con Playwright abre un navegador real y recorre la app entera contra la API; por eso necesita la app Next y una sesión.
- **Decisión propia:** El reducer real exige la unión `Accion` y el contrato pasa `tipo: string`, así que no se puede pasar directo. En vez de forzar el tipo con `as`, que el proyecto prohíbe, escribí un adaptador que valida la acción y lanza con una desconocida. Cada versión defectuosa tiene un solo error y en lo demás delega en el reducer real, para que un `false` señale exactamente ese defecto. Para el error de `process` en el E2E instalé `@types/node`, que es lo estándar y lo trae igual Next en el paso 15, en lugar de declarar a mano un tipo que podría no coincidir. Los archivos de la plataforma y del curso (`equipo.contrato.ts`, `recorrido.spec.ts`) quedan fuera de Prettier para conservarlos exactos. No ejecuté el E2E: necesita rutas y sesión que todavía no existen. Los pasos 20 y 26 los deduje de los marcadores de `plantillas/web`: acceso en 19–20; edición y eliminación de equipos en 18, 21 y 26.
- **Commit:** 8eec9fd. Prueba de accesibilidad con axe: d498686

## 4.4 · Meta-frameworks

- **Requisito:** Crear la app con un meta-framework (Next.js, App Router) que use la API v2: rutas por archivos con un segmento dinámico que funcione al abrirlo o recargarlo, datos cargados en el servidor y validados con Zod, archivos especiales `loading`, `error` y `not-found`, y reutilizar `packages/dominio` sin romper el laboratorio Vite.
- **Dónde:**
  - `apps/web`: creada con `create-next-app` 16.5.1 (`--ts --eslint --app --use-npm --no-src-dir --no-tailwind --import-alias "@/*"`, más `--skip-install`) y el esqueleto `plantillas/web` copiado encima. `apps/web/.env.local` sale de `.env.example` (`NEXT_PUBLIC_NEXO_API` = API v2).
  - `apps/web/components/EnlaceHeroe.tsx` → `rutaHeroe(id)` y `EnlaceHeroe` (código que pasó las pruebas de la plataforma; excluido de Prettier para conservarlo exacto).
  - `apps/web/app/catalogo/page.tsx` → `Catalogo` (componente de servidor: `await connection()` y `cargarHeroes(API_NEXO)` de `@dominio/catalogo`; cada héroe con `EnlaceHeroe`). `apps/web/app/catalogo/loading.tsx` → «Cargando héroes…».
  - `apps/web/app/heroes/[id]/page.tsx` → `ExpedienteHeroe`: `idHeroeDesdeTexto(id)` y `cargarHeroe(API_NEXO, id)`; un id inválido o un 404 llaman a `notFound()`. `apps/web/app/heroes/[id]/not-found.tsx` → «Héroe no encontrado».
  - `apps/web/app/error.tsx` → `ErrorApp` (`"use client"`, `role="alert"` y botón «Reintentar» que llama a `retry()`). `apps/web/app/not-found.tsx` → 404 de rutas inexistentes.
  - `packages/dominio/catalogo.ts` → `idHeroeDesdeTexto` y `cargarHeroe` (404 → `null`, otros errores lanzan, valida con `esquemaHeroe`). Los esquemas no cambian: v2 devuelve los héroes con la misma forma que v1. Alias `@dominio/*` en `apps/web/tsconfig.json`.
  - Raíz: `package.json` → `"workspaces": ["apps/web"]`, `dev:web`, `build:web` y `typecheck` (`tsc --noEmit && npm run typecheck -w web`, que ejecuta `next typegen && tsc --noEmit`). `apps/web/eslint.config.mjs` → `settings.next.rootDir` para que `npm run lint` desde la raíz aplique las reglas de Next a `apps/web`. `vitest.config.ts` excluye `**/.next/**`.
  - `docs/decisiones/ADR-001-next.md` → comparación Next.js / Vite, la decisión y el workspace de npm.
  - En la interfaz: «Catálogo» en la cabecera lleva a `/catalogo`, con «18 héroes disponibles» y un enlace por héroe. Cada enlace abre `/heroes/{id}` con nombre, rol, coste y estadísticas. `/heroes/abc` o `/heroes/99999` muestran «Héroe no encontrado» con «← Volver al catálogo». Las demás rutas conservan sus marcadores «Pendiente».
- **Cómo se comprueba:**
  - `tests/heroe.test.ts`: `idHeroeDesdeTexto` acepta `1` y `99999` y rechaza `abc`, `0`, `-3`, `2.5`, `07`, `""`, `1e3`. `cargarHeroe`, con `fetch` simulado, devuelve el héroe validado, `null` con 404, lanza con 500 y lanza `ErrorValidacion` si el coste llega como texto. `rutaHeroe` construye `/heroes/1` y `/heroes/37` y rechaza `0`, `-1`, `2.5` y `NaN`.
  - `npm run typecheck`, `npm run lint` y `npm run format:check` sin errores; `npm test` → `Test Files 17 passed (17)`, `Tests 95 passed (95)`; `npm run build` (laboratorio Vite) y `npm run build:web` correctos. En `build:web`, `/catalogo`, `/heroes/[id]` y `/formacion/[id]` salen como dinámicas (ƒ) y el resto como estáticas (○).
  - Con `next start` y peticiones directas (equivalen a abrir o recargar la URL): `/catalogo` → 200 con 18 enlaces distintos a `/heroes/{id}`; `/heroes/1` → 200 «Voltaria»; `/heroes/13` → 200 «Cóndor»; `/heroes/99999`, `/heroes/abc`, `/heroes/0`, `/heroes/-3`, `/heroes/2.5` y `/heroes/07` → 404 «Héroe no encontrado»; `/no-existe` → 404 «Página no encontrada»; `/`, `/formacion/1`, `/equipos`, `/ingresar` y `/coordinacion` → 200 con sus marcadores «Pendiente».
  - Pruebas de la plataforma de `EnlaceHeroe` pasadas: ruta con distintos IDs, rechazo de cero, negativos y decimales, y enlace con nombre y destino.
  - Captura `docs/capturas/paso15.png`: `/heroes/abc` con «Héroe no encontrado» y la pestaña Network de DevTools mostrando el estado 404 del documento.
- **Explicación:**
Un meta-framework añade a React lo que una SPA tiene que montar a mano: rutas por carpetas, renderizado en el servidor y convenciones para carga, error y 404.
En Next.js cada carpeta de `app/` es una ruta y `[id]` es un segmento dinámico; recargar `/heroes/7` funciona porque el servidor sabe renderizar esa ruta.
Los componentes de servidor pueden ser `async`: piden los datos antes de enviar el HTML, sin `useEffect`.
`notFound()` corta el render y responde 404 con `not-found.tsx`; `error.tsx` es un límite de error en el cliente que ofrece reintentar.
Un workspace de npm deja varias apps en un mismo repositorio con un solo `package-lock.json`.
- **Decisión propia:** Creé la app con `--skip-install` y la declaré como workspace de npm: así nunca existió `apps/web/package-lock.json`, el repositorio sigue con un solo lockfile y todo se instala desde la raíz (detalle en `docs/decisiones/ADR-001-next.md`). Al probar con `next start` vi que `/heroes/99999` mostraba «no encontrado», pero con HTTP 200. Un `loading.tsx` en `app/` envuelve todas las rutas en `<Suspense>`, y cuando `notFound()` llega el streaming ya empezó. Moví `loading.tsx` a `app/catalogo/`, que es donde está la carga lenta, y comprobé que ahora responde 404. `/catalogo` usa `connection()` porque el primer `next build` falló al prerenderizarlo sin red. La validación del id (`idHeroeDesdeTexto`) y `cargarHeroe` van en `packages/dominio`, para que la regla sea la misma en Vite y en Next y se pueda probar sin servidor.
- **Commit:** 764f418 (el formateo con Prettier está en 589a953)

## 4.3 · Arquitecturas de rendering

- **Requisito:** Mostrar las cuatro estrategias de rendering con un ejemplo cada una (SSG, SSR, RSC y CSR), cargar el catálogo en el servidor con `cargarCatalogoServidor` (URL recibida, `no-store`, sin datos fijos, propaga errores HTTP y de red), validar con Zod antes de usarlo y explicar qué llega en el HTML inicial y qué se hidrata.
- **Dónde:**
  - `apps/web/lib/catalogoServidor.ts` → `cargarCatalogoServidor(api)` (código que pasó las pruebas de la plataforma; excluido de Prettier para conservarlo exacto).
  - `packages/dominio/esquemas.ts` → `esquemaCatalogo`; `packages/dominio/catalogo.ts` → `interpretarCatalogo(datos: unknown)`: devuelve `{ heroes, misiones }` validados o lanza `ErrorValidacion` con la ruta del campo.
  - SSG: `apps/web/app/acerca/page.tsx` → `Acerca` (qué es NEXO y las reglas del equipo, sin fetch).
  - SSR + RSC: `apps/web/app/catalogo/page.tsx` → `Catalogo` (servidor: `cargarCatalogoServidor(API_NEXO)` + `interpretarCatalogo`) y `apps/web/components/FiltrosCatalogo.tsx` → `FiltrosCatalogo` (`"use client"`: `useSearchParams` + `leerFiltros`, `filtrarHeroes`, `escribirFiltros` que usa `serializarFiltros`, `router.replace`; cada héroe con `EnlaceHeroe`).
  - CSR: `apps/web/components/Planificador.tsx` → `Planificador` (`"use client"`: `useEffect` pide `/catalogo`, `useReducer(equipoReducer)`, `resumirEquipo` para coste y potencia), usado en `apps/web/app/formacion/[id]/page.tsx`.
  - Campaña: `apps/web/app/(campana)/page.tsx` → `Campana` (misiones con `cargarCatalogoServidor`, una tarjeta por misión con nombre, presupuesto, objetivo y roles, enlazada a `/formacion/[id]`), `apps/web/app/(campana)/loading.tsx` y `campana.module.css`. El error lo sigue mostrando `apps/web/app/error.tsx` con «Reintentar».
  - `vitest.config.ts` → `resolve.dedupe: ["react", "react-dom"]`. `docs/rendering.md` → qué llega en el HTML y qué se hidrata en `/acerca`, `/catalogo` y el planificador.
  - En la interfaz: «Acerca» en la cabecera abre `/acerca`. En `/catalogo`, «Buscar por nombre» y «Rol» filtran la lista y cambian la URL (`/catalogo?nombre=vol&rol=Vanguardia`); al abrir ese enlace la lista ya sale filtrada. En `/` aparecen las tarjetas de misión y el botón «Empezar con «Apagón en el puerto»». En `/formacion/1`, el «Planificador» con «Planificar con …», coste y potencia.
- **Cómo se comprueba:**
  - `tests/catalogoServidor.test.ts` (fetch simulado): pide `{api}/catalogo` con `{ cache: "no-store" }` con y sin barra final (también `///`); usa la URL recibida y devuelve lo que responde la API; un 503 o un 404 rechazan con `message: "HTTP 503"` y `status: 503`; el error de red se propaga tal cual. `interpretarCatalogo`: descarta campos extra, lanza `ErrorValidacion` con `catalogo.heroes[0].coste` y rechaza respuestas sin misiones o que no son objetos.
  - `tests/FiltrosCatalogo.test.tsx` (`next/navigation` simulado): sin filtros muestra todos con enlace a `/heroes/{id}`; lee `?nombre=vol&rol=Control` de la URL inicial; al escribir filtra y llama a `router.replace("/catalogo?nombre=VOL")`; conserva `?lento=1` y quita los filtros vacíos; avisa «Ningún héroe coincide».
  - `npm run typecheck`, `npm run lint` y `npm run format:check` sin errores; `npm test` → `Test Files 19 passed (19)`, `Tests 108 passed (108)`; `npm run build` correcto; `npx playwright test --list` → 1 prueba (sin ejecutar, pendiente del paso 26).
  - `npm run build:web`: `○ /acerca`, `/_not-found`, `/coordinacion`, `/equipos`, `/ingresar` (estáticas); `ƒ /`, `/catalogo`, `/formacion/[id]`, `/heroes/[id]` (dinámicas).
  - Con `next start`: `/`, `/catalogo`, `/acerca`, `/formacion/1` y `/heroes/1` → 200; `/heroes/abc`, `/heroes/99999`, `/heroes/0` y `/no-existe` → 404. El HTML de `/catalogo` trae los 18 enlaces a `/heroes/{id}`; el de `/formacion/1` solo «Cargando planificador…», sin nombres de héroes.
  - Captura `docs/capturas/paso16.png`: código fuente (Ctrl+U) de `/catalogo` con los nombres de los héroes ya en el HTML.
- **Explicación:**
SSG genera el HTML una vez en el build: sirve para `/acerca`, que no cambia ni depende de la API.
SSR lo genera en cada petición: `/catalogo` pide `/catalogo` con `no-store` y siempre sale con datos frescos.
Con RSC la página de servidor carga y valida, y solo pasa al componente cliente datos simples; el filtro corre en el navegador sin volver a pedir nada.
CSR deja el trabajo al navegador: el HTML del planificador llega vacío y los héroes aparecen después de hidratar.
Guardar los filtros en la URL permite compartir un enlace y que el servidor ya lo entregue filtrado.
Validar con Zod en el servidor evita que datos malos lleguen a la pantalla: si fallan, se ve `error.tsx`.
- **Decisión propia:** La campaña necesitaba un `loading.tsx` y en el paso 15 uno en `app/` convertía el 404 de `/heroes/abc` en 200. Moví la página a un grupo de rutas `app/(campana)/` con su propio `loading.tsx`: la URL sigue siendo `/` y comprobé con `next start` que `/heroes/abc` responde 404. Quité `connection()` del catálogo porque ahora el `no-store` del archivo aprobado ya lo hace dinámico; `build:web` lo confirma con ƒ. Escribí `interpretarCatalogo` en vez de reutilizar `validarMisiones`, que devuelve `[]` si algo falla: una lista vacía parecería correcta y prefiero que se vea el error. En el esqueleto, `/formacion/[id]` usaba `FiltrosCatalogo` sin héroes; como ahora los recibe por props y la lista de reclutar es de los pasos 17 y 25, ahí puse el `Planificador` mínimo con un equipo local y dejé el `EquipoContext` para su paso. La prueba del filtro fallaba con «reading 'useState'» porque había dos React (19 en `apps/web`, 18 en la raíz); lo resolví con `dedupe` en `vitest.config.ts` en vez de instalar otra versión. Los botones del planificador dicen «Planificar con …» y no «Reclutar», para no chocar con el texto que buscará el E2E.
- **Commit:** 213fedb

## 5.1 · Servicios web

- **Requisito:** Consumir los servicios web de la API docente v2: GET paginado que conserve `count`, `next`, `previous` y `results`; GET de detalle con el ID recibido; POST con token y datos; propagar errores HTTP (con el `error.mensaje` de la API) y de red; validar las respuestas con Zod y conectarlos a la interfaz con carga, error, reintento y resultado.
- **Dónde:**
  - `apps/web/lib/servicios.ts` → `obtenerHeroes`, `obtenerHeroe`, `crearEquipo` (código que pasó las pruebas de la plataforma; excluido de Prettier para conservarlo exacto). Queda como referencia; la app usa los dos módulos siguientes.
  - `apps/web/lib/http.ts` → `BASE` (de `NEXT_PUBLIC_NEXO_API`), `extraerMensaje`, `pedir` (misma lógica que el código aprobado), `esErrorHttp` y `describirError`.
  - `apps/web/lib/catalogo.ts` → `obtenerHeroes(pagina)` (valida con `esquemaPaginaHeroes`), `obtenerHeroe(id)` (valida con `esquemaHeroe`) y `obtenerTodosLosHeroes()` (sigue `next` hasta `null`). `apps/web/lib/equipos.ts` → `crearEquipo(token, datos)` (valida la respuesta 201 con `esquemaEquipo`).
  - `packages/dominio`: `esquemaEquipo` y `PaginaHeroes` (`esquemas.ts`), tipo `Equipo` (`tipos.ts`), `validarConEsquema` y `paginaDesdeNext` (`catalogo.ts`).
  - Interfaz: `components/TarjetaHeroe.tsx` (con `Retrato.tsx` y `Estadisticas.tsx`) en `/catalogo` y en el planificador; `app/heroes/[id]/page.tsx` → `obtenerHeroe` y 404 → `notFound()`; `components/Planificador.tsx` → `cacheHeroes` (desde el paso 25; llama a `obtenerTodosLosHeroes` de `lib/catalogo.ts`) desde el navegador, con «Cargando planificador…», error con «Reintentar» y botones «Reclutar»; `components/GuardarEquipo.tsx` → formulario «Guardar equipo» en `PanelEquipo`; `context/equipo.tsx` → `useReducer(equipoReducer)`.
  - `docs/servicios.md` → diagrama navegador → Next → API, métodos, estados HTTP, CORS y límite de confianza.
  - En la interfaz: `/catalogo` muestra 18 tarjetas con retrato y estadísticas. `/heroes/1` muestra el expediente de Voltaria y `/heroes/abc` muestra «Héroe no encontrado». En `/formacion/1`, «Reclutar» añade héroes al equipo («Misión 1 · 2 de 4 héroes»). Con «Nombre del equipo» + «Guardar equipo» aparece «No se pudo guardar. La API respondió 401: Inicia sesión» y el enlace «Ingresa para guardar tu equipo».
- **Cómo se comprueba:**
  - `tests/servicios.test.ts` (fetch simulado): `obtenerHeroes(1)` pide `/heroes?pagina=1` y conserva `count`, `next`, `previous` y `results`; una página con coste en texto lanza `ErrorValidacion`; `obtenerTodosLosHeroes` pide las páginas 1 y 2 en orden y se detiene si `next` se repite; `obtenerHeroe(2)` pide `/heroes/2`; un 404 lanza `status: 404` y «Recurso inexistente»; `crearEquipo` envía `POST` con `Content-Type`, `Authorization: Bearer token-123` y el body en JSON; 401 «Inicia sesión» y 400 conservan el mensaje de la API; sin JSON queda «HTTP 500»; el error de red se propaga tal cual. También prueba `extraerMensaje`, `paginaDesdeNext` y el `servicios.ts` aprobado.
  - `tests/GuardarEquipo.test.tsx`: sin sesión muestra «Guardando…», después el 401 con su mensaje y el enlace a `/ingresar`, sin «Reintentar»; con la red caída ofrece «Reintentar» y al reintentar muestra «Equipo guardado: «Alfa» (n.º 9)».
  - `npm run typecheck`, `npm run lint` y `npm run format:check` sin errores; `npm test` → `Test Files 21 passed (21)`, `Tests 123 passed (123)`; `npm run build` correcto; `npx playwright test --list` → 1 prueba (sin ejecutar). `npm run build:web` correcto: ○ `/acerca`, `/coordinacion`, `/equipos`, `/ingresar`; ƒ `/`, `/catalogo`, `/formacion/[id]`, `/heroes/[id]`.
  - Con `next start`: `/heroes/1` y `/heroes/13` → 200; `/heroes/abc`, `/heroes/99999`, `/heroes/0`, `/heroes/07` y `/no-existe` → 404; el HTML de `/catalogo` trae 18 «Ficha de …». Con `curl` a la API: `OPTIONS /equipos` → 204 con `Access-Control-Allow-Origin: *` y `Authorization, Content-Type`; `POST /equipos` sin token → 401 `{"error":{"codigo":"HTTP_401","mensaje":"Inicia sesión"}}`.
  - Captura `docs/capturas/paso17.png`: pestaña Network en `/formacion/1` con `GET /heroes?pagina=1` en 200 y `POST /equipos` en 401 al guardar sin sesión.
- **Explicación:**
Un servicio web es una URL que responde datos; el método HTTP dice qué se quiere: GET leer, POST crear.
El código de estado resume el resultado: 200/201 bien, 400 datos malos, 401 falta sesión, 404 no existe; un fallo de red ni siquiera trae estado.
Por eso `pedir` lanza errores distintos para HTTP (con `status` y el mensaje de la API) y para red, y la interfaz decide: 404 → página no encontrada, 401 → ir a ingresar, red → reintentar.
La paginación devuelve los datos por partes y `next` dice dónde sigue; se pide hasta que `next` es `null`.
El token va en `Authorization` y lo valida la API, no el frontend; CORS es lo que permite al navegador llamar a otro dominio.
- **Decisión propia:** Separé el código aprobado en `lib/catalogo.ts` y `lib/equipos.ts` con `pedir` común en `lib/http.ts`. La base sale de `NEXT_PUBLIC_NEXO_API` y cada respuesta pasa por Zod; `servicios.ts` queda sin usar, como referencia. En `/catalogo` mantuve `cargarCatalogoServidor`: trae los 18 héroes en una petición, y seguir `next` serían tres peticiones en fila antes de que el SSR pueda responder. La paginación la usa el planificador, que carga en el navegador. Para que el formulario y el panel vieran los mismos integrantes conecté `EquipoContext` a `equipoReducer`, como pedía su comentario del paso 10. Antes de poner «Reclutar», «Nombre del equipo», «Guardar equipo» y «Equipo guardado» revisé `tests/e2e/recorrido.spec.ts`: son los textos que busca, y por ahora cada uno aparece una sola vez en la página. «Reintentar» solo sale con red caída o 5xx: con 400 o 401 repetir la misma petición daría el mismo error. Valido la respuesta 201 con `esquemaEquipo` según el contrato OpenAPI; el paso 21 trae `interpretarEquipo` y puede reemplazarlo. Al probar con `next start` vi que el servidor del paso 16 seguía vivo en el puerto y respondía con el build viejo; lo cerré y repetí las comprobaciones.
- **Commit:** 3362dc6

## 5.2 · REST API

- **Requisito:** Usar los doce métodos REST de equipos y asignaciones de la API v2 (GET lista y detalle, POST, PUT, PATCH y DELETE de cada recurso) con el token en `Authorization`, respuestas validadas con Zod, 204 sin cuerpo y errores 400/401/403/404/409 con su mensaje. Conectarlos a la interfaz con carga, error y reintento, y volver a consultar después de cada escritura.
- **Dónde:**
  - `apps/web/lib/operaciones.ts` → los doce métodos (código que pasó las pruebas de la plataforma; excluido de Prettier para conservarlo exacto). Queda como referencia; la app usa los dos módulos siguientes.
  - `apps/web/lib/http.ts` → `pedirConToken(ruta, token, metodo, cuerpo)` (misma lógica que el `pedir` aprobado: `Authorization` siempre, `Content-Type` y `body` solo con cuerpo), `pedir` (204 → `undefined` sin llamar a `json()`) y `tipoDeFallo(error)`.
  - `apps/web/lib/equipos.ts` → `listarEquipos`, `obtenerEquipo`, `crearEquipo`, `reemplazarEquipo` (PUT), `actualizarEquipo` (PATCH) y `eliminarEquipo`. `apps/web/lib/asignaciones.ts` → `listarAsignaciones`, `obtenerAsignacion`, `crearAsignacion`, `reemplazarAsignacion`, `actualizarAsignacion` y `eliminarAsignacion`. Tipos de entrada `EntradaEquipo`, `CambiosEquipo`, `EntradaAsignacion` y `CambiosAsignacion`.
  - `packages/dominio`: `esquemaListaEquipos`, `esquemaAsignacion` y `esquemaListaAsignaciones` (`esquemas.ts`), tipo `Asignacion` (`tipos.ts`), según el contrato `/api/nexo/v2/openapi`.
  - Interfaz: `components/MisEquipos.tsx` (en `app/equipos/page.tsx`): `MisEquipos`, `FilaEquipo` y `FilaAsignacion`. `components/AsignarEquipo.tsx` va en `PanelEquipo` de `/formacion/[id]`. `components/ConfirmarDialogo.tsx` es la confirmación con `<dialog>` y `components/AvisoApi.tsx` el mensaje para cada estado HTTP. `context/sesion.tsx` → `useToken()`, el punto único de lectura del token.
  - En la interfaz: «Mis equipos» lista cada equipo como `listitem` con «Ver detalle», «Editar» (formulario con «Nombre del equipo» + «Guardar cambios» por PATCH, e «Integrantes» + «Reemplazar integrantes» por PUT) y «Eliminar» (diálogo «¿Eliminar el equipo «…»?» con «Sí, eliminar» / «Cancelar»). Debajo, la tabla de asignaciones con «Ver detalle», «Modificar» («Cambiar solo la misión» por PATCH, «Reemplazar asignación» por PUT) y «Quitar asignación». En `/formacion/1`, «Asignar a la misión» con «Equipo para la misión». Sin sesión, las dos pantallas muestran «la API respondió 401 («Inicia sesión»)» con «Ir a ingresar».
- **Cómo se comprueba:**
  - `tests/operaciones.test.ts` (fetch simulado; los mismos casos contra la app y contra `operaciones.ts` aprobado). Para cada uno de los doce métodos comprueba:
    - método HTTP y ruta;
    - `Authorization: Bearer token-abc`;
    - `Content-Type` y `body` solo en POST, PUT y PATCH;
    - en DELETE, 204 devuelve `undefined` sin llamar a `json()`;
    - 400, 401, 403, 404 y 409 rechazan con `status` y el mensaje de la API;
    - el error de red se propaga tal cual.

    Además: Zod rechaza una lista con coste en texto y una asignación sin `misionId`, y `tipoDeFallo` clasifica cada estado.
  - `tests/MisEquipos.test.tsx`:
    - sin sesión, 401 con el enlace a `/ingresar`;
    - «Editar» → «Guardar cambios» manda `PATCH /equipos/7` y vuelve a pedir `GET /equipos` y `GET /asignaciones`;
    - «Eliminar» abre el `<dialog>`; con 204 se cierra y se vuelve a consultar;
    - un 409 se muestra en el diálogo y el equipo sigue en la lista.
  - `npm run typecheck`, `npm run lint` y `npm run format:check` sin errores; `npm test` → `Test Files 23 passed (23)`, `Tests 306 passed (306)`; `npm run build` correcto; `npx playwright test --list` → 1 prueba (sin ejecutar). `npm run build:web` correcto: `/equipos` pasa a ƒ (carga las misiones en cada petición); ○ `/acerca`, `/coordinacion`, `/ingresar`.
  - Con `next start`: `/equipos`, `/formacion/1`, `/catalogo` y `/` → 200; `/heroes/abc`, `/heroes/99999` y `/no-existe` → 404.
  - Prueba con la API real y sesión (paso 19, ya hay inicio de sesión): crear, leer, editar (PATCH y PUT) y borrar un equipo y una asignación, y el 404 al pedir el ID de un equipo de otra cuenta. La hace la estudiante con sus cuentas, con la captura `docs/capturas/paso19.png`. El aviso «no disponible» ante un 404 ajeno se prueba en `tests/sesion.test.tsx` (agregada en el commit del paso 19, ver tema Autenticación y autorización).
  - Captura `docs/capturas/paso18.png`: la terminal con las pruebas de equipos y asignaciones pasando.
- **Explicación:**
REST organiza la API en recursos con URL (`/equipos`, `/equipos/7`) y usa el método HTTP para decir qué se hace con ellos.
GET lee, POST crea (201), PUT reemplaza el recurso completo, PATCH cambia solo lo enviado y DELETE borra (204, sin cuerpo).
Por eso PUT de un equipo manda nombre e integrantes, y PATCH del nombre manda solo `{ nombre }`.
Cada código pide una reacción distinta: 400 corregir los datos, 401 iniciar sesión, 403 no hay permiso, 404 ya no existe o es de otra cuenta, 409 conflicto (un equipo con asignaciones no se puede borrar).
Después de escribir se vuelve a consultar la API: así la pantalla muestra lo que de verdad quedó guardado.
- **Decisión propia:** Los equipos son `listitem` con «Editar», «Eliminar» y «Guardar cambios» porque `tests/e2e/recorrido.spec.ts` los busca así. Las asignaciones van en una tabla, no en una lista: si mostraran el nombre del equipo dentro de otro `listitem`, la prueba encontraría dos filas con ese nombre. Por lo mismo, sus botones se llaman «Modificar» y «Quitar asignación». Para borrar uso «Sí, eliminar», uno de los textos que acepta la prueba en el diálogo. Añadí `pedirConToken` al `pedir` común en vez de copiar otro `pedir`, y el caso 204 quedó en un solo sitio. Junté en `tipoDeFallo` la regla de qué hacer con cada estado, para que todas las pantallas reaccionen igual. Solo las fallas de red o 5xx ofrecen «Reintentar»; repetir un 400 o un 409 daría lo mismo. Con un 400 el formulario conserva lo escrito. El token se lee con `useToken()`, sin implementar el inicio de sesión: hoy devuelve "" y la API responde 401. En el paso 19 solo cambia de dónde sale. ESLint marcó un `setState` directo dentro de `useEffect`; lo pasé al manejador que pide recargar. Vitest volvió a fallar de forma intermitente («failed to find the runner») la primera vez que corre un archivo nuevo. Al repetir pasa, y la suite completa pasó tres veces seguidas.
- **Commit:** 6d9d66c

## 5.8 · Autenticación y autorización

- **Requisito:** Registrar e iniciar sesión contra la API v2 (registro y login envían las credenciales; `/auth/me` y `/auth/logout` envían `Authorization: Bearer`; logout responde 204 sin JSON), guardar la sesión solo en memoria con Context, mostrar el usuario y su rol, cerrar sesión sin confirmarla si falla la red, limpiar la sesión ante cualquier 401 y restringir la vista de coordinación al rol coordinador.
- **Dónde:**
  - `apps/web/lib/autenticacion.ts` → `registrarUsuario`, `iniciarSesion`, `obtenerUsuarioActual` y `cerrarSesion` (código que pasó las pruebas de la plataforma; excluido de Prettier para conservarlo exacto). Queda como referencia; la app usa `lib/acceso.ts`.
  - `apps/web/lib/acceso.ts` → los mismos cuatro métodos con el `pedir` común de `lib/http.ts` (base de `NEXT_PUBLIC_NEXO_API`, 204 sin `json()`) y respuestas validadas con Zod; tipo `Credenciales`.
  - `packages/dominio`: `esquemaSesion` y `esquemaUsuario` (`esquemas.ts`, según los contratos «Sesion» y «Usuario» de `/api/nexo/v2/openapi`), tipos `Sesion`, `Usuario` y `Rol` (`tipos.ts`).
  - `apps/web/context/sesion.tsx` → `SesionProveedor` (`useState`, sin `localStorage`) con `usuario`, `token`, `iniciar`, `registrar`, `salir`, `cargando`/`operacion`, `aviso` y `atenderRechazo(error)`; un `useEffect` consulta `/auth/me` y su limpieza (`vigente = false`) descarta respuestas tardías. `useSesion` y `useToken`.
  - Cambio posterior (paso 29): la sesión también se conserva en `sessionStorage` (clave `nexo.sesion`), validada con Zod al leerla (`apps/web/lib/acceso.ts` → `leerSesionGuardada`) y borrada al salir o con un 401. Ver [docs/decisiones/ADR-002-sesion.md](decisiones/ADR-002-sesion.md) y el tema Profesionalización frontend.
  - `apps/web/components/Proveedores.tsx` → `onSesionTerminada` lleva a `/ingresar` con el router. `components/FormularioAcceso.tsx` → formulario de `/ingresar` (`app/ingresar/page.tsx`). `components/Cabecera.tsx` → alias · rol, «Salir» y «Reintentar». `components/RequiereSesion.tsx` → guarda de sesión y de rol, usada en `app/equipos/page.tsx` y `app/coordinacion/page.tsx`. `MisEquipos.tsx`, `AsignarEquipo.tsx` y `GuardarEquipo.tsx` llaman a `atenderRechazo` en cada error.
  - En la interfaz: `/ingresar` tiene un formulario con «Alias», «Clave», «Ingresar» y «No tengo cuenta: registrarme» (cambia a «Crear cuenta»). Mientras espera muestra «Ingresando…» o «Creando la cuenta…». Los errores dicen «Alias o clave incorrectos» (401), «Ese alias ya está registrado» (409), «Revisa los datos…» (400) o «No se pudo conectar con la API» con «Reintentar» (red). Con sesión, la cabecera muestra «alias · rol» y «Salir»; sin sesión, el enlace «Ingresar». «Coordinación» solo aparece para el rol coordinador; un operador que abre `/coordinacion` ve «Acceso solo para coordinación». Sin sesión, `/equipos` pide ingresar.
- **Cómo se comprueba:**
  - `tests/autenticacion.test.ts` (fetch simulado; los mismos casos contra `autenticacion.ts` aprobado y contra `acceso.ts`):
    - registro y login: `POST`, ruta, `Content-Type` y las credenciales en el body;
    - `/auth/me`: `GET` con `Authorization: Bearer` y sin body; `/auth/logout`: `POST` con Bearer, y el 204 termina sin leer JSON;
    - 401, 409 y 400 rechazan con `status` y el mensaje de la API; sin JSON queda «HTTP 500»; la red caída rechaza con `TypeError`;
    - Zod rechaza una sesión sin token y un rol que no es operador ni coordinador.
  - `tests/sesion.test.tsx` (API simulada que emite y revoca tokens):
    - Context: el login guarda la sesión en memoria (`localStorage` y `sessionStorage` vacíos; desde el paso 29 la prueba exige `localStorage` vacío y en `sessionStorage` solo la sesión validada) con carga «ingresando»; el registro también; un 401 la limpia con aviso; un 404 no la toca; `/auth/me` con 401 la limpia y con otro rol la actualiza;
    - salir con 204 la vacía; con la red caída no la vacía, propaga el error y el reintento la cierra;
    - una respuesta de `/auth/me` que llega después de salir y volver a entrar con otra cuenta se descarta. Comprobé que esta prueba falla si se quita `vigente = false`;
    - tras `cerrarSesion`, el mismo token recibe 401 en `listarEquipos`;
    - integración: formulario con 401, 409 y red + «Reintentar»; cabecera con alias · rol y «Salir» con red caída; operador → «Acceso solo para coordinación»; un 401 en `/equipos` desmonta la lista y muestra el login; un ID ajeno (404) se muestra como «no disponible» sin cerrar la sesión.
  - `tests/FormularioMision.test.tsx` (agregada en el commit 6d78259, paso 20): un operador que intenta publicar una misión recibe 403 de la API (simulada) y la interfaz muestra «Acceso denegado».
  - `npm run typecheck`, `npm run lint` y `npm run format:check` sin errores; `npm test` → `Test Files 25 passed (25)`, `Tests 344 passed (344)`; `npm run build` correcto; `npx playwright test --list` → 1 prueba (sin ejecutar). `npm run build:web` correcto: ○ `/acerca`, `/coordinacion`, `/ingresar`; ƒ `/`, `/catalogo`, `/equipos`, `/formacion/[id]`, `/heroes/[id]`.
  - Prueba con la API real: la hace la estudiante con su cuenta (registro, login, crear, ver, editar y eliminar un equipo, salir y comprobar el 401 del token revocado). Las credenciales no se guardan en el repositorio.
  - Cuenta coordinadora en producción (https://nexo-s3.vercel.app, 2026-12-09): al ingresar, la cabecera muestra el rol «coordinador» y el enlace «Coordinación»; en `/coordinacion`, «Publicar misión» respondió con la confirmación «Misión publicada» (`POST /misiones` → 201). La misión aparece en `GET /misiones` (página 2) y en `GET /catalogo` como la n.º 7. Que la Campaña no la mostrara al volver se corrigió en `apps/web/components/FormularioMision.tsx` con `router.refresh()` tras el 201 (prueba en `tests/FormularioMision.test.tsx`, en el commit de esa corrección).
  - Captura `docs/capturas/paso19.png`: pestaña Network con `POST /auth/logout` en 204 y a continuación `GET /equipos` en 401 con el mismo token.
- **Explicación:**
Autenticación es saber quién eres: el login cambia alias y clave por un token que va en `Authorization: Bearer` en cada petición privada.
Autorización es qué puedes hacer: la API decide con ese token y responde 401 (no hay sesión válida), 403 (tu rol no alcanza) o 404 (no es tuyo).
En este paso el token vivía solo en memoria (Context) para no dejarlo en `localStorage`, donde cualquier script de la página podría leerlo; desde el paso 29 se conserva en `sessionStorage` de la pestaña (ADR-002).
Cerrar sesión es pedirle a la API que revoque el token: si la red falla, el token sigue vivo, por eso la app no dice que salió.
Ocultar «Coordinación» a un operador es solo comodidad; la protección real es la respuesta de la API.
- **Decisión propia:** Antes de escribir `/ingresar` revisé `recorrido.spec.ts`. Busca el campo con `getByLabel(/alias/i)` y, con dos formularios visibles (login y registro), encontraría dos campos y fallaría. Por eso hice un solo formulario con dos modos. El botón «Salir» no cambia de texto mientras espera (la prueba busca `^salir$`); la carga se anuncia aparte. La navegación al login va en `Proveedores` (prop `onSesionTerminada`) y no dentro del Context, así el Context se prueba sin el router de Next. `atenderRechazo` solo limpia si hay sesión: `AsignarEquipo` consulta al montar `/formacion/1` y, sin esa condición, mandaría al login a quien solo está mirando. Lo hice estable con `useCallback` para usarlo como dependencia de los efectos sin desactivar ESLint. Un logout con 401 también vacía la sesión, porque el token ya no servía; un fallo de red en `/auth/me` no la cierra. La primera versión de la prueba de `/auth/me` tardía pasaba aun sin la limpieza del efecto. La reescribí con un segundo login de otra cuenta y verifiqué que falla al quitar `vigente = false`. Al leer el E2E vi que, tras ingresar, usa `page.goto`, que recarga la página: con la sesión solo en memoria se pierde y el guardado recibiría 401. No toqué la prueba. No se resolvió en el paso 26; se resolvió en el paso 29 conservando la sesión en `sessionStorage`, sin cambiar la prueba ([ADR-002](decisiones/ADR-002-sesion.md)).
- **Commit:** 6f5c00b

## 5.7 · Formularios complejos

- **Requisito:** Formularios con React Hook Form y Zod: campos dinámicos (integrantes de 2 a 4 con `useFieldArray`), validación cruzada con la misión (presupuesto y roles requeridos), errores junto a cada campo con `aria-invalid` y `aria-describedby`, envío solo con datos válidos y el 400 de la API dentro del formulario sin perder lo escrito. Completar los marcadores del paso 20: validación en `/ingresar` y el formulario de nueva misión de `/coordinacion` (403 para un operador).
- **Dónde:**
  - `apps/web/lib/formulario.ts` → `equipoSchema` y `leerFormulario` (código que pasó las pruebas de la plataforma; excluido de Prettier para conservarlo exacto).
  - `apps/web/lib/formularioEquipo.ts` → `esquemaCamposEquipo` y `esquemaGuardarEquipo(heroes, mision)` (los campos `{ id }` de `useFieldArray` se convierten a números y pasan por `equipoSchema.shape.integrantes`; la validación cruzada va en el campo «integrantes» con `superRefine`), `esquemaNombreEquipo` (`equipoSchema.pick`) y `esquemaIntegrantesTexto` para la edición.
  - `packages/dominio/formularios.ts` → `revisarContraMision` (usa `resumirEquipo` y `cubreRoles`), `esquemaCredenciales` y `esquemaMisionEntrada` (contratos «Credenciales» y «MisionEntrada» del openapi), `ROLES`. `packages/dominio/esquemas.ts` → `esquemaLugar` y `esquemaPaginaLugares`. `apps/web/lib/misiones.ts` → `listarLugares` y `publicarMision` (POST `/misiones`, validado con Zod).
  - `apps/web/components/GuardarEquipo.tsx` → `useForm` + `zodResolver`, `useFieldArray`, sincronización con `EquipoContext` (`elegidos`, `sincronizar`) y `setError("root.api")` con el 400. `PanelEquipo.tsx` y `app/formacion/[id]/page.tsx` le pasan los héroes y la misión del catálogo (cargado en el servidor).
  - `apps/web/components/MisEquipos.tsx` → `FilaEquipo`: dos `useForm` con `esquemaNombreEquipo` y `esquemaIntegrantesTexto`. `components/FormularioAcceso.tsx` → `zodResolver(esquemaCredenciales)`. `components/FormularioMision.tsx` → `zodResolver(esquemaMisionEntrada)`, 403 → «Acceso denegado». `components/RequiereSesion.tsx` → prop `intento`. `app/coordinacion/page.tsx` carga los lugares. `app/globals.css` → `.error-campo`.
  - Dependencias en `apps/web/package.json` con versión exacta: `react-hook-form` 7.93.0 y `@hookform/resolvers` 7.0.12 (admite zod ^4; el proyecto usa 4.6.7). Un solo `package-lock.json`.
  - En la interfaz: en `/formacion/1` el panel tiene «Nombre del equipo», «Integrante 1…4» (cada uno con «Quitar integrante n»), «Agregar integrante», la línea «Coste: X de 100 créditos · Potencia · Roles (la misión pide Vanguardia, Control)» y «Guardar equipo». «Reclutar» llena los integrantes y cambiar un integrante cambia el planificador. Los errores salen en rojo debajo de su campo. En `/equipos`, «Editar» valida igual. En `/ingresar`, los errores de alias y clave salen bajo cada campo. En `/coordinacion`, el coordinador ve «Publicar misión» (nombre, lugar, presupuesto, objetivo y roles). El operador ve «Acceso solo para coordinación» y el botón «Intentar publicar igualmente (la API decide)».
- **Cómo se comprueba:**
  - `tests/formulario.test.ts`:
    - `equipoSchema`: trim, nombre de 3 a 60, de 2 a 4 integrantes, repetidos, decimales/cero/negativos y vacío;
    - `leerFormulario` con un `FormData` construido en la prueba (convierte IDs, nombre ausente → "", "abc" no pasa, repetidos);
    - `revisarContraMision`, los esquemas del formulario, de la edición, de credenciales y de misión.
  - `tests/GuardarEquipo.test.tsx` (Testing Library):
    - vacío → error por campo con `aria-invalid` y `aria-describedby`, sin `fetch`;
    - «Reclutar» llena los campos y cambiar uno actualiza el planificador; agregar y quitar entre 2 y 4;
    - repetidos, presupuesto (117 > 100) y roles faltantes no envían; nombre y presupuesto se ven a la vez;
    - válido → `POST /equipos` con el nombre recortado y `[1, 2]`; un 400 sale en el formulario y conserva los datos; 401 y red con «Reintentar».
  - `tests/MisEquipos.test.tsx` (agregada en el commit 6d9d66c; caso nuevo en este paso): la edición rechaza « ab » y «1, 1» junto al campo y no manda `PATCH` ni `PUT`.
  - `tests/FormularioMision.test.tsx` (simulado): errores por campo y sin envío; un coordinador publica con el cuerpo del contrato; un operador ve «Acceso solo para coordinación» y, al intentar, la API responde 403 y se muestra «Acceso denegado»; el 400 sale en el formulario.
  - `npm run typecheck`, `npm run lint` y `npm run format:check` sin errores; `npm test` → `Test Files 27 passed (27)`, `Tests 375 passed (375)`; `npm run build` correcto; `npx playwright test --list` → 1 prueba (sin ejecutar). `npm run build:web` correcto: ○ `/acerca`, `/coordinacion`, `/ingresar`; ƒ `/`, `/catalogo`, `/equipos`, `/formacion/[id]`, `/heroes/[id]`.
  - Con `next start`: `/formacion/1`, `/coordinacion`, `/ingresar` y `/equipos` → 200. El HTML de `/formacion/1` trae «Integrante 1», «Integrante 2» y «la misión pide Vanguardia, Control», y el de `/coordinacion` trae «Puerto Cristal».
  - Prueba con la API real: la hace la estudiante (guardar con datos válidos, el 403 con la cuenta operadora y la publicación con la coordinadora). La publicación con la cuenta coordinadora se hizo en producción el 2026-12-09 y salió la confirmación «Misión publicada» (ver Autenticación y autorización, 5.8).
  - Captura `docs/capturas/paso20.png`: el formulario «Guardar equipo» con errores por campo, incluido el de presupuesto o roles.
- **Explicación:**
Un formulario complejo tiene campos que dependen unos de otros y campos que aparecen o desaparecen.
React Hook Form guarda los valores sin volver a dibujar todo en cada tecla; `useFieldArray` agrega y quita integrantes.
Zod define las reglas una vez: el mismo `equipoSchema` sirve para guardar y para editar, y `zodResolver` las conecta con el formulario.
La validación cruzada compara un campo con otro dato (el coste del equipo con el presupuesto de la misión) y deja el error en el campo que hay que cambiar.
`aria-invalid` y `aria-describedby` hacen que un lector de pantalla lea el error junto al campo.
Validar en el navegador evita peticiones inútiles, pero la API vuelve a validar: su 400 se muestra sin borrar lo escrito.
- **Decisión propia:** `useFieldArray` no trabaja con un arreglo de números, así que cada integrante es `{ id }` y `formularioEquipo.ts` los convierte antes de pasarlos por `equipoSchema.shape.integrantes`. Así el archivo aprobado queda intacto y sus reglas son las que valen. Al sincronizar con el planificador vi que el reducer no admite repetidos: si los campos copiaran siempre el Context, un héroe elegido dos veces desaparecería y nunca se vería «Los integrantes deben ser distintos». Por eso comparo los IDs sin repetidos y solo reemplazo los campos si de verdad cambió el equipo. Primero puse la validación cruzada en el objeto entero, pero Zod la saltaba si el nombre tenía error. La pasé al campo «integrantes» para que se vean los dos errores a la vez. Presupuesto y roles van en un solo mensaje porque React Hook Form muestra un error por campo. Para tener la misión y los héroes, `/formacion/[id]` carga el catálogo en el servidor; el planificador sigue en el navegador (la caché es del paso 25). Comprobé que el recorrido E2E (Voltaria y Órbita en la misión 1) cuesta 43 de 100 y cubre los roles, así que la validación no lo bloquea. En `/coordinacion` chocaban dos instrucciones: el paso 19 oculta la vista al operador y la guía pide que el operador intente publicar y vea el 403. Dejé el aviso y agregué «Intentar publicar igualmente»: la interfaz no decide el permiso, lo decide la API. Un campo numérico vacío llega como `NaN` (`valueAsNumber`) y Zod daba un mensaje técnico; lo cambié por «Escribe el presupuesto (un número)». Los lugares de `/coordinacion` se leen al construir (página estática); si la docente agrega lugares, hay que volver a desplegar. Vitest volvió a fallar de forma intermitente («failed to find the runner») la primera vez que corre archivos nuevos; al repetir pasa.
- **Commit:** 6d78259

## 5.4 · APIs type-safe

- **Requisito:** Cliente HTTP tipado para guardar equipos. Los tipos de entrada (`EntradaEquipo`), respuesta (`Equipo`) y errores (unión discriminada) se comparten desde `packages/dominio`. El guardado devuelve un resultado discriminado y la interfaz muestra cada caso con un `switch` exhaustivo (`never`). El JSON de la respuesta pasa por `interpretarEquipo` (código de la plataforma) antes de mostrarse. Se distinguen fallo de formato, rechazo HTTP y red. Una entrada rechazada (400) y una respuesta con formato inválido (`id` "83" en texto) no rompen la interfaz. Sin `any` ni `as`.
- **Dónde:**
  - `apps/web/lib/respuestaEquipo.ts` → `Equipo`, `esEquipo` e `interpretarEquipo` (código que pasó las pruebas de la plataforma; excluido de Prettier para conservarlo exacto). Su `Equipo` es igual al de `packages/dominio/tipos.ts`, así que no hubo que adaptar nada.
  - `packages/dominio/clienteTipado.ts` → `EntradaEquipo`, `FalloGuardado` (`{ tipo: "formato"; detalle }` | `{ tipo: "http"; status; mensaje }` | `{ tipo: "red" }`), `ResultadoGuardado` (`{ ok: true; equipo }` | `{ ok: false; fallo }`), `mensajeFallo` (switch exhaustivo) y `noDebeOcurrir(valor: never)`.
  - `apps/web/lib/equipos.ts` → `guardarEquipo(token, datos, hacerFetch = fetch)`: POST `/equipos` que no lanza. Red caída → `red`; estado no 2xx → `http` con el mensaje de la API; 2xx que no pasa `interpretarEquipo` → `formato`. `EntradaEquipo` ahora viene de `packages/dominio`. `listarEquipos`, `obtenerEquipo`, `reemplazarEquipo`, `actualizarEquipo` y `crearEquipo` validan con `esquemaEquipo` refinado con `interpretarEquipo`. `apps/web/lib/http.ts` → `crearErrorHttp`.
  - `apps/web/components/GuardarEquipo.tsx` → `guardar` usa `guardarEquipo`; un 400 va al formulario con `setError("root.api")`; un 401 pasa a la sesión con `crearErrorHttp`. `AvisoFallo` hace el `switch (fallo.tipo)` con `default: return noDebeOcurrir(fallo)`.
  - `apps/web/lib/simularApi.ts` → `fetchSimulado` y `leerSimulacion`: respuestas falsas (formato, 400, red) solo para `next dev`.
  - Marcadores: en `PanelEquipo.tsx` y `app/equipos/page.tsx` se quitó el paso 21 de los `<Pendiente>`.
  - En la interfaz: en `/formacion/1`, «Guardar equipo» muestra «Equipo guardado…» solo si la respuesta pasa `interpretarEquipo`. Un formato inválido muestra «No se puede mostrar el equipo guardado. La API respondió, pero con un formato inválido (Respuesta inválida).» con el enlace «Revisa Mis equipos antes de volver a guardar» y sin «Reintentar». Un 400 sale en rojo dentro del formulario («La API rechazó el equipo: …») sin borrar lo escrito. Un 401 trae el enlace a `/ingresar`; la red caída y el 5xx traen «Reintentar». Con `npm run dev:web` aparece además «Simular respuesta de la API (solo desarrollo)».
- **Cómo se comprueba:**
  - `tests/respuestaEquipo.test.ts`: `esEquipo` acepta uno válido y rechaza `null`, `undefined`, texto y arreglo; cada campo ausente; `id` "83", 0 y 8.5; integrantes con texto; `NaN`, `Infinity` y negativos en coste y potencia; roles que no son texto. `interpretarEquipo` conserva el mismo objeto. `expectTypeOf` comprueba que el `Equipo` aprobado y el de `packages/dominio` son el mismo tipo.
  - `tests/clienteTipado.test.ts` (fetch simulado): 201 válido → `ok` con el equipo y el POST con token y JSON; `id` "83", `null`, campo ausente o cuerpo no JSON → `formato`; 400 y 401 → `http` con el mensaje de la API; 502 sin JSON → «HTTP 502»; fetch rechazado → `red`; fetch inyectado. `mensajeFallo` da un texto por caso. `@ts-expect-error` comprueba que `noDebeOcurrir` solo acepta `never`. Las tres simulaciones dan su caso. En `/equipos`, un coste negativo (que Zod aceptaba) ahora se rechaza.
  - `tests/GuardarEquipo.test.tsx` (agregada en el commit 3362dc6; casos nuevos en este paso): `id` "83" → mensaje de formato, enlace a `/equipos`, sin «Equipo guardado», sin «Reintentar» y con los datos conservados; 500 → «Reintentar»; el selector de simulación no existe fuera de desarrollo y, con `NODE_ENV=development`, simula el formato inválido sin llamar a `fetch`. Siguen pasando los casos del paso 20: 400 en el formulario, 401 con enlace y red con «Reintentar».
  - `npm run typecheck`, `npm run lint` y `npm run format:check` sin errores; `npm test` → `Test Files 29 passed (29)`, `Tests 405 passed (405)`; `npm run build` correcto; `npx playwright test --list` → 1 prueba (sin ejecutar). `npm run build:web` correcto: ○ `/acerca`, `/coordinacion`, `/ingresar`; ƒ `/`, `/catalogo`, `/equipos`, `/formacion/[id]`, `/heroes/[id]`. En `.next/static` no aparece «solo desarrollo» (solo en un source map del servidor).
  - Prueba con la API real: la hace la estudiante (guardar un equipo válido y ver «Equipo guardado»).
  - Captura `docs/capturas/paso21.png`: `/formacion/1` con `npm run dev:web`, simulación «Formato inválido (id «83» en texto)» y el aviso de formato inválido después de «Guardar equipo».
- **Explicación:**
TypeScript solo revisa el código que escribimos; no puede revisar lo que llega por la red.
Si la API manda `"83"` en vez de `83`, el tipo `Equipo` mentiría y el error saldría lejos, en otra pantalla.
Por eso el JSON entra como `unknown` y solo se vuelve `Equipo` cuando `interpretarEquipo` lo comprueba.
El cliente devuelve un resultado con `ok` y un `tipo` de fallo en vez de lanzar errores: el tipo obliga a la interfaz a mirar todos los casos.
El `switch` con `never` hace que, si mañana se agrega un caso nuevo, el proyecto no compile hasta atenderlo.
Los tipos viven en `packages/dominio` para que la interfaz y las pruebas hablen de los mismos casos.
- **Decisión propia:** Primero cambié `crearEquipo` para que devolviera el resultado discriminado y se rompieron 11 pruebas de `operaciones.test.ts` y `servicios.test.ts`. Esas pruebas comparan `crearEquipo` con el código aprobado del paso 17, que lanza excepciones. Dejé `crearEquipo` como estaba y puse el cliente tipado en `guardarEquipo`, que es el que usa el formulario. Con formato inválido no hay «Reintentar»: la API respondió 201, así que el equipo pudo quedar guardado y reintentar lo crearía dos veces; por eso el enlace manda a «Mis equipos». Para probar `noDebeOcurrir` iba a usar `as never` y lo cambié por `@ts-expect-error`: no silencia nada, porque el typecheck falla si el error desaparece. La sesión reconoce un 401 por su `status`, y el resultado discriminado ya no trae el error original; `crearErrorHttp` (que ahora usa también `pedir`) lo vuelve a armar. La API real no manda formatos inválidos, así que para verlo en pantalla hice un selector de simulación que Next elimina del build de producción. Lo comprobé buscando su texto en `.next/static`. El marcador de `/equipos` pedía validar cada equipo con `interpretarEquipo`. Comparé las dos reglas: Zod aceptaba coste y potencia negativos y `esEquipo` no. Uní las dos con `.refine` para conservar el mensaje con el campo que da Zod. Vitest volvió a fallar («failed to find the current suite») al correr archivos sueltos, aun repitiendo; `npm test` completo pasa.
- **Commit:** 2b74348

## 5.3 · GraphQL

- **Requisito:** Consumir el GraphQL de la API docente, sin esquema ni resolvers propios. El briefing de `/formacion/[id]` muestra nombre, lugar y héroes con `consultarMision`, con carga, error y «Reintentar». «Asignar a la misión» usa la mutación `asignarEquipo` y después vuelve a consultar las asignaciones. Los errores de GraphQL se muestran con su mensaje aunque el HTTP sea 200: el 401 limpia la sesión, el 404 muestra «no encontrada» y la red caída ofrece «Reintentar». Las consultas quedan documentadas con variables y respuestas.
- **Dónde:**
  - `apps/web/lib/consultas.ts` → `consultarMision` y `asignarEquipo` (código que pasó las pruebas de la plataforma; excluido de Prettier y sin usar en la app, como referencia). Antes de usarlo comprobé con `…/api/nexo/v2/graphql/schema` que `mision(id: Int!)`, `lugar { nombre }`, `heroes { id nombre rol }`, `AsignarInput { misionId, equipoId }` y `asignarEquipo` existen tal cual.
  - `apps/web/lib/graphql.ts` → `URL_GRAPHQL` (`NEXT_PUBLIC_NEXO_API` + `/graphql`), `CONSULTA_MISION`, `MUTACION_ASIGNAR`, `ejecutarGraphql` (los `errors` se revisan antes que el status HTTP y se lanzan con `crearErrorHttp`), y `consultarMision` y `asignarEquipo` validadas con Zod.
  - `packages/dominio/esquemas.ts` → `esquemaMisionGraphql` / `MisionGraphql` y `esquemaAsignacionGraphql` / `AsignacionGraphql`.
  - `apps/web/components/BriefingMision.tsx` → estados cargando / error / listo; 404 → «Misión N no encontrada»; otros errores con `AvisoApi` y «Reintentar». `app/formacion/[id]/page.tsx` lo monta con la misión del catálogo (presupuesto, objetivo y roles).
  - `apps/web/components/AsignarEquipo.tsx` → `enviar` llama a la mutación `asignarEquipo` (antes `crearAsignacion` por REST) y después `recargar()` vuelve a pedir `GET /asignaciones`. `atenderRechazo` atiende el 401 y «Reintentar» repite la mutación.
  - `docs/graphql.md` → esquema usado, regla de errores, consulta y mutación con variables, y respuestas de éxito y de error (las de error, copiadas de la API real).
  - Marcadores: el `<Pendiente>` de `PanelEquipo.tsx` (solo paso 22) se quitó; el del briefing queda solo para el diálogo accesible (paso 12).
  - En la interfaz: en `/formacion/1`, «Briefing de la misión» muestra «Consultando la misión por GraphQL…» y luego «Apagón en el puerto · Puerto Cristal», las cifras y los 12 héroes con su rol. En `/formacion/999`: «Misión 999 no encontrada. La API dice: «Misión inexistente».». En el panel, «Asignar a la misión» muestra «Equipo asignado a la misión (asignación n.º N).» y sube el contador de asignaciones. En DevTools → Network se ven los `POST graphql`.
- **Cómo se comprueba:**
  - `tests/graphql.test.ts` (fetch simulado; los mismos casos para `consultas.ts` y para `graphql.ts`): POST a `/graphql` con `query` y `variables`; la consulta va sin `Authorization` y la mutación con `Bearer`; HTTP 200 con `errors` rechaza con el mensaje y el `status` de `extensions` (404 y 401); `errors` sin status usa el HTTP (400); 502 sin cuerpo → «HTTP 502»; sin `data` → error; red → `TypeError`. Solo de la app: un héroe con `id` en texto y una asignación sin `misionId` no pasan Zod; `mision: null` → 404.
  - `tests/BriefingAsignar.test.tsx` (Testing Library): el briefing pasa de la carga a los datos; 404 → «no encontrada» sin «Reintentar»; red → «Reintentar» y luego los datos. «Asignar a la misión» (con sesión iniciada) manda la mutación con `Authorization` y `variables.input` y vuelve a pedir `GET /asignaciones` (el contador pasa de 0 a 1, sin `POST /asignaciones`); 200 con `errors` 409 → mensaje junto al botón; 200 con `errors` 401 → se limpia la sesión; red → «Reintentar» repite la mutación.
  - Con la API real (curl, 2026-12-08): `mision(id: 1)` → datos; `mision(id: 999)` → HTTP 200 con `errors[0].extensions.status` 404; mutación sin token → HTTP 200 con status 401; campo inexistente → HTTP 400. Están en `docs/graphql.md`.
  - `npm run typecheck`, `npm run lint` y `npm run format:check` sin errores; `npm test` → `Test Files 31 passed (31)`, `Tests 427 passed (427)`; `npm run build` correcto; `npx playwright test --list` → 1 prueba (sin ejecutar). `npm run build:web` correcto: ○ `/acerca`, `/coordinacion`, `/ingresar`; ƒ `/`, `/catalogo`, `/equipos`, `/formacion/[id]`, `/heroes/[id]`.
  - Prueba con la API real en el navegador: la hace la estudiante (asignar un equipo guardado con sesión iniciada).
  - Captura `docs/capturas/paso22.png`: DevTools → Network con el `POST graphql` de `/formacion/1` y la pestaña Response con `data.mision`.
- **Explicación:**
En REST cada recurso tiene su ruta; en GraphQL hay una sola ruta y la consulta dice qué campos se quieren.
El briefing pide solo nombre, lugar y héroes, y la API devuelve solo eso, sin los datos que no se usan.
Las variables (`$id`, `$input`) van aparte del texto de la consulta, así el texto no cambia y no hay que armarlo a mano.
GraphQL suele responder 200 aunque falle; el error viene en `errors`. Por eso el cliente revisa `errors` antes que el status HTTP; si no, un fallo se vería como éxito.
El status de `extensions` deja tratar el 401 y el 404 igual que en REST, con la misma sesión y los mismos avisos.
Zod comprueba que la respuesta tenga la forma pedida antes de mostrarla.
- **Decisión propia:** Antes de copiar el código aprobado comprobé el esquema publicado y le hice consultas reales con curl. Así vi que `mision` puede ser `null` y que la API manda «Misión inexistente» con HTTP 200 y `extensions.status` 404. En la versión de la app, una `mision: null` sin `errors` también cuenta como 404, porque el código aprobado devolvería `null` y la pantalla quedaría vacía sin explicar nada. Lancé los errores con `crearErrorHttp` (del paso 21), que tiene la misma forma que los errores REST. Así `atenderRechazo` y `AvisoApi` funcionan sin cambios con GraphQL. La consulta aprobada no pide presupuesto, objetivo ni roles. No la modifiqué: esas cifras salen del catálogo que la página ya carga en el servidor. El diálogo accesible del marcador es del paso 12 y no lo adelanté. El briefing consulta en el navegador para que el `POST graphql` se vea en Network. Puse «Reintentar» también en la asignación con la red caída. Antes, ese aviso no traía botón y había que volver a elegir el equipo. Escribí en `docs/graphql.md` que el 409 por GraphQL solo está probado con la API simulada, porque con curl no tenía token para comprobarlo. Esta vez Vitest falló en todos los archivos, también en los que no toqué. Probé uno sin cambios solo y también falló. El problema era la ruta: el error aparece cuando la carpeta empieza con `c:\` en minúscula y desaparece con `C:\`. Era el fallo «intermitente» de los pasos 20 y 21.
- **Commit:** f3707e4

## 4.5 · Reactividad y signals

- **Requisito:** Crear un laboratorio aislado (`labs/signals`, Vite + React + TypeScript) con `@preact/signals-core` y `@preact/signals-react` en versión exacta. Usar `crearPresupuesto` (aprobado) para mostrar `disponible`, con controles de reclutar y retirar, y añadir una potencia derivada con `computed`, sin sincronizar estado con `useEffect`. Hacer la misma pantalla con `useReducer` + Context y contar los renders de cada componente con las mismas acciones. Documentar la comparación y por qué la app Next sigue con Context.
- **Dónde:**
  - `labs/signals/src/presupuesto.ts` → `crearPresupuesto` (código que pasó las pruebas de la plataforma; excluido de Prettier).
  - `labs/signals/src/equipo.ts` → `crearPotencia` (`computed` sobre `resumirEquipo`, que redondea al final) y `crearEquipoSignals` (une el presupuesto y la lista de héroes; `reclutar` y `retirar` con `batch`).
  - `labs/signals/src/VersionSignals.tsx` → `Saldo`, `Potencia` y `Equipo` con `useSignals()`. `Catalogo` y el contenedor no leen ningún signal.
  - `labs/signals/src/VersionReact.tsx`, `presupuestoReducer.ts` y `presupuestoContext.ts` → la misma pantalla con `useReducer` + `PresupuestoContext`.
  - `labs/signals/src/ui.tsx` → piezas visuales compartidas por las dos versiones. `heroes.ts` → 6 héroes copiados del catálogo v1 y `LIMITE` = 100 (presupuesto de la misión 1).
  - `labs/signals/src/contadorRenders.ts` → `useContarRender` (un `useEffect` sin dependencias cuenta cada commit) y `Medidor.tsx` (tabla «Renders por componente» y «Poner contadores a cero»).
  - Raíz: `package.json` → workspace `labs/signals`, scripts `dev:signals` y `build:signals`, y `typecheck` también del laboratorio. Un solo `package-lock.json`. `eslint.config.js` (el `vite.config.ts` nuevo corre en Node) y `.prettierignore`.
  - `docs/signals.md` → tabla de conteos, cuándo conviene cada enfoque y por qué la app Next sigue con Context.
  - En la interfaz: `npm run dev:signals` muestra dos columnas («useReducer + Context» y «Signals») con catálogo, saldo («Disponible: N de 100»), potencia y equipo, y debajo el panel de renders.
- **Cómo se comprueba:**
  - `tests/presupuesto.test.ts`: `disponible` tras añadir y retirar (100 → 25 → 50), saldo negativo, arrays nuevos sin mutar el anterior, posición inexistente, dos presupuestos independientes, `effect` recibe cada cambio y deja de recibirlos al cancelarlo, `subscribe` no avisa si el valor derivado no cambia, y `disponible` es de solo lectura.
  - `tests/equipoSignals.test.ts`: la potencia derivada cambia con la lista (45, 184) y redondea al final (Órbita + Bruma = 139, no 138). Reclutar y retirar actualizan saldo, potencia y lista. Cada acción avisa una sola vez gracias a `batch`. Dos equipos no comparten estado. El reducer de la versión React da los mismos números sin mutar.
  - `tests/rendersSignals.test.tsx` (Testing Library, la app entera): con las mismas 4 acciones, las dos columnas muestran «Disponible: 43 de 100» y «Potencia: 139». Renders: React 4 en cada uno de los 5 componentes (total 20) y signals 0 en contenedor y catálogo y 4 en saldo, potencia y equipo (total 12). Actuar en una columna no repinta la otra.
  - `npm run typecheck`, `npm run lint` y `npm run format:check` sin errores. `npm test` → `Test Files 34 passed (34)`, `Tests 446 passed (446)`. `npm run build` correcto. `npx playwright test --list` → 1 prueba (sin ejecutar). `npm run build:signals` correcto. `npm run build:web` correcto.
  - Captura `docs/capturas/paso23.png`: el laboratorio con saldo, potencia y el panel de renders de las dos versiones después de las mismas acciones.
- **Explicación:**
Un signal guarda un valor y sabe quién lo leyó. Un `computed` se recalcula solo cuando cambia algo de lo que depende.
Por eso el saldo y la potencia no se guardan: se derivan de las listas y nunca quedan desfasados.
`useSignals` hace que el componente se repinte solo si cambia un signal que leyó. El catálogo no lee ninguno y no se repinta.
En React con Context, el dueño del estado se vuelve a renderizar en cada acción y arrastra a todos sus hijos: 20 renders frente a 12.
Con muchas actualizaciones esa diferencia importa. Con un equipo de 4 héroes no se nota, y el reducer da acciones claras y DevTools.
- **Decisión propia:** El laboratorio usa React 18.3.1, como la raíz y `labs/vite`, aunque la plantilla de Vite traía React 19. Así npm instala una sola copia de React en la raíz y `@preact/signals-react` y Testing Library usan la misma. Con dos copias los hooks fallan (lo vimos con `apps/web` y por eso existe el `dedupe` de `vitest.config.ts`). Quité de la plantilla oxlint, los assets de ejemplo y su `.gitignore`, porque el repo ya tiene ESLint y `.gitignore` en la raíz. El archivo aprobado solo guarda costes, y la potencia necesita los héroes. Por eso `crearEquipoSignals` guarda las dos listas por posición y las cambia dentro de `batch`. Sin `batch`, quien lee saldo y potencia ve un paso intermedio («100/45»): lo comprobé con un script aparte, y la prueba exige que ese paso no aparezca. Para contar renders no usé `useRef` dentro del render, porque la regla `react-hooks/refs` lo prohíbe. Usé un `useEffect` sin dependencias y un almacén fuera de React, así contar no provoca más renders en lo que se mide. Usé una lista fija de héroes para que las dos columnas tengan los mismos datos y la medida no dependa de la red. Se pueden repetir héroes, porque el laboratorio mide el presupuesto y no las reglas del equipo.
- **Commit:** 36a3c8f

## 6.5 · WebAssembly

- **Requisito:** Compilar el WAT aprobado con wabt (devDependency exacta, script `build:wasm`) a `labs/vite/public/potencia.wasm`. Cargarlo con `WebAssembly.instantiateStreaming` y calcular la potencia sumando las medias y redondeando al final, con fallback a JavaScript que diga qué motor se usó. Mostrarlo en el laboratorio Vite con una forma de forzar el fallo solo en desarrollo. Probar la paridad WASM/JS y el fallback. Medir con honestidad la carga, el tamaño y el cálculo, y documentarlo.
- **Dónde:**
  - `wasm/potencia.wat` → `media` (código que pasó las pruebas de la plataforma, exacto). `package.json` → `wabt` 1.0.39 y `build:wasm`. El binario generado va en `labs/vite/public/potencia.wasm` (57 B).
  - `packages/dominio/potenciaWasm.ts` → `potenciaJs` (resumirEquipo), `potenciaWasm` (suma `media` de cada héroe y redondea al final), `cargarMediaWasm` (HTTP, `instantiateStreaming` y comprobación de que exporta `media` con 3 parámetros) y `crearCalculadoraPotencia` (motor `"WASM"` o `"JS (fallback)"` con `motivo`).
  - `packages/dominio/equiposAleatorios.ts` → `generador` (con semilla) y `equiposAleatorios`, usados por las pruebas y por la medición.
  - `labs/vite/src/potencia.ts` → `urlWasm` (`?wasm=roto` solo si `import.meta.env.DEV`), `cargarCalculadora` (una sola carga por página) y `useCalculadoraPotencia`. `PanelEquipo.tsx` muestra la potencia y el motor.
  - `labs/vite/src/medirWasm.ts` y `MedicionWasm.tsx` → página `?medir=wasm` (import dinámico, en un chunk aparte) con carga, tamaño y cálculo de 1, 1 000 y 100 000 equipos.
  - `docs/wasm.md` → resultados con mi equipo y navegador, y conclusión.
  - `eslint.config.js` → ignora `**/dist`. La salida de `build:signals` del paso 23 (`labs/signals/dist`) hacía fallar la lint si se corría después del build.
  - En la interfaz: en «Mi equipo», «Potencia: 184» y «Motor de la potencia: WASM» con Voltaria, Órbita y Cobalto. Con `npm run dev` y `?wasm=roto`: «Motor de la potencia: JS (fallback) · Failed to execute 'compile' on 'WebAssembly': Incorrect response MIME type. Expected 'application/wasm'.» y la misma potencia.
- **Cómo se comprueba:**
  - `tests/potenciaWasm.test.ts` (entorno node; el WAT se compila dentro de la prueba con wabt):
    - El módulo exporta solo `media`.
    - `media` de enteros (45), de ceros (0) y con decimales (4/3 exacto, sin redondear).
    - El `.wasm` de `public` es idéntico al recién compilado.
    - Paridad `potenciaWasm === potenciaJs` con: equipo vacío, ceros, enteros del catálogo, 10 000 equipos aleatorios con enteros y 10 000 con decimales (semillas fijas), y casos junto a .5 donde redondear antes cambiaría el resultado.
    - Fallback a JS en cinco casos: Content-Type `text/html` (el motivo menciona el MIME), HTTP 404, red caída, binario corrupto y módulo sin `media`. Con `application/wasm` el motor es WASM.
    - `?wasm=roto` solo cambia la URL en desarrollo.
  - En Chrome (lanzado con Playwright): el build carga `potencia.wasm` con `Content-Type: application/wasm` y muestra «WASM». En el build, `?wasm=roto` no hace nada; en desarrollo muestra «JS (fallback)». La potencia es 184 en los dos casos.
  - `npm run typecheck`, `npm run lint` y `npm run format:check` sin errores. `npm test` → `Test Files 35 passed (35)`, `Tests 462 passed (462)`. `npm run build` correcto. `npx playwright test --list` → 1 prueba (sin ejecutar). `npm run build:signals`, `npm run build:wasm` (el `.wasm` queda idéntico) y `npm run build:web` correctos.
  - Medición (`docs/wasm.md`): carga 4,2 ms; 57 B de binario y 357 B transferidos. Con 100 000 equipos: JS 7,5 ms, JS con el mismo bucle 7,8 ms y WASM 8,5 ms. WASM no gana en ningún tamaño.
  - Captura `docs/capturas/paso24.png`: la página `?medir=wasm` con los resultados y, junto a ella, el panel «Mi equipo» con «Motor de la potencia: WASM».
- **Explicación:**
WebAssembly es un formato binario que el navegador compila a código máquina. El WAT es su versión en texto y wabt lo convierte en `.wasm`.
`instantiateStreaming` descarga, compila e instancia a la vez, pero exige `Content-Type: application/wasm`. Si el servidor manda otra cosa, falla.
Por eso la app siempre tiene la fórmula en JS: si el `.wasm` no llega, la potencia se calcula igual y la pantalla dice qué motor se usó.
Las dos versiones suman las medias sin redondear y redondean al final, por eso dan exactamente lo mismo.
Para una media de tres números, WASM no compensa: pagar la carga y cruzar de JS a WASM en cada héroe cuesta más que el cálculo.
- **Decisión propia:** No di por hecho que WASM fuera más rápido. La primera medición sí decía que WASM ganaba (0,1 ms frente a 0,4 ms con 1 000 equipos), pero comparaba cosas distintas: `resumirEquipo` también suma costes y lista roles, y `performance.now()` en el navegador solo mide de 0,1 en 0,1 ms. Añadí una columna con el mismo bucle en JS. Ahora cada medida repite el cálculo hasta cubrir 100 000 equipos, hace una pasada de calentamiento y rota el orden de los motores. Con eso WASM empata o pierde, y lo escribí así. Antes de llamar a `instantiateStreaming` miro `respuesta.ok`: un 404 da un motivo claro («HTTP 404») en vez de un error de MIME. Compruebo que `media` sea una función de 3 parámetros antes de usarla, porque las exportaciones llegan sin tipo y no quería usar `as`. `?wasm=roto` solo funciona con `import.meta.env.DEV`, para que nadie pueda romper la app publicada con un enlace. La medición va en un chunk aparte para no pesar en la app normal. La lint fallaba por la carpeta `dist` del laboratorio de signals: era un fallo del paso 23 que no se vio porque allí la lint corrió antes del build, y lo corregí ignorando `**/dist`.
- **Commit:** 02a50ce

## 6.1 · Performance web

- **Requisito:** Medir primero, sin tocar el código: Lighthouse móvil ×3 en `/` y `/catalogo` (LCP, CLS, TBT y su mediana), JS por ruta, análisis del bundle y peticiones al catálogo en una navegación típica. Después, usar la caché aprobada solo para el catálogo público en el cliente, con un botón «Actualizar». Aplicar carga diferida donde tenga sentido y `next/image` en retratos y portada con prioridad y tamaños declarados. Repetir la medición y documentar el antes y el después con sus limitaciones.
- **Dónde:**
  - `scripts/performance/medir.mjs` → todo el ciclo de medición (build, JS por ruta, `next analyze`, `next start`, Lighthouse, Playwright y resumen). `scripts/performance/contar-fetch-servidor.mjs` cuenta los `fetch` del servidor; es solo para medir y no forma parte de la app. `package.json` → `lighthouse` 13.7.0.
  - `docs/mediciones/antes/` y `docs/mediciones/despues/` → 6 informes de Lighthouse (HTML y JSON), `resumen.md`, `js-por-ruta.json`, `peticiones.json`, `build-web.txt` y la exportación de `next analyze` de `/`, `/catalogo` y `/formacion/[id]`.
  - `apps/web/lib/cacheCatalogo.ts` → `crearCacheCatalogo` (código que pasó las pruebas de la plataforma; excluido de Prettier). `apps/web/lib/catalogoCliente.ts` → `cacheHeroes`, solo para los héroes (públicos).
  - `apps/web/components/Planificador.tsx` → los héroes salen de `cacheHeroes.obtener()`. «Actualizar» invalida y recarga.
  - `apps/web/components/CatalogoActualizable.tsx` → «Actualizar» en `/catalogo`: carga la caché con `import()` al pulsar, mantiene la lista anterior si falla y queda desactivado mientras carga.
  - `apps/web/components/Retrato.tsx` → `next/image` sobre el atlas con `sizes` real, `preload`/`fetchPriority` solo con `prioridad`, y el resto `lazy`. `TarjetaHeroe` y `FiltrosCatalogo` dan prioridad al primer retrato, y `heroes/[id]` al suyo. `next.config.ts` → `images.remotePatterns` solo para `…/imagenes/nexo/**`.
  - `apps/web/app/(campana)/page.tsx` → imagen de portada con `next/image`, `preload`, `fetchPriority="high"`, `width`/`height` y `sizes`.
  - `apps/web/lib/acceso.ts` → `validarSesion` y `validarUsuario` cargan Zod con `import()`.
  - Marcadores del paso 25 quitados: «Caché del catálogo» (`/catalogo`), «Caché de héroes» (`/formacion/[id]`) e «Imagen de la portada» (pasos 25 y 33).
  - `docs/performance.md` → tabla antes/después, cómo reproducir, qué cambió y limitaciones.
  - En la interfaz: en `/`, la imagen del escuadrón bajo el texto de portada. En `/catalogo`, el botón «Actualizar» encima del buscador. En `/formacion/1`, «Actualizar» bajo «Planificador», y al pasar a `/formacion/2` los héroes salen al instante.
- **Cómo se comprueba:**
  - Medianas antes → después. `/`: LCP 3 930 → 3 763 ms, TBT 107 → 52 ms, CLS 0,096 → 0,096. `/catalogo`: LCP 19 518 → 3 988 ms, TBT 120 → 48 ms, CLS 0,096 → 0,096, imágenes 3 218 → 148 KB. JS de primera carga gzip de `/` 205,7 → 144,9 KB. Peticiones del navegador en la navegación típica 12 → 9 (a `/heroes`, 6 → 3). Todo está en `docs/performance.md` y en los `resumen.md`.
  - `tests/cacheCatalogo.test.ts`: dos lecturas simultáneas hacen una sola carga; `invalidar` fuerza una recarga; un error permite reintentar; una pendiente antigua no pisa a la nueva, ni al fallar ni al terminar tarde.
  - `tests/ActualizarCatalogo.test.tsx` (Testing Library, fetch simulado): el planificador montado otra vez no vuelve a pedir; «Actualizar» invalida y recarga; «Reintentar» tras un error hace una carga nueva. En `/catalogo`, al montar no se pide nada; «Actualizar» queda desactivado mientras carga, muestra la lista nueva y deja la caché lista para el planificador; si falla, avisa, conserva la lista y otro clic reintenta.
  - Revisión visual en Chrome con `next start`: los retratos se recortan bien, `/_next/image` responde `image/webp` (atlas de 65 KB a 640 px) y no hay errores en la consola.
  - `npm run typecheck`, `npm run lint` y `npm run format:check` sin errores. `npm test` → `Test Files 37 passed (37)`, `Tests 473 passed (473)`. `npm run build` correcto. `npx playwright test --list` → 1 prueba (sin ejecutar). `npm run build:signals`, `npm run build:wasm` (el `.wasm` queda igual) y `npm run build:web` correctos.
  - Captura `docs/capturas/paso25.png`: los informes `docs/mediciones/antes/lighthouse-catalogo-2.report.html` y `docs/mediciones/despues/lighthouse-catalogo-2.report.html` uno al lado del otro, con las métricas a la vista.
- **Explicación:**
Primero medí sin cambiar nada; si no, no hay forma de saber si un cambio ayuda.
Lighthouse da LCP (cuándo aparece lo más grande), CLS (cuánto salta el diseño) y TBT (cuánto se bloquea el hilo al cargar). Es laboratorio: TBT no es INP.
El cuello de botella no era el JS sino una imagen: un PNG de 3,3 MB para mostrar retratos de 96 px. `next/image` lo sirve redimensionado y en WebP.
La caché guarda la promesa del catálogo público: dos lecturas comparten una carga, un error no se guarda e «Actualizar» la invalida. Lo privado no pasa por ella.
Cargar Zod solo cuando hace falta sacó unos 60 KB del JS que bloquea la primera carga en las páginas que no validan nada.
- **Decisión propia:** En la primera medición vi un script de 159 KB que no era de la app: lo inyectaba el antivirus del equipo (Kaspersky). Cambié el script para contar solo el JS servido por la app y volví a medir el antes completo, todavía sin cambios de código, para que las dos mediciones usaran el mismo script. Lighthouse marcaba el retrato de Voltaria como LCP de `/catalogo`, y el informe mostraba el atlas de 3,3 MB. Por eso empecé por las imágenes y no por el JS. En Next 16 `priority` está obsoleto: usé `preload`, `loading="eager"` y `fetchPriority="high"`, como dice la documentación instalada. La API no tiene una imagen de la ciudad (probé varias rutas y devuelven HTML), así que la portada usa el atlas de cuerpos completos. No usé `next/dynamic` en «Guardar equipo» porque se ve al cargar, y la guía de Next dice que eso se importa normal. Lo que sí diferí fue Zod, que el proveedor de sesión metía en todas las rutas. La caché es solo para los héroes y se usa solo en el navegador, porque en el servidor una variable de módulo se comparte entre personas. Al revisar el JS transferido vi que en `/` casi no bajaba. La causa es que los enlaces precargan el código de `/formacion`, que incluye Zod. Lo escribí como limitación en vez de presentarlo como ahorro. `next analyze export` falló en el después porque su salida pasó de 1 MB (el límite de `spawnSync`); subí el límite en el script.
- **Commit:** 891c2f0 (medición antes, sin cambios de código) y 465e0a1 (cambios y medición después)

## 6.2 · Desarrollo asistido por IA

- **Requisito:** Usar `normalizarIds` (aprobado) para validar una selección importada, sin ocultar los errores del formulario. Probarla y documentar por qué se rechazó la propuesta de IA `valor.map(Number).filter(Boolean)`. Registrar en [docs/ia.md](ia.md) tres usos reales de IA (problema, prompt, fragmento, revisión y prueba), la sugerencia rechazada y cómo se usó la IA en general.
- **Dónde:**
  - `packages/dominio/normalizarIds.ts` → `normalizarIds` (código que pasó las pruebas de la plataforma; excluido de Prettier).
  - `packages/dominio/importarEquipo.ts` → `interpretarImportacion`: parsea el JSON, exige `{ "integrantes": [...] }`, pasa los ids por `normalizarIds`, explica cada descarte («id no válido», «repetido», «no existe en el catálogo», «supera el máximo de 4») y devuelve como mucho 4 ids.
  - `apps/web/components/ImportarEquipo.tsx` → «Importar equipo» con JSON pegado o archivo .json. Carga el resultado en el planificador (`vaciar` + `añadir` del `equipoReducer`) y avisa con `role="status"`; un JSON roto da `role="alert"`. Va en `app/formacion/[id]/page.tsx`, debajo del planificador.
  - `GuardarEquipo` no cambia: sigue validando con Zod y mostrando sus propios errores.
  - `tests/fixtures/propuestaIa.js` → la propuesta rechazada, copiada tal cual (JS sin tipos), con su `.d.ts`.
  - [docs/ia.md](ia.md) → el caso de la plataforma; los usos 1 (`servicios.ts`, paso 17), 2 (token revocado, paso 19) y 3 (peticiones duplicadas, paso 8); la sugerencia rechazada y la nota general.
  - En la interfaz: en `/formacion/1`, bajo el planificador, «Importar equipo». Al pegar `{"integrantes": [3, "3", 1, 3, 77, 0]}` aparece «Cargados en el planificador: Cobalto, Voltaria.» y la lista de descartados con su motivo.
- **Cómo se comprueba:**
  - `tests/normalizarIds.test.ts`:
    - `[2, "2", 0, -3, 1.5, true, 2, 9]` da `[2, 9]`; lo que no es lista da `[]`.
    - `NaN`, `Infinity` y `-Infinity` se descartan; textos y booleanos no se convierten.
    - Conserva el orden sin duplicados y no muta una entrada congelada.
    - La propuesta de IA da `[2, 2, -3, 1.5, 1, 2, 9]`, convierte `"2"` y `true` y lanza `TypeError` sin lista.
  - `tests/ImportarEquipo.test.tsx`:
    - `interpretarImportacion`: motivos de cada descarte, catálogo y máximo de 4, JSON inválido, sin «integrantes» o con algo que no es lista.
    - Componente: carga los válidos y lista los descartados; reemplaza el equipo anterior sin pasar de 4; sin ids válidos no toca el equipo; un JSON roto avisa sin cambiar nada; acepta un archivo .json.
  - Explicación técnica del uso 2 comprobada: el `OPTIONS` de la API responde `Access-Control-Allow-Origin: *` sin `Allow-Credentials`, incompatible con `credentials: "include"`.
  - `npm run typecheck`, `npm run lint` y `npm run format:check` sin errores. `npm test` → `Test Files 39 passed (39)`, `Tests 490 passed (490)`. `npm run build` correcto. `npx playwright test --list` → 1 prueba (sin ejecutar). `npm run build:signals`, `npm run build:wasm` (el `.wasm` queda igual) y `npm run build:web` correctos.
  - Captura `docs/capturas/paso26.png`: «Importar equipo» en `/formacion/1` después de importar una lista con valores inválidos, con el mensaje de cargados y la lista de descartados.
- **Explicación:**
La IA propone rápido, pero la propuesta hay que medirla contra el requisito, no contra si «parece funcionar».
`map(Number).filter(Boolean)` convierte en silencio: `"2"` pasa a 2 y `true` a 1, y deja pasar `-3`, `1.5` y duplicados.
`normalizarIds` hace lo contrario: no convierte nada, solo acepta enteros positivos sin repetir, y si no recibe una lista devuelve `[]`.
Con datos importados conviene descartar y avisar, no adivinar: por eso la pantalla dice qué se quitó y por qué.
Los usos de [docs/ia.md](ia.md) muestran lo mismo: probar lo que sugiere la IA, cambiarlo cuando falla y no «arreglar» lo que no estaba roto.
- **Decisión propia:** `normalizarIds` se usa solo en la importación, no en «Guardar equipo». Ese formulario tiene sus propias reglas en Zod (presupuesto, roles, mínimo 2), y limpiar los ids antes ocultaría esos errores. La razón de cada descarte se calcula recorriendo la entrada a la par del resultado de `normalizarIds`. Así la función aprobada decide qué se acepta y la pantalla solo lo explica. La importación reemplaza el equipo con `vaciar` y `añadir`, para que el reducer siga mandando. Si ningún id sirve, no toca el equipo que había. La propuesta rechazada está en un fixture de JS plano, con un `.d.ts` que acepta `unknown`, porque así se prueba tal cual llegó (incluido el `TypeError`) sin `any` ni `as`. Los prompts y fragmentos de los usos están reconstruidos a partir de las evidencias y de git, y lo digo al principio de [docs/ia.md](ia.md). Antes de escribir por qué fallaba el «Copy as fetch» del paso 19 comprobé las cabeceras CORS de la API.
- **Commit:** b8342c9

## 6.3 · CI/CD y DevOps

- **Requisito:** Usar el workflow aprobado («Calidad», en `push` y `pull_request`, job `verificar`). Debe hacer checkout y preparar Node antes de instalar, y ejecutar `npm ci`, lint, typecheck, test y build en orden, sin ignorar errores. Incluir `apps/web` y `labs/signals`. Demostrar que un fallo bloquea la integración. Proteger `main` para que solo se fusione con el check en verde, porque de ahí despliega Vercel. Documentarlo en [docs/ci.md](ci.md).
- **Dónde:**
  - `.github/workflows/ci.yml` → `verificar` (job): los cinco comandos aprobados en su orden y, después, `build:web`, `build:signals`, `build:wasm` y `format:check`, cada uno en su propio `run`. `NEXT_PUBLIC_NEXO_API` va como `env` del job, con la URL pública de la API v2. Playwright no se ejecuta.
  - Protección de rama de `main` (GitHub, creada con `gh api`): check obligatorio `verificar`, se aplica también a administradores, sin revisiones obligatorias y sin force push ni borrado.
  - [docs/ci.md](ci.md) → qué hace cada paso, por qué `npm ci`, cómo se bloquea la integración, los enlaces de las ejecuciones y la protección de main.
  - En GitHub: pestaña Actions del repositorio (workflow «Calidad») y el check «Calidad / verificar» en cada PR.
- **Cómo se comprueba:**
  - Ejecución en verde con el workflow (commit `7d54626`): https://github.com/ValeR000/Nexo-S3/actions/runs/48149915064
  - Ejecución en ROJO con una prueba rota a propósito (commit `c6a1ae6` «CI: prueba que falla a propósito», que espera `[2, 9, 99]` en `tests/normalizarIds.test.ts`): https://github.com/ValeR000/Nexo-S3/actions/runs/48150247455. `npm test` dio `Tests 1 failed | 489 passed (490)`; lint y typecheck pasaron, y `npm run build` y los pasos siguientes quedaron *skipped*.
  - Ejecución en verde otra vez tras revertir (commit `653b0f8` «CI: revertir prueba fallida»): https://github.com/ValeR000/Nexo-S3/actions/runs/48150474999. En CI: `Test Files 39 passed (39)` y `Tests 490 passed (490)`, con todos los builds correctos.
  - `gh api repos/ValeR000/Nexo-S3/branches/main/protection` → `required_status_checks.contexts: ["verificar"]`, `enforce_admins: true`, sin `required_pull_request_reviews`.
  - En local: `npm run typecheck`, `npm run lint` y `npm run format:check` sin errores. `npm test` → `Test Files 39 passed (39)`, `Tests 490 passed (490)`. `npm run build` correcto. `npx playwright test --list` → 1 prueba (sin ejecutar). `npm run build:signals`, `npm run build:wasm` (el `.wasm` queda igual) y `npm run build:web` correctos.
  - Captura `docs/capturas/paso27.png`: la pestaña Actions, workflow «Calidad», con las tres ejecuciones de `paso-27` (verde, roja y verde) a la vista.
- **Explicación:**
CI repite en una máquina limpia lo mismo que hago en local, en cada push y en cada PR, para que «en mi equipo funciona» no baste.
`npm ci` instala exactamente lo que dice el lockfile y falla si no coincide con `package.json`, así que se prueba lo que de verdad subí.
Cada paso corta el job si falla: con la prueba rota, CI se detuvo en `npm test` y no llegó a construir nada.
La protección de `main` exige el check `verificar` en verde para fusionar, y se aplica también a mí como administradora.
Vercel desplegará `main` en el paso 28, así que a producción solo llega código que pasó lint, tipos, pruebas y builds.
- **Decisión propia:** Los cinco comandos aprobados se quedan tal cual y en su orden. Lo que la plataforma pide además (app web, signals) va en pasos nuevos después de `npm run build`, para que cada fallo se vea con su propio nombre. Agregué `build:wasm` y `format:check` porque en los pasos 24 y 25 fueron justo los que se rompían sin que lo notara. `NEXT_PUBLIC_NEXO_API` es pública (llega al navegador), así que va como `env` del workflow y no como secreto. Antes, `apps/web` funcionaba solo porque `config.ts` tiene un valor por defecto. En la protección activé `enforce_admins`: si no, como dueña del repositorio podría fusionar con el check en rojo, y ya no sería cierto que a main solo llega código en verde. No pedí revisiones para poder fusionar sola. Rompí la prueba en la rama y no en main, y la revertí con un commit nuevo en vez de borrar el commit, para no reescribir historial y para que las tres ejecuciones queden enlazadas.
- **Commit:** 7d54626 (workflow) y f4d24a3 (docs/ci.md, protección de main y evidencia)

## 6.4 · Despliegue en producción

- **Requisito:** Publicar el frontend (`apps/web`) en un proveedor con HTTPS desde `main`, con la prueba de humo `comprobarPublicacion` (aprobada), las variables de entorno documentadas solo por su nombre, un plan de rollback y su ensayo. La API, la base de datos y la autenticación son de la docente y no se despliegan.
- **Dónde:**
  - `scripts/comprobarPublicacion.ts` → `comprobarPublicacion` (código que pasó las pruebas de la plataforma; excluido de Prettier): pide `<frontend>/catalogo` y `<api>/salud` a la vez y devuelve `lista`, `frontend` y `api`.
  - `scripts/humo.ts` y el script `npm run humo -- <url-frontend> [url-api]` (la API sale del argumento o de `NEXT_PUBLIC_NEXO_API`; termina con código 1 si `lista` es false).
  - `docs/despliegue.md`: proveedor (Vercel), configuración (Root Directory `apps/web`, archivos fuera de la raíz incluidos, Install Command), variables (solo `NEXT_PUBLIC_NEXO_API`), base de datos (no aplica), tablas de la prueba de humo y del ensayo de rollback, y cómo restaurar.
  - En la interfaz: https://nexo-s3.vercel.app (Vercel, HTTPS con HSTS), publicada desde `main` en el commit `c955596`.
- **Cómo se comprueba:**
  - `tests/comprobarPublicacion.test.ts` (fetch simulado, 8 pruebas; agregada en el commit 1061934): 200/200 → `lista: true`; barras finales sin duplicar; 404 en cada lado; error de red en cada lado (`null`, conservando la otra respuesta); 500 y 301 no cuentan como listos; las dos peticiones van en paralelo. `npm test` → `Test Files 44 passed (44)`, `Tests 544 passed (544)`.
  - Prueba de humo en local (2026-12-09), con la app construida desde main y `next start`: `npm run humo -- http://localhost:3456 https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2` → `{"lista":true,"frontend":200,"api":200}` en tres pasadas seguidas. Contra un puerto sin servidor → `{"lista":false,"frontend":null,"api":200}` y código 1. En una pasada anterior la API no respondió (red intermitente) y el script dio `lista: false` con código 1: no oculta un fallo.
  - Simulación de Vercel en un clon limpio de main (2026-12-09): en `apps/web`, `npm install --prefix ../.. && npm install` y `npm run build` → las 9 rutas y `git status` sin cambios (el lockfile no se tocó), con los CSS de `packages/estilos` incluidos.
  - Producción (2026-12-09): `npm run humo -- https://nexo-s3.vercel.app https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2` → `{"lista":true,"frontend":200,"api":200}` en 5 de 6 pasadas. La primera dio `api: null` y código 1, porque la API docente no respondió a tiempo; `/salud` pedido directamente respondió 200.
  - Rutas directas en producción, pedidas dos veces cada una (abrir y recargar): `/`, `/catalogo` (18 enlaces a `/heroes/{id}`), `/heroes/3` («Cobalto»), `/formacion/1`, `/acerca`, `/equipos`, `/ingresar` y `/coordinacion` → 200; `/heroes/99999` y `/heroes/abc` → 404 «Héroe no encontrado»; `/no-existe` → 404 «Página no encontrada».
  - Ensayo de rollback (2026-12-09, 10:00, hora de Colombia): con **Instant Rollback** se volvió al deployment de `c955596`, y en el navegador `/` y `/catalogo` (18 héroes) cargaron. Después se restauró con **Promote to Production** sobre el deployment de `b148119`, y la app volvió a cargar. Cada cambio tardó unos 30 s, y las comprobaciones en el navegador, un par de minutos más. Después, `main` se siguió publicando sola: el merge `7497f25` cambió el build que sirve producción (`deU2wFR-…` → `RUWqcgeE…`) sin promoverlo a mano. Durante el ensayo, `npm run humo` solo obtuvo el 200 del frontend con `NODE_OPTIONS=--use-system-ca` (el antivirus intercepta TLS en Node) y la API respondió de forma intermitente desde esa red ([INC-12](incidencias.md)). Tabla en `docs/despliegue.md`.
  - Recorrido con sesión en producción (2026-12-09): `tests/e2e/recorrido.spec.ts` con `NEXO_URL=https://nexo-s3.vercel.app` y la cuenta de prueba de la estudiante pasó entero: ingresar, reclutar en `/formacion/1`, guardar («Equipo guardado»), recargar y encontrar el equipo en `/equipos`, editar el nombre, eliminarlo y salir. Pasó después de corregir [INC-13](incidencias.md) (commit 2599b8a, desplegado en producción con el merge 73fc221).
- **Explicación:**
Solo se publica el frontend: la API y su base de datos ya están publicadas por la docente, así que aquí no hay migraciones.
Vercel construye `apps/web` como Root Directory e instala primero la raíz, porque el lockfile único y los paquetes compartidos viven allí.
Las variables `NEXT_PUBLIC_` se fijan al construir: si cambian, hay que volver a desplegar.
La prueba de humo responde rápido a «¿la publicación está viva?»: el frontend sirve `/catalogo` y la API responde `/salud`.
Termina con código 1 si algo falla, así puede usarse en un script o en la CI y no depende de que alguien lea la salida.
El rollback en Vercel no reconstruye: promueve un deployment anterior, por eso es inmediato.
- **Decisión propia:** No agregué un archivo vercel.json: `apps/web/next.config.ts` ya fija `turbopack.root` en la raíz del monorepo, y en un clon limpio el Install Command y el build funcionan sin él. Al repetir esa prueba después de los pasos 30–36 vi que «Include files outside the root directory» ya no solo hace falta por `packages/dominio`: `globals.css` importa también `packages/estilos`. Lo anoté en `docs/despliegue.md`. La URL de la API se pasa como argumento o sale de `NEXT_PUBLIC_NEXO_API`, la misma variable que usa la app, para no tener dos fuentes. Las tablas de producción quedan en «pendiente» en vez de rellenarse con resultados locales: una prueba en `localhost` no demuestra que la publicación funcione. La prueba de humo y las rutas usan `https://nexo-s3.vercel.app` y no la URL del deployment (`nexo-s3-22oabl912-…`): esa responde 302 al inicio de sesión de Vercel por la protección de deployments, y quien usa la app entra por el dominio de producción. Antes comprobé que ese dominio sirve esta app y no otro proyecto con el mismo nombre (pie «NEXO · Reto 04 · Frontend Universidad de Caldas»).
- **Commit:** 1061934 (paso 28; fusionado en main con el PR #22, merge 552987f)

## 6.6 · Profesionalización frontend

- **Requisito:** Usar `revisarEntrega` (aprobado) con un script que lea las 29 evidencias de este archivo y corregir los huecos que encuentre. Revisar las 29 secciones (formato, rutas y símbolos que existan en main, pendientes antiguos) y agregar una matriz resumen. Resolver por qué fallaba la prueba de recorrido E2E. Dejar un README ejecutable, licencias, incidencias reales y un guion de demo con una mejora tras feedback.
- **Dónde:**
  - `packages/dominio/revisarEntrega.ts` → `revisarEntrega` (código que pasó las pruebas de la plataforma; excluido de Prettier).
  - `scripts/evidencias.ts` → `TEMAS` (los 29 temas en el orden del enunciado), `leerSecciones`, `armarEvidencias`, `rutasCitadas` y `AUSENTES_A_PROPOSITO`. `scripts/revisar-entrega.ts` y el script `npm run revisar-entrega` (`tsx` 4.23.15, la misma versión que el paso 28).
  - `apps/web/context/sesion.tsx` → `SesionProveedor`: conserva la sesión en `sessionStorage` (`CLAVE_SESION`), con `restaurando` mientras la lee. `apps/web/lib/acceso.ts` → `leerSesionGuardada` (JSON, Zod y `expiraEn`). `components/RequiereSesion.tsx` muestra «Comprobando la sesión…» mientras tanto. Decisión en [docs/decisiones/ADR-002-sesion.md](decisiones/ADR-002-sesion.md).
  - Sin marcadores del esqueleto: `components/PuestosEscuadron.tsx` → `PuestosEscuadron` (cuatro puestos con «Retirar») y `components/BriefingEnDialogo.tsx` → `BriefingEnDialogo` (briefing en un `<dialog>` modal) reemplazan los `<Pendiente>` de los pasos 6/10 y 12. Se quitó el de `/equipos` (paso 26) y se borró el componente Pendiente.tsx, que ya no tenía uso.
  - `README.md` (qué es, requisitos, `npm ci`, variables, scripts, E2E con PowerShell, estructura y enlaces), [docs/licencias.md](licencias.md), [docs/incidencias.md](incidencias.md) (INC-02 a INC-11), [docs/demo.md](demo.md) y la matriz al inicio de este archivo.
  - Correcciones en este archivo: rutas y símbolos que cambiaron de sitio después de su paso (`ui/Tarjeta.tsx`, `ui/Filtros.tsx`, `equipoReducer`, `cacheHeroes`), el formato del símbolo de 6.3 y los pendientes del paso 26 en Testing frontend y en Autenticación.
  - En la interfaz: en `/formacion/1`, «Ver briefing de la misión» abre el diálogo, y en el panel están los «Puestos del escuadrón» con «Retirar». Con sesión, recargar `/equipos` ya no lleva al login.
- **Cómo se comprueba:**
  - `tests/revisarEntrega.test.ts`: 29 completas → `lista: true`; faltan pasos; campos vacíos o con espacios; un paso duplicado (también con una copia vacía); pasos fuera de rango o no enteros ignorados. También el lector: los 29 temas en orden, campos multilínea, ruta inexistente, sección de plantilla vacía, filtros de `rutasCitadas` y `primerSimbolo`.
  - `npm run revisar-entrega` antes de corregir: `faltantes=[6.3, 6.4, 6.6]` y 10 rutas citadas que no existían. Después: `lista=false, faltantes=[6.4]`, solo el despliegue, que espera el paso 28.
  - `tests/sesionGuardada.test.ts` (sesión válida, nada guardado, JSON roto, esquema inválido, vencida, `expiraEn` que no es fecha) y el bloque «Sesión guardada en sessionStorage (paso 29)» de `tests/sesion.test.tsx` (restaurar y confirmar con `/auth/me`, «Comprobando la sesión…», descartar y borrar lo inválido, 401 de `/auth/me`, «Salir» y 401 en una petición).
  - `tests/PuestosBriefing.test.tsx`: cuatro puestos y «Retirar»; el diálogo no consulta GraphQL hasta abrirse; «Cerrar» y Esc lo cierran y devuelven el foco al botón.
  - `npm run typecheck`, `npm run lint` y `npm run format:check` sin errores. `npm test` → `Test Files 42 passed (42)`, `Tests 528 passed (528)`. `npm run build`, `build:web`, `build:signals` y `build:wasm` (el `.wasm` queda igual) correctos. `npx playwright test --list` → 1 prueba.
  - Prueba de recorrido contra la API real: la ejecuta la estudiante con su cuenta de prueba, con el comando del README (credenciales con `Read-Host`, solo en la terminal).
- **Explicación:**
Profesionalizar es que otra persona pueda clonar, instalar, probar y entender el proyecto sin preguntarme nada.
`revisarEntrega` pide exactamente una evidencia completa por tema; el script la alimenta desde este archivo y además comprueba que lo citado exista.
Las evidencias envejecen: el código se reorganiza en pasos posteriores y una ruta vieja ya no prueba nada.
La prueba E2E fallaba por diseño, no por mala suerte: `page.goto` recarga la página y la sesión vivía solo en memoria.
El README, las licencias, las incidencias y la demo son lo que lee quien revisa antes de abrir el código.
- **Decisión propia:** No toqué `recorrido.spec.ts`: la guía dice que solo se cambia el objeto `textos`. Elegí `sessionStorage` y no `localStorage`, porque dura lo que la pestaña y no queda en disco. Lo leído se valida como un dato externo y se borra con cualquier 401; una cookie `HttpOnly` necesitaría un backend, que está prohibido. Añadí `restaurando` porque, sin él, `/equipos` mostraría «Necesitas una sesión» durante un instante antes de restaurarla. El script reveló referencias reales desactualizadas (por ejemplo, `TarjetaHeroe.tsx` se renombró en el paso 12); las corregí apuntando al código actual y dejando entre paréntesis dónde estaba en su commit. Algunas rutas se citan justamente porque no existen (no hay `pnpm-lock.yaml`, ni `.env.local` en git); quedan en una lista explícita con su motivo, en vez de relajar la comprobación. No inventé la 6.4: queda marcada como faltante hasta que exista la URL de Vercel. Los `<Pendiente>` del esqueleto que quedaban eran funciones sin hacer (puestos y diálogo), así que las implementé con su prueba en vez de solo borrar el aviso. `tsx` entra con la misma versión y en el mismo lugar que en el paso 28, para que los dos PR no choquen.
- **Commit:** 3ea5e3b
