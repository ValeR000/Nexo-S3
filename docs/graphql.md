# Consultas GraphQL de NEXO (paso 22)

La app solo **consume** el GraphQL de la API docente: no tiene esquema ni resolvers propios.

- Endpoint: `POST https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2/graphql` (en la app: `NEXT_PUBLIC_NEXO_API` + `/graphql`).
- Esquema publicado: `https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2/graphql/schema`.
- Cuerpo: `{ "query": "...", "variables": { ... } }` con `Content-Type: application/json`.
- Código: `apps/web/lib/consultas.ts` (aprobado por la plataforma, referencia) y `apps/web/lib/graphql.ts` (el que usa la app, con Zod).

Fragmento del esquema que usan estas operaciones (copiado del esquema publicado el 2026-12-08):

```graphql
type Lugar { id: Int!, nombre: String! }
type Mision { id: Int!, nombre: String!, presupuesto: Int!, objetivo: Int!, rolesRequeridos: [String!]!, lugar: Lugar!, heroes: [Heroe!]! }
type Asignacion { id: Int!, equipoId: Int!, misionId: Int!, mision: Mision! }
input AsignarInput { misionId: Int!, equipoId: Int! }
type Query { mision(id: Int!): Mision }
type Mutation { asignarEquipo(input: AsignarInput!): Asignacion! }
```

## Regla de errores

GraphQL suele responder **HTTP 200 aunque falle**. Por eso el cliente mira primero `errors`:

1. Si hay `errors`, lanza un error con `errors[0].message` y `status` = `errors[0].extensions.status` (o el status HTTP si no viene).
2. Si no hay `errors` y el HTTP no es 2xx, lanza «HTTP &lt;status&gt;».
3. Si no hay `data`, lanza «Respuesta de GraphQL sin data».
4. Si `fetch` rechaza (red caída), el `TypeError` se propaga y la interfaz ofrece «Reintentar».

## Consulta: briefing de la misión

Sin `Authorization` (es pública). La usa `BriefingMision` en `/formacion/[id]`.

```graphql
query Mision($id: Int!) {
  mision(id: $id) {
    nombre
    lugar { nombre }
    heroes { id nombre rol }
  }
}
```

Variables:

```json
{ "id": 1 }
```

Éxito (HTTP 200, recortado a tres héroes de doce):

```json
{
  "data": {
    "mision": {
      "nombre": "Apagón en el puerto",
      "lugar": { "nombre": "Puerto Cristal" },
      "heroes": [
        { "id": 1, "nombre": "Voltaria", "rol": "Vanguardia" },
        { "id": 2, "nombre": "Órbita", "rol": "Control" },
        { "id": 4, "nombre": "Bruma", "rol": "Vanguardia" }
      ]
    }
  }
}
```

Error con `{ "id": 999 }` (**HTTP 200**; la interfaz muestra «Misión 999 no encontrada»):

```json
{
  "errors": [
    {
      "message": "Misión inexistente",
      "locations": [{ "line": 1, "column": 27 }],
      "path": ["mision"],
      "extensions": { "status": 404, "code": "HTTP_404" }
    }
  ],
  "data": { "mision": null }
}
```

## Mutación: asignar un equipo a una misión

Con `Authorization: Bearer <token>`. La usa «Asignar a la misión» (`AsignarEquipo`); al terminar se vuelve a pedir `GET /asignaciones`.

```graphql
mutation Asignar($input: AsignarInput!) {
  asignarEquipo(input: $input) {
    id
    equipoId
    misionId
  }
}
```

Variables:

```json
{ "input": { "equipoId": 9, "misionId": 1 } }
```

Éxito (HTTP 200; forma del esquema, los números dependen de la cuenta):

```json
{ "data": { "asignarEquipo": { "id": 5, "equipoId": 9, "misionId": 1 } } }
```

Error sin token (**HTTP 200**; con sesión abierta, un 401 la limpia y lleva a `/ingresar`):

```json
{
  "errors": [
    {
      "message": "Inicia sesión",
      "locations": [{ "line": 1, "column": 43 }],
      "path": ["asignarEquipo"],
      "extensions": { "status": 401, "code": "HTTP_401" }
    }
  ],
  "data": null
}
```

Cualquier otro rechazo de la mutación llega igual: `errors` con su `message` y, si la API lo trae, `extensions.status`; la interfaz lo muestra junto al botón. (El 409 de un equipo repetido se comprobó por REST en el paso 18; por GraphQL solo está probado con la API simulada.)

## Consulta mal formada

Un campo que no existe no llega a ejecutarse: **HTTP 400** con `errors` y sin `extensions.status`. El cliente usa el status HTTP (400).

```json
{ "errors": [{ "message": "Cannot query field \"inexistente\" on type \"Mision\".", "locations": [{ "line": 1, "column": 19 }] }] }
```
