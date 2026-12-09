# Demo de NEXO · guion de 5 minutos

**Antes de empezar:**
- Ten abierta la URL de producción (o `npm run dev:web` → http://localhost:3000) en una ventana privada.
- Ten listas dos cuentas de prueba propias: una operadora y una coordinadora.
- No muestres claves en pantalla.

| Tiempo | Paso | Qué hacer y qué se ve | Qué decir |
| --- | --- | --- | --- |
| 0:00 | Presentación | Portada «Forma tu escuadrón. Protege la ciudad.» con la lista de misiones. | NEXO es solo frontend: la API, la base de datos y la autenticación son de la docente. |
| 0:20 | 1. Iniciar sesión | «Ingresar» en la cabecera → «Alias» y «Clave» → «Ingresar». Mientras espera se ve «Ingresando…»; después la cabecera muestra «alias · operador» y «Salir». | El token va en `Authorization: Bearer`. La sesión se guarda en `sessionStorage` de esta pestaña y se valida al recargar (ADR-002). |
| 0:50 | 2. Explorar y filtrar | «Catálogo» → «Buscar por nombre» y el filtro por rol. La URL cambia a `?nombre=…&rol=…`. | Los filtros viven en la URL: se pueden compartir y sobreviven a la recarga. |
| 1:15 | 3. Ver ficha | Clic en un héroe → `/heroes/{id}` con rol, coste y estadísticas. Muestra también `/heroes/99999` → «Héroe no encontrado» (HTTP 404). | La ficha se renderiza en el servidor y un id que no existe responde 404 de verdad. |
| 1:40 | 4. Crear equipo | Desde la portada, una misión → `/formacion/{id}`. «Reclutar» en 2 o 3 héroes; los «Puestos del escuadrón» se llenan y cada uno tiene «Retirar». | El equipo está en un reducer con Context. El reducer impide repetidos y un quinto integrante. |
| 2:05 | 5. Elegir misión | «Ver briefing de la misión» abre el diálogo con el nombre, el lugar, los héroes (GraphQL), el presupuesto, el objetivo y los roles. Esc lo cierra y el foco vuelve al botón. | El briefing usa GraphQL; el diálogo nativo encierra el foco. |
| 2:30 | 6. Validar requisitos | En «Guardar equipo», escribe un nombre. Quita al héroe que cubre un rol o pasa el presupuesto: aparecen los errores junto a cada campo. Corrígelo. | La validación es Zod con React Hook Form, contra el presupuesto y los roles de esta misión. La API vuelve a validar (400). |
| 2:55 | 7. Guardar y asignar | «Guardar equipo» → «Equipo guardado». En «Asignar a la misión», elige el equipo → «Equipo asignado a la misión (asignación n.º …)». | `POST /equipos` (REST) y la mutación GraphQL `asignarEquipo`. |
| 3:20 | 8. Recargar y recuperar | Recarga (F5) y ve a «Mis equipos»: el equipo y su asignación siguen ahí. | `/equipos` pide los datos a la API; no hay copia local. La sesión sobrevivió a la recarga. |
| 3:45 | 9. Editar o eliminar | «Editar» → cambia el nombre → «Guardar cambios». Después «Eliminar» → «Sí, eliminar». Un equipo con asignaciones responde 409 y se explica. | `PATCH` y `DELETE` (204). Los errores de la API se muestran con su mensaje. |
| 4:15 | 10. Vista de coordinador | «Salir». Con la cuenta operadora, `/coordinacion` muestra «Acceso solo para coordinación» (y la API respondería 403). Ingresa con la cuenta coordinadora: la cabecera muestra el rol «coordinador» → «Coordinación» → «Publicar misión» → «Misión publicada». Vuelve a la Campaña: la misión nueva está en la lista. (Comprobado en producción el 2026-12-09.) | Ocultar es comodidad: quien protege es la API con 401, 403 y 404. |
| 4:45 | Cierre | Pestaña Actions del repositorio con el workflow «Calidad» en verde. | Cada push pasa lint, tipos, pruebas y builds; `main` solo acepta código en verde. |

## Mejora tras feedback

**Revisión:** en el PR #7 (paso 13, https://github.com/ValeR000/Nexo-S3/pull/7) quedó este comentario sobre `labs/vite/src/useCatalogo.ts`: «Este cambio afecta cómo se muestra "cargando". Agrega una prueba que compruebe que al pulsar Reintentar pasa a "cargando" y luego a "listo".»

**Qué se cambió:** el commit 559aed3 agregó `tests/useCatalogo.test.tsx`, con `fetch` simulado en el que las respuestas del reintento quedan pendientes hasta que la prueba las libera. Así se ve el estado intermedio, que antes no se probaba.

- Con `renderHook`: error → `reintentar()` → `cargando` sin esperar a la red → `listo` con los 3 héroes.
- Desde la interfaz: el botón «Reintentar» del catálogo muestra «Cargando héroes…» y después la lista.

**Por qué importa:** si se rompe cómo se deriva «cargando», las dos pruebas fallan con `expected 'error' to be 'cargando'`. Sin ellas, el reintento podía dejar la pantalla en «error» mientras la red respondía, y nadie lo notaba. El mismo tipo de prueba, con respuestas retenidas para ver los estados intermedios, se usó después en la sesión (`/auth/me` retenido) y en la caché del catálogo.
