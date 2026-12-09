# Registro de incidencias

## INC-01 · Pasos 1 a 6 hechos directamente en main
- Fecha: 2026-12-06
- Qué pasó: los pasos 1 a 6 (temas 3.5, 4.1, 3.7, 3.2, 3.3 y 3.4) se trabajaron y subieron directamente a la rama main, sin ramas ni pull requests.
- Impacto: esos pasos no tienen PR asociado ni revisión previa a la integración. Su historial y sus hashes sí están completos (744d82f, e1f1adc, f0adf3b, 43932df, 9b6b4d9, 5ea7e54).
- Decisión: no reescribir los commits de los pasos 1 a 6 (cambiaría los hashes de las evidencias). Se conservan tal cual.
- Corrección: desde el paso 7 se usa una rama por paso (paso-XX), pull request hacia main con descripción y merge con "Create a merge commit". Las reglas del flujo quedan documentadas en esta entrada.
- Estado: resuelta.

## INC-02 · Commit parcial del paso 12 por un `git add` fallido
- Fecha: 2026-12-07 (paso 12)
- Qué pasó: un `git add` falló y el commit 9dfc8b5 se hizo solo con el renombrado de `TarjetaHeroe.tsx` a `ui/Tarjeta.tsx`. El resto del paso quedó en el commit siguiente, 9fec15e.
- Impacto: el paso 12 tiene dos commits, y el primero no compila solo.
- Decisión: no reescribir el historial. La evidencia del tema Componentes UI modernos cita 9fec15e y explica qué contiene 9dfc8b5.
- Corrección: desde entonces se revisa `git status` antes de cada commit y se agregan los archivos por ruta.
- Estado: resuelta.

## INC-03 · `next start` sigue vivo en el puerto después de detenerlo
- Fecha: 2026-12-07 (paso 17)
- Qué pasó: al detener una ejecución en segundo plano de `npx next start -p 3456`, el proceso `node` siguió escuchando en el puerto. El siguiente `next start` falló con `EADDRINUSE`, y las comprobaciones con `curl` respondieron desde el build anterior.
- Impacto: durante un rato se comprobó un build viejo sin notarlo.
- Corrección: después de detener el servidor se busca el PID con `netstat -ano` y se termina ese proceso (`Stop-Process -Id <pid>`). Antes de confiar en una comprobación se mira que el servidor no haya salido con `EADDRINUSE`.
- Estado: resuelta (procedimiento).

## INC-04 · Vitest falla con la letra de unidad en minúscula
- Fecha: 2026-12-08 (paso 22; ya había aparecido como fallo «intermitente» en los pasos 20 y 21)
- Qué pasó: `npm test` fallaba en todos los archivos con «Vitest failed to find the current suite» o «Cannot read properties of undefined (reading 'config')» cuando la terminal estaba en `c:\Users\...`, con la letra en minúscula.
- Causa: en Windows, con la letra en minúscula Vitest carga su módulo dos veces. El fallo no es aleatorio: depende de cómo está escrita la ruta.
- Corrección: ejecutar las pruebas desde `C:\Users\Vale\Uni\Prog\nexo-taller`, con mayúscula (en PowerShell, `Set-Location "C:\..."`). En CI (Linux) no pasa.
- Estado: resuelta (procedimiento).

## INC-05 · La captura del paso 21 no se subió en su paso
- Fecha: 2026-12-08
- Qué pasó: `docs/capturas/paso21.png` no entró en la rama del paso 21.
- Corrección: se subió después en commits aparte, «Captura paso 21» (3334f7d y eaaf05f). Desde el paso 29 ya no se toman capturas nuevas: la prueba de cada tema es un archivo de pruebas, un enlace o la salida de un comando.
- Estado: resuelta.

## INC-06 · La lint fallaba por la salida de build del laboratorio de signals
- Fecha: 2026-12-08 (detectada en el paso 24; el origen es del paso 23)
- Qué pasó: `npm run lint` fallaba si antes se había ejecutado `npm run build:signals`, porque ESLint revisaba `labs/signals/dist`. En el paso 23 no se vio porque la lint se ejecutó antes del build.
- Corrección: `eslint.config.js` ignora `**/dist` (commit 02a50ce). Desde el paso 27 la CI ejecuta lint y builds en cada push.
- Estado: resuelta.

