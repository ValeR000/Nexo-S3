# Desarrollo asistido por IA en NEXO (paso 26)

Este documento recoge cómo se usó la IA en el proyecto, qué se aceptó, qué se cambió y qué se rechazó, y con qué pruebas se decidió. Los prompts y fragmentos de los usos 1 a 3 están reconstruidos a partir de las evidencias (`docs/evidencias.md`) y del historial de git; no son copia literal. No incluyen tokens, claves ni datos personales.

## a) El caso de la plataforma: `normalizarIds`

**Requisito.** Convertir una selección importada (`{ "integrantes": [...] }`, que llega de fuera) en una lista de ids válidos. Debe:

- no convertir textos ni booleanos a números;
- descartar cero, negativos, decimales, `NaN` e `Infinity`;
- quitar duplicados sin mutar la entrada;
- devolver `[]` si no recibe una lista.

**Propuesta de la IA:**

```js
const ids = valor.map(Number).filter(Boolean);
```

**Qué incumple** (con `[2, "2", 0, -3, 1.5, true, 2, 9]` da `[2, 2, -3, 1.5, 1, 2, 9]` en vez de `[2, 9]`):

- `Number("2")` es `2` y `Number(true)` es `1`: un texto y un booleano se convierten en ids que nadie eligió.
- `filter(Boolean)` solo quita `0` (y `NaN`): `-3` y `1.5` pasan.
- No quita duplicados: el `2` aparece tres veces.
- Si `valor` no es una lista (por ejemplo, el objeto entero o `null`), `valor.map` lanza `TypeError` y rompe la importación.

**Corrección** (código aprobado, `packages/dominio/normalizarIds.ts`): primero comprueba `Array.isArray`. Después acepta un elemento solo si `typeof elemento === "number"`, `Number.isInteger(elemento)`, `elemento > 0` y todavía no está en un `Set` de vistos, y lo copia a un array nuevo.

**Pruebas** (`tests/normalizarIds.test.ts`):

- la mezcla da `[2, 9]`;
- lo que no es lista da `[]`;
- `NaN`, `Infinity` y `-Infinity` se descartan;
- no convierte textos ni booleanos;
- conserva el orden sin duplicados;
- no muta una entrada congelada.

La propuesta rechazada está copiada tal cual en `tests/fixtures/propuestaIa.js`, y la prueba demuestra que da `[2, 2, -3, 1.5, 1, 2, 9]` y que lanza `TypeError` sin lista.

**Uso en la app:** «Importar equipo» en `/formacion/[id]` (`components/ImportarEquipo.tsx` y `packages/dominio/importarEquipo.ts`) pasa los ids por `normalizarIds`. Avisa de cada valor descartado y su motivo, comprueba que existan en el catálogo y carga como mucho 4. El formulario «Guardar equipo» no usa esta función: sigue validando con Zod y mostrando sus propios errores. Las pruebas están en `tests/ImportarEquipo.test.tsx`.

## b) Tres usos reales

### Uso 1 · `servicios.ts` (paso 17, commit 3362dc6)

- **Problema:** propagar el mensaje de error de la API en los servicios web.
- **Prompt (reconstruido):** «Escribe `pedir(url, opciones)`: si la respuesta no es ok, lanza un Error con el status y el mensaje que manda la API».
- **Fragmento recibido (reconstruido):** leía solo un nivel: `mensaje = cuerpo.mensaje ?? \`HTTP ${status}\``.
- **Revisión y cambio:** falló la prueba de la plataforma «Conserva error.mensaje de la API». La API docente manda el error anidado (`{ "error": { "codigo", "mensaje" } }`). Se añadió `extraerMensaje`, que acepta `mensaje`, `error` en texto y `error.mensaje`. Hoy está en `apps/web/lib/http.ts`.
- **Prueba:** las pruebas de la plataforma de `servicios.ts`, y `tests/servicios.test.ts` («extraerMensaje lee mensaje, error en texto y error.mensaje»).

### Uso 2 · Token revocado (paso 19, commit 6f5c00b)

- **Problema:** comprobar en el navegador que, después de salir, el mismo token ya no sirve.
- **Prompt (reconstruido):** «Cómo repito en la consola la petición a /equipos con el token de antes de salir».
- **Fragmento recibido:** la sugerencia de DevTools «Copy as fetch». Copiaba la petición con todas sus opciones, incluido `credentials: "include"`.
- **Revisión y cambio:** esa petición dio error de CORS. La API usa `Authorization: Bearer` y no cookies. Su respuesta CORS es `Access-Control-Allow-Origin: *`, sin `Access-Control-Allow-Credentials` (comprobado con un `OPTIONS` el 2026-12-08). Con `credentials: "include"` el navegador no acepta el comodín `*` y bloquea la respuesta. Se rehízo con un `fetch` limpio: solo método y cabecera `Authorization`, sin `credentials` ni cabeceras copiadas. El token no se escribe aquí.
- **Prueba:** `POST /auth/logout` responde 204 y a continuación `GET /equipos` con el mismo token responde 401 (`docs/capturas/paso19.png`). También `tests/sesion.test.tsx` («tras cerrarSesion, el mismo token recibe 401»).

### Uso 3 · Peticiones duplicadas (paso 8, commit 2b9f4bc)

- **Problema:** en Network, las peticiones del catálogo aparecían dos veces: primero «(canceled)» y luego con 200.
- **Prompt (reconstruido):** «Corrige que el catálogo se pida dos veces al cargar».
- **Revisión:** no se corrigió. Es el doble montaje de `React.StrictMode` en desarrollo: React monta, ejecuta la limpieza del efecto (`controller.abort()`) y vuelve a montar. La primera tanda cancelada demuestra que la limpieza aborta las peticiones en curso, que es justo lo que se quería probar. En producción no ocurre, y «arreglarlo» habría escondido esa comprobación.
- **Prueba:** `docs/capturas/paso08.png` y la evidencia 3.1 (Funciones síncronas y asíncronas) en `docs/evidencias.md`.

## c) Sugerencia rechazada

`valor.map(Number).filter(Boolean)` para `normalizarIds`. Es más corta, pero no cumple el requisito:

- convierte `"2"` y `true` en ids;
- deja pasar `-3` y `1.5`;
- repite ids;
- lanza `TypeError` si no recibe una lista.

En una importación, convertir datos en silencio es peor que descartarlos y avisar. Una selección mal escrita acabaría cargando héroes que nadie eligió. La prueba que lo demuestra está en `tests/normalizarIds.test.ts`.

## d) Cómo se usó la IA en general

La IA se usó para generar código, pruebas y documentación a partir de prompts con el contexto de cada paso. Nada entró sin revisión:

- se leyó cada propuesta;
- se ejecutaron `typecheck`, `lint`, `test` y `build`, y las pruebas de la plataforma;
- se probó en el navegador cuando hacía falta.

Las decisiones (qué aceptar, qué cambiar, qué rechazar) las tomó la estudiante, y quedan escritas en la «Decisión propia» de cada evidencia. El código aprobado por la plataforma se usó exacto. En los prompts y en el repositorio no se incluyeron credenciales, tokens ni datos personales.
