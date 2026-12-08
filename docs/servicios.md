# Servicios web en NEXO (paso 17)

NEXO no tiene backend propio: la app Next.js solo consume la API docente v2 (`NEXT_PUBLIC_NEXO_API`). Algunas llamadas salen del servidor de Next (SSR) y otras directamente del navegador.

```mermaid
flowchart LR
  N["Navegador<br/>(componentes &quot;use client&quot;)"]
  S["App Next.js<br/>(componentes de servidor)"]
  A["API docente v2<br/>frontend-ucaldas-yanethm.fly.dev"]
  N -- "GET /catalogo, /heroes/1 (HTML)" --> S
  S -- "GET /catalogo (no-store)<br/>GET /heroes/{id}" --> A
  N -- "GET /heroes?pagina=1,2,3 (planificador)<br/>POST /equipos + Authorization" --> A
```

| Método y ruta | Quién llama | Función | Respuestas esperadas |
| --- | --- | --- | --- |
| `GET /catalogo` | Servidor (`/`, `/catalogo`) | `cargarCatalogoServidor` (paso 16) | 200; error HTTP → `error.tsx`; red → `error.tsx` |
| `GET /heroes?pagina=N` | Navegador (`/formacion/[id]`) | `obtenerHeroes`, siguiendo `next` hasta `null` | 200 `{ count, next, previous, results }`; red → «Reintentar» |
| `GET /heroes/{id}` | Servidor (`/heroes/[id]`) | `obtenerHeroe` | 200; 404 → `notFound()` (página 404); otros → `error.tsx` |
| `POST /equipos` | Navegador (formulario «Guardar equipo») | `crearEquipo` | 201 equipo; 400 datos inválidos; 401 sin sesión → mensaje + enlace a `/ingresar`; red o 5xx → «Reintentar» |

- **Errores:** `pedir` (`apps/web/lib/http.ts`) lanza un `Error` con `status` y el `mensaje` que manda la API (`{ error: { codigo, mensaje } }`, por ejemplo «Inicia sesión»). Si `fetch` falla por red, el `TypeError` se propaga sin cambios. Las respuestas correctas se validan con Zod (`packages/dominio`) antes de usarlas.
- **CORS:** el navegador llama a otro dominio (`fly.dev`), así que antes de un `POST` con `Authorization` hace una petición `OPTIONS` (preflight). La API docente responde `Access-Control-Allow-Origin: *` y permite los encabezados `Authorization` y `Content-Type`, por eso funciona sin un backend propio que haga de intermediario. Las llamadas del servidor de Next no pasan por CORS (CORS es una regla del navegador).

## Límite de confianza

```text
 Navegador (no confiable)         │  API docente (confiable)
 - token en memoria (paso 19) y   │  - valida el token de Authorization
   en sessionStorage (paso 29)    │
 - Authorization: Bearer <token>  ──▶ - decide 401 / 403 / 201
 - oculta botones según la sesión │  - valida los datos (400)
```

El token viaja en el encabezado `Authorization: Bearer …` de cada petición protegida. El frontend no valida la sesión ni decide permisos: cualquiera puede cambiar el JavaScript del navegador. Ocultar un botón es solo comodidad; quien protege los datos es la API, que responde 401 si el token falta o no sirve. Por eso hoy, sin inicio de sesión, `POST /equipos` responde 401 y la interfaz solo muestra ese mensaje.