## INC-07 · Playwright sin su Chromium
- Fecha: 2026-12-08 (paso 24)
- Qué pasó: las comprobaciones en el navegador con Playwright fallaron porque el Chromium que trae Playwright no estaba descargado.
- Decisión: usar el Chrome instalado en el equipo (`chromium.launch({ channel: "chrome" })`) para las comprobaciones manuales, en vez de descargar otro navegador. La prueba de recorrido se ejecuta con `npx playwright install chromium` (ver README).
- Estado: resuelta.

## INC-08 · El antivirus inyecta un script en las páginas medidas
- Fecha: 2026-12-08 (paso 25)
- Qué pasó: en la primera medición apareció un script de 159 KB que no era de la app: lo inyectaba el antivirus del equipo (Kaspersky) en cada página.
- Impacto: inflaba el JS medido por Lighthouse y por el script de medición.
- Corrección: `scripts/performance/medir.mjs` cuenta solo el JS servido por la app (mismo origen), y la medición «antes» se repitió, todavía sin cambios de código, con el script corregido (commit 891c2f0). La limitación está en `docs/performance.md`.
- Estado: resuelta.

## INC-09 · `next analyze export` superaba el búfer de salida
- Fecha: 2026-12-08 (paso 25)
- Qué pasó: en la medición «después», `next analyze export` falló porque su salida pasó de 1 MB, el límite por defecto de `spawnSync`.
- Corrección: el script de medición sube `maxBuffer` a 64 MB (commit 465e0a1).
- Estado: resuelta.

## INC-10 · La prueba de recorrido perdía la sesión con `page.goto`
- Fecha: detectada el 2026-12-07 (paso 19); corregida el 2026-12-08 (paso 29)
- Qué pasó: `tests/e2e/recorrido.spec.ts` ingresa y después navega con `page.goto`, que recarga la página entera. La sesión vivía solo en memoria (`useState`), así que se perdía: el guardado recibía 401 y `/equipos` pedía ingresar. A una persona le pasaba lo mismo al recargar.
- Decisión: no tocar la prueba de la docente. La sesión se conserva en `sessionStorage`, validada con Zod al leerla y borrada al salir o con un 401 ([ADR-002](decisiones/ADR-002-sesion.md)).
- Estado: resuelta. El 2026-12-09 la prueba de recorrido pasó contra producción con la cuenta de prueba de la estudiante (después de corregir INC-13).

## INC-11 · `git revert` con una opción inválida en la demostración de CI
- Fecha: 2026-12-08 (paso 27)
- Qué pasó: al revertir la prueba rota a propósito, `git revert` recibió una opción que no existe y no hizo nada. El `git commit --amend` que venía después cambió el mensaje del commit fallido, solo en la copia local.
- Impacto: ninguno en GitHub. El push se rechazó por no ser fast-forward, así que el historial publicado no cambió.
- Corrección: la rama local se igualó a `origin/paso-27` (el commit modificado nunca se publicó) y se revirtió con un commit nuevo, «CI: revertir prueba fallida» (653b0f8). Lección: no encadenar un `--amend` después de un comando que puede fallar sin comprobarlo.
- Estado: resuelta.

## INC-12 · La prueba de humo falla desde el equipo de la estudiante por el antivirus y la red
- Fecha: 2026-12-09 (paso 28, ensayo de rollback)
- Qué pasó: durante el ensayo de rollback, `npm run humo` contra https://nexo-s3.vercel.app no obtenía respuesta del frontend. Solo dio 200 con `NODE_OPTIONS=--use-system-ca`. Además, `/salud` de la API docente respondió de forma intermitente desde esa red. En otras pasadas de ese día, desde el mismo equipo pero con otra terminal (Node 24.19), el frontend sí respondió 200 sin la opción, y la API falló de forma suelta (`api: null`, con la conexión cortada en 0,04 s) mientras el navegador cargaba la app sin problemas. Que haga falta o no la opción depende de la terminal y de la versión de Node con que se ejecute.
- Causa: el antivirus intercepta las conexiones TLS (la misma familia de problema que INC-08) y presenta su propio certificado. El navegador confía en él porque usa el almacén de certificados de Windows, pero Node, por defecto, solo usa su lista de autoridades. `--use-system-ca` hace que Node use también el almacén del sistema. La intermitencia de la API es de la red y no de la app: la app y su código no cambiaron entre las pasadas buenas y las fallidas.
- Impacto: un `lista: false` de `npm run humo` desde ese equipo no prueba que la publicación esté caída. Hay que repetir o comprobar desde otra red antes de decidir un rollback.
- Corrección: en ese equipo, ejecutar `npm run humo` con `NODE_OPTIONS=--use-system-ca` (en PowerShell: `$env:NODE_OPTIONS = "--use-system-ca"`) y repetir la prueba si solo falla la API. No se desactiva la verificación TLS (`NODE_TLS_REJECT_UNAUTHORIZED=0`), porque aceptaría cualquier certificado.
- Estado: resuelta (procedimiento); la intermitencia de la API es externa.

