# ADR-002 · Conservar la sesión en sessionStorage

- **Estado:** aceptada (reemplaza la parte «solo en memoria» del paso 19)
- **Fecha:** 2026-12-08
- **Paso:** 29 (tema 6.6 · Profesionalización frontend)

## Contexto

Desde el paso 19 la sesión de la API docente (`token`, `expiraEn` y `usuario`) vivía solo en un `useState` de `SesionProveedor`. Cualquier carga completa de la página la perdía: recargar, escribir una URL o abrir un enlace en otra pestaña.

La prueba de recorrido de la docente (`tests/e2e/recorrido.spec.ts`, guía `/guias/nexo-prueba-recorrido.md`) ingresa y después usa `page.goto("/formacion/1")` y `page.goto("/equipos")`. Cada `page.goto` es una carga completa, así que la prueba llegaba sin sesión: «Guardar equipo» respondía 401 y `/equipos` pedía ingresar. El problema ya estaba anotado en la evidencia de Autenticación (paso 19). La guía no da otra solución y dice que la prueba solo se adapta cambiando el objeto `textos`, así que la prueba no se toca.

Lo mismo le pasa a una persona real: si recarga `/equipos` con la sesión abierta, vuelve al login.

## Opciones

| | Ventaja | Problema |
| --- | --- | --- |
| Seguir solo en memoria | El token no queda en ningún almacenamiento. | Rompe la prueba de recorrido y cualquier recarga. |
| `localStorage` | Sobrevive a recargas y a cerrar el navegador. | El token (8 h) queda en disco y se comparte entre pestañas; dura más de lo necesario. |
| **`sessionStorage`** | Sobrevive a recargas y a `page.goto` en la misma pestaña. Se borra al cerrar la pestaña y no se comparte con otras. | Un script inyectado en la página (XSS) podría leerlo, igual que con `localStorage`. |
| Cookie `HttpOnly` | JavaScript no la puede leer. | Necesita un servidor propio que la ponga. Está prohibido: no se crea backend ni autenticación de servidor. |

## Decisión

Conservar la sesión en **`sessionStorage`**, bajo la clave `nexo.sesion`, con estas reglas:

1. **Validar al leer.** `leerSesionGuardada` (`apps/web/lib/acceso.ts`) trata el texto guardado como un dato externo: `JSON.parse`, después `esquemaSesion` (Zod) y por último la comprobación de `expiraEn`. Si algo falla, devuelve `null` y la entrada se borra.
2. **Confirmar con la API.** Una sesión restaurada pasa por el mismo `GET /auth/me` que una nueva. Si el token fue revocado (401), se limpia como siempre.
3. **Un solo punto de escritura.** Un efecto de `SesionProveedor` sincroniza el almacenamiento con el estado: se guarda al ingresar, se actualiza cuando `/auth/me` cambia el rol y se borra al salir (204) o con cualquier 401 (`atenderRechazo`).
4. **Sin aviso falso.** Mientras se lee la sesión guardada, `restaurando` es `true` y `RequiereSesion` muestra «Comprobando la sesión…» en lugar de «Necesitas una sesión».
5. **Si el almacenamiento falla** (bloqueado o sin `window`), la sesión sigue funcionando solo en memoria, como antes.

## Consecuencias

- La prueba de recorrido puede pasar sin cambios, y recargar una página privada ya no saca a la persona.
- El riesgo de XSS no cambia de naturaleza: con la sesión en memoria, un script inyectado también podría usar el token mientras la página está abierta. Se mitiga como antes: React escapa el texto, no se usa `dangerouslySetInnerHTML` y no se cargan scripts de terceros.
- Cerrar la pestaña cierra la sesión del lado del navegador, pero el token sigue vivo en la API hasta que vence. Para revocarlo hay que pulsar «Salir».
- Pruebas: `tests/sesionGuardada.test.ts` (lectura y validación) y el bloque «Sesión guardada en sessionStorage (paso 29)» de `tests/sesion.test.tsx`, que cubre restaurar, «Comprobando la sesión…», descartar JSON roto, esquema inválido o sesión vencida, 401 de `/auth/me`, «Salir» y 401 en una petición.
