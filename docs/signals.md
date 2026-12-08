# Signals frente a useReducer + Context (paso 23)

Laboratorio aislado en `labs/signals` (`npm run dev:signals`). Muestra la misma pantalla dos veces: catálogo fijo de 6 héroes del catálogo v1, saldo (`disponible`), potencia y equipo, con un límite de 100 créditos (presupuesto de la misión 1).

- **Signals:** `crearPresupuesto` (código aprobado) da `disponible`; `crearPotencia` da la potencia con `computed` y `resumirEquipo`, que redondea al final. Cada componente que lee un `.value` llama a `useSignals()`.
- **React:** `useReducer(presupuestoReducer)` en el contenedor y `PresupuestoContext` para los hijos, como `EquipoContext` en `labs/vite`. Saldo y potencia se calculan al renderizar.
- Ninguna de las dos versiones sincroniza estado con `useEffect`. El único `useEffect` es el contador de renders (`useContarRender`), que cuenta los commits de cada componente.

## Medición

Acciones iguales en las dos columnas, con los contadores a cero: reclutar Voltaria, Órbita y Cobalto, y retirar a Voltaria (4 acciones). Resultado: disponible 43 y potencia 139 en las dos versiones.

| Componente | useReducer + Context | Signals |
| --- | ---: | ---: |
| Contenedor | 4 | 0 |
| Catálogo | 4 | 0 |
| Saldo | 4 | 4 |
| Potencia | 4 | 4 |
| Equipo | 4 | 4 |
| **Total** | **20** | **12** |

Los conteos los comprueba `tests/rendersSignals.test.tsx` y se ven en el panel «Renders por componente» del laboratorio. En React, el dueño del estado se vuelve a renderizar en cada acción y arrastra a todos sus hijos. Además, todos los que usan el Context reciben el valor nuevo. En signals solo se repinta quien leyó el signal que cambió. El contenedor y el catálogo no leen ningún `.value`, por eso se quedan en 0.

## Dónde conviene cada enfoque

- **Signals:** valores derivados finos (saldo, potencia, totales) y pantallas con muchas actualizaciones seguidas (contadores, arrastrar, datos en vivo). Un `computed` solo avisa si su valor cambia, y solo se repinta quien lo lee, sin `memo` ni separar contextos.
- **Context + reducer:** estado de la app que cambia con acciones con nombre (`añadir`, `retirar`, `vaciar`). El reducer es una función pura fácil de probar, cada cambio queda en un sitio y React DevTools muestra el estado y los renders con las herramientas habituales.

## Por qué la app Next sigue con Context

- El equipo cambia pocas veces (como mucho 4 héroes) y cada acción repinta unos pocos componentes: la diferencia medida aquí (20 frente a 12) no se nota en esa escala.
- `equipoReducer`, sus pruebas y las reglas del equipo (sin repetidos, máximo 4) ya están en `packages/dominio` y los usa también `labs/vite`. Cambiar a signals duplicaría esas reglas o obligaría a reescribirlas.
- `@preact/signals-react` se engancha a los componentes con `useSignals` o con un plugin de Babel. Con Server Components y React 19 eso es una pieza más que mantener, y no se gana nada que la app necesite.
- Si un día una pantalla necesita muchas actualizaciones (por ejemplo, un simulador en vivo), se puede usar signals solo en esa pantalla, como en este laboratorio.
