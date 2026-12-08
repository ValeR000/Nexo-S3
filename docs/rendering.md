# Rendering en NEXO (paso 16)

Cómo comprobarlo: `npm run build:web`, después `npx next start` en `apps/web`, abrir cada ruta y ver el código fuente con **Ctrl+U** (es el HTML que manda el servidor, antes de ejecutar JavaScript).

| Ruta | Estrategia | Cuándo se genera el HTML | Qué llega en el HTML inicial (Ctrl+U) | Qué JavaScript se hidrata |
| --- | --- | --- | --- | --- |
| `/acerca` | SSG | Una vez, en `next build` (○ en la salida) | Todo el contenido: qué es NEXO y las cinco reglas del equipo. | Solo lo común del layout: `Cabecera` y `Proveedores` (sesión y equipo). La página no tiene componentes `"use client"`. |
| `/catalogo` | SSR + RSC | En cada petición (ƒ), porque `cargarCatalogoServidor` usa `cache: "no-store"` | La lista completa de héroes: los 18 nombres con su enlace `/heroes/{id}`, el rol y el coste. Si la URL trae `?nombre=` o `?rol=`, la lista ya viene filtrada. También va el payload RSC con los héroes validados (las props de `FiltrosCatalogo`). | `FiltrosCatalogo` (`"use client"`), y con él `EnlaceHeroe`, `filtrarHeroes` y `escribirFiltros`. Al hidratar, el buscador y el selector de rol filtran en el navegador sin volver a pedir nada a la API. |
| `/formacion/[id]` (planificador) | CSR | El marco de la página en cada petición (ƒ, por el `[id]`); los datos del planificador, en el navegador | Título, marcadores y «Cargando planificador…». **No** hay nombres de héroes. | `Planificador` (`"use client"`) y `PanelEquipo`. Después de hidratar, `useEffect` pide `/catalogo` a la API, valida con `interpretarCatalogo` y calcula el equipo con `equipoReducer` y `resumirEquipo`. |

## Por qué cada una

- **SSG** sirve para contenido que no depende de la API ni de quién lo pide: se genera una vez y se entrega como archivo, sin trabajo en el servidor por cada visita. Para cambiarlo hay que volver a hacer el build.
- **SSR** sirve cuando los datos cambian: la API se consulta en cada petición y el HTML sale con datos frescos. Lo pagamos con una petición a la API por visita; la caché llega en el paso 25.
- **RSC** separa responsabilidades: la página de servidor carga y valida con Zod, así el navegador no repite esa petición ni esa validación, y el componente cliente solo recibe datos serializables (un arreglo de héroes, sin funciones ni clases).
- **CSR** sirve para lo que es interactivo y propio de cada persona, como un equipo en planificación. A cambio, el HTML inicial no trae los datos: un buscador o alguien sin JavaScript solo ve «Cargando planificador…».

## Detalle del 404

`app/(campana)/loading.tsx` está dentro de un grupo de rutas: los paréntesis no cambian la URL (`/` sigue siendo la campaña), pero el `loading` solo envuelve esa página. Un `app/loading.tsx` en la raíz envolvería también `/heroes/[id]`; el streaming empezaría antes de `notFound()` y la respuesta saldría con HTTP 200 en lugar de 404.
