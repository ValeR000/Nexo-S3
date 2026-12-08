# WebAssembly para la potencia (paso 24)

- `wasm/potencia.wat` (código aprobado) exporta `media(fuerza, inteligencia, velocidad)` en `f64`. `npm run build:wasm` lo compila con wabt a `labs/vite/public/potencia.wasm` (57 B).
- `packages/dominio/potenciaWasm.ts`: `potenciaJs` (resumirEquipo) y `potenciaWasm` (suma las medias del `.wasm` y redondea al final). `crearCalculadoraPotencia` carga con `WebAssembly.instantiateStreaming`. Si falla la red, el HTTP, el Content-Type o el módulo, usa JS e indica el motor.
- En el laboratorio Vite, «Mi equipo» muestra «Motor de la potencia: WASM» o «JS (fallback)» con el motivo. Con `?wasm=roto` (solo en `npm run dev`) se pide una ruta inexistente. Vite responde con `index.html` y `text/html`, y Chrome rechaza: «Incorrect response MIME type. Expected 'application/wasm'».

## Medición

Página `?medir=wasm` del laboratorio (`npm run build` + `npm run preview`). Equipo: Intel Core i7-12650H, 16 GB, Windows 11. Navegador: Google Chrome 130.0.6723.70 headless, lanzado con Playwright. Fecha: 2026-12-08.

Cada valor es la mediana de 15 repeticiones. La página se midió 3 veces y la tabla da el valor central (entre paréntesis, el rango). Los equipos son aleatorios con semilla fija, de 1 a 4 héroes. Los tres motores dan la misma suma en todos los casos.

**(a) Carga** (descarga sin caché + compilación + instanciación con `instantiateStreaming`): **4,2 ms** (4,0–5,1).
**(b) Tamaño:** binario de 57 B; transferidos por la red, 357 B (casi todo son cabeceras HTTP).
**(c) Cálculo** (tiempo por pasada sobre N equipos, con el `.wasm` ya cargado):

| Equipos | JS (resumirEquipo) | JS (mismo bucle) | WASM |
| ---: | ---: | ---: | ---: |
| 1 | 0,105 µs (0,098–0,109) | 0,088 µs (0,057–0,090) | 0,099 µs (0,065–0,100) |
| 1 000 | 0,066 ms (0,064–0,068) | 0,053 ms (0,047–0,053) | 0,067 ms (0,060–0,068) |
| 100 000 | 7,5 ms (7,4–8,0) | 7,8 ms (7,1–8,4) | 8,5 ms (7,9–9,1) |

«JS (mismo bucle)» es el bucle de `potenciaWasm` con la media escrita en JS: compara solo el motor. `resumirEquipo` además suma costes y lista roles.

`performance.now()` tiene 0,1 ms de resolución en el navegador. Por eso cada medida repite la pasada hasta cubrir unos 100 000 equipos y divide, después de una pasada de calentamiento.

## Conclusión

WASM no gana en ningún tamaño. Con la misma fórmula es igual o algo más lento que JS: cada héroe cruza la frontera JS↔WASM, y el cálculo (dos sumas y una división) es tan pequeño que el cruce pesa más que lo que se ahorra. V8 ya compila ese JS a código máquina.

Además, WASM obliga a pagar antes la carga: unos 4 ms, tanto como calcular decenas de miles de equipos en JS. NEXO calcula un equipo de 4 héroes en 0,1 µs. Para la app, JS es la opción correcta, y por eso el fallback a JS no pierde nada.

WASM compensa cuando hay mucho cálculo por cada llamada (imágenes, audio, física, compresión) o cuando ya existe código en C/Rust que se quiere reutilizar, no para una media de tres números.