## INC-13 · La prueba de recorrido formaba un equipo sin el rol Control
- Fecha: 2026-12-09 (prueba de recorrido contra https://nexo-s3.vercel.app)
- Qué pasó: el paso 3 de `tests/e2e/recorrido.spec.ts` («Guardar el equipo en la API») falló sin el mensaje «Equipo guardado». La instantánea del fallo mostraba el formulario con «Faltan roles requeridos por la misión: Control.», y el trace, que no hubo ningún `POST /equipos`. No era la red ni la API: la app bloqueó el guardado, como debe con un equipo inválido.
- Causa: el botón de cada tarjeta cambiaba su texto de «Reclutar» a «Retirar» al reclutar. La prueba pulsa el primer y el segundo botón «Reclutar», pero vuelve a buscarlos después de cada clic, así que el segundo ya no era el de Órbita (Control) sino el de Cobalto (Soporte). Voltaria + Cobalto no cubre la misión 1, que pide Vanguardia y Control.
- Corrección (en la app, sin tocar la prueba de la docente): «Reclutar» es un botón de alternancia con `aria-pressed` y el mismo nombre accesible en los dos estados (`apps/web/components/TarjetaHeroe.tsx`). Un lector de pantalla oye «Reclutar, botón, presionado», y otro clic retira al héroe; «Retirar» con nombre propio sigue en los puestos del escuadrón. `tests/TarjetaHeroe.test.tsx` repite la secuencia de la prueba de recorrido: con el código anterior el equipo queda en Voltaria + Cobalto y la prueba falla.
- Visto de paso en el mismo trace: al cargar `/formacion/1`, `AsignarEquipo` pide `GET /equipos` y `GET /asignaciones` con el token vacío mientras la sesión se restaura de `sessionStorage` (dos 401), y repite con 200 en cuanto llega el token. No cierra la sesión (`atenderRechazo` ignora un 401 sin token) ni influyó en el fallo.
- Estado: resuelta. Con la corrección desplegada (merge 73fc221), la prueba de recorrido pasó entera contra https://nexo-s3.vercel.app el 2026-12-09.

## INC-14 · La Campaña no mostraba las misiones publicadas por la cuenta coordinadora
- Fecha: 2026-12-09 (producción, después del rediseño)
- Síntoma: una misión publicada con la cuenta coordinadora (por ejemplo la n.º 45) no aparecía en la Campaña. «Publicar misión» había mostrado la confirmación y la misión existía en la API.
- Causa: la API v2 decide qué misiones devuelve según la cuenta. `GET /catalogo` y `GET /misiones` aceptan un Bearer opcional (lo confirma su openapi): sin token devuelven solo las misiones comunes y, con Bearer, también las que publicó esa cuenta. La Campaña (`apps/web/app/(campana)/page.tsx`) carga `/catalogo` en el servidor con `cargarCatalogoServidor`, sin token, porque la sesión vive en el `sessionStorage` del navegador y el servidor no la conoce. Por eso las misiones propias nunca llegaban, aunque la página se recargara (`router.refresh()` también vuelve a pedir sin token).
- Arreglo (solo `apps/web/components/MisionesCampana.tsx`; `cargarCatalogoServidor` es código aprobado y no se toca): con sesión, el componente vuelve a pedir `/catalogo` desde el navegador con `pedirConToken` (Bearer), lo valida con `interpretarCatalogo` y usa esas misiones en la rejilla. Sin sesión, o si la petición falla, se queda la lista que llegó del servidor. Un 401 pasa por `atenderRechazo`, como en el resto de la app. El estado se actualiza dentro del `.then`, y una bandera descarta las respuestas de un token anterior o de un componente desmontado. La respuesta se guarda con el token que la pidió, así que al cerrar sesión se vuelve a la lista común sin vaciar nada dentro del efecto.
- Prueba: `tests/MisionesCampana.test.tsx`. Con sesión, pide `/catalogo` una vez con `Authorization: Bearer …` y muestra una misión que solo trae esa respuesta. Sin sesión no hace la petición. Con `misiones.map` en lugar de la lista resultante, la primera prueba falla. No se publicaron misiones de prueba en la API de la docente.
- Estado: resuelta en la rama `misiones-propias`.
