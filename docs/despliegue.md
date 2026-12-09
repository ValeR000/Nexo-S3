# Despliegue en producción

Solo se publica el frontend (`apps/web`). La API, la base de datos y la autenticación del servidor son de la docente y ya están publicadas.

## Proveedor y URL

| Dato | Valor |
|---|---|
| Proveedor | Vercel (plan gratuito, HTTPS incluido) |
| URL de producción (HTTPS) | https://nexo-s3.vercel.app (las URLs de cada deployment, como `nexo-s3-22oabl912-vale-af68.vercel.app`, piden iniciar sesión en Vercel: es la protección de deployments, que no afecta al dominio de producción) |
| Rama que se despliega | `main`. Solo recibe código con el check «Calidad / verificar» en verde; ver [docs/ci.md](ci.md). |
| Commit publicado | `c955596` (merge del PR #31 en `main`). Vercel marcó el commit «success» en GitHub. |
| Fecha de publicación | 2026-12-09, 14:34 UTC |

## Configuración en Vercel

| Opción | Valor |
|---|---|
| Framework Preset | Next.js (lo detecta solo) |
| Root Directory | `apps/web` |
| Include files outside the root directory in the Build Step | Activada: la app importa `packages/dominio` y, desde el paso 35, los CSS de `packages/estilos` (`apps/web/app/globals.css`); los dos están fuera de `apps/web`. |
| Install Command (Override) | `npm install --prefix ../.. && npm install` |
| Build Command | Sin cambios (`next build`, el script `build` de `apps/web`) |
| Output Directory | Sin cambios (`.next`) |
| `vercel.json` | No hace falta |

`apps/web/next.config.ts` ya trae `turbopack.root` apuntando a la raíz del monorepo. El lockfile (`package-lock.json`) y las dependencias compartidas, como `zod`, están en la raíz. Por eso el Install Command instala primero la raíz.

Antes de publicar, lo comprobé en un clon limpio del repositorio: en `apps/web`, el Install Command y después `npm run build`. La instalación no cambió el lockfile y el build generó las 9 rutas sin avisos. Lo repetí el 2026-12-09, después de los pasos 30–36 (sistema de diseño y `next/font`), con el mismo resultado.

### Variables de entorno (solo nombres)

| Nombre | Entornos |
|---|---|
| `NEXT_PUBLIC_NEXO_API` | Production y Preview. Su valor está en `apps/web/.env.example`; es la URL pública de la API v2, no un secreto. |

No se agregan tokens, claves ni alias: la sesión se crea en el navegador de quien usa la app. Las variables `NEXT_PUBLIC_` se fijan al construir; si cambian, hay que volver a desplegar.

## Base de datos

No aplica. La base de datos es de la docente, detrás de la API; este proyecto no tiene ni migra ninguna.

## Prueba de humo

Se hace en una ventana privada con la URL de producción. Resultado (2026-12-09): la prueba de humo y las rutas directas pasan; los pasos con sesión los cubrió la prueba de recorrido (Playwright) con la cuenta de prueba de la estudiante, que pasó.

Después del rediseño visual (merge `57bccc4`, PR #43, 2026-12-09) se repitieron las comprobaciones en producción. `npm run humo -- https://nexo-s3.vercel.app https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2` dio `{"lista":true,"frontend":200,"api":200}`, y `NEXO_URL=https://nexo-s3.vercel.app npx playwright test accesibilidad` dio `12 passed`. La prueba de recorrido con la cuenta de prueba de la estudiante pasó otra vez los 7 pasos: ingresar, reclutar, guardar, recargar y recuperar, editar, eliminar y salir. Dos intentos anteriores superaron el tiempo límite por lentitud de la red: abrir `/ingresar` tardó 36 s y Vercel optimizaba por primera vez el atlas de cuerpos completos. No fue un fallo de la app (detalle en la 3.9).

Antes de publicar (local, 2026-12-09): con la app construida desde main y `next start`, `npm run humo -- http://localhost:3456 https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2` → `{"lista":true,"frontend":200,"api":200}`. No sustituye a la prueba en producción.

| Comprobación | Resultado |
|---|---|
| `npm run humo -- https://nexo-s3.vercel.app https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2` (`comprobarPublicacion`: `/catalogo` y `/salud`) | `{"lista":true,"frontend":200,"api":200}` en 5 de 6 pasadas. La primera dio `{"lista":false,"frontend":200,"api":null}` y código 1: la API docente no respondió a tiempo (la misma intermitencia que en local); `/salud` pedido directamente respondió 200 en 0,4 s. |
| Ruta directa `/catalogo` y recarga: carga sin pasar por la portada | 200 las dos veces, «Catálogo» con 18 enlaces a `/heroes/{id}` en el HTML del servidor |
| Rutas directas `/heroes/3` y `/formacion/1` y recarga | 200 las dos veces: «Cobalto» y «Formación · misión 1». También 200 en `/`, `/acerca`, `/equipos`, `/ingresar` y `/coordinacion`; 404 en `/heroes/99999` y `/heroes/abc` («Héroe no encontrado») y en `/no-existe` («Página no encontrada») |
| Iniciar sesión | Pasa: paso 1 de `npm run test:e2e` contra producción (aparece «Salir»), y otra vez en el paso 4 tras recargar (2026-12-09) |
| Crear un equipo, recargar y recuperarlo en `/equipos` (también después de volver a iniciar sesión) | Pasa: pasos 2 a 4 del E2E (reclutar en `/formacion/1`, «Equipo guardado», recargar, volver a ingresar y encontrarlo en `/equipos`) (2026-12-09) |
| Editar y eliminar ese equipo | Pasa: pasos 5 y 6 del E2E (nuevo nombre visible; tras «Sí, eliminar» desaparece de la lista) (2026-12-09) |
| Cuenta coordinadora | Pasa (2026-12-09, a mano): al ingresar, la cabecera muestra el rol «coordinador» y el enlace «Coordinación»; «Publicar misión» mostró la confirmación «Misión publicada» y la misión quedó en `GET /misiones` y `GET /catalogo` (n.º 7). Desde esta corrección, la Campaña la muestra al volver sin recargar (`router.refresh()` tras publicar). |
| Cerrar sesión e intentar escribir: se deniega (pide ingresar, sin guardar nada) | Cerrar sesión pasa (paso 7 del E2E: vuelve a aparecer «Ingresar»). El intento de escribir sin sesión no lo cubre el E2E ni se probó en producción; en local lo cubre `tests/sesion.test.tsx` (sin sesión `/equipos` enlaza a `/ingresar` y un 401 limpia la sesión) (2026-12-09) |

## Rollback

Cómo volver a una versión anterior:

1. Vercel → proyecto → **Deployments**.
2. Elegir el último deployment de producción que funcionaba (se ve su commit) → menú **⋯** → **Promote to Production**. También sirve **Instant Rollback** desde la página del proyecto. Es inmediato: no se vuelve a construir, solo se cambia qué deployment sirve el dominio de producción.
3. Comprobar con la prueba de humo (`npm run humo -- <URL>`).

Cómo restaurar después del rollback: con un rollback, Vercel deja de promover automáticamente los nuevos deploys de `main`. Primero se arregla el fallo en una rama, con su PR y el check en verde, y se fusiona en `main`. Después, en **Deployments**, se promueve el deployment nuevo (**Promote to Production**), o se deshace el rollback con **Undo Rollback**. Si el problema estaba en una variable de entorno, se corrige en **Settings → Environment Variables** y se hace **Redeploy**.

Ensayo de rollback:

| Fecha | Commit al que se volvió | Tiempo | Restaurado a |
|---|---|---|---|
| 2026-12-09, 10:00 (hora de Colombia, UTC−5) | `c955596` (deployment del merge del PR #31), con **Instant Rollback** | Unos 30 s por cambio (Instant Rollback y Promote to Production); las comprobaciones en el navegador, un par de minutos más | `b148119` (merge del PR #32), con **Promote to Production** |

Durante el rollback, en el navegador: `/` y `/catalogo` (18 héroes) cargaron desde el deployment de `c955596`. Después de restaurar con **Promote to Production** sobre `b148119`, la app volvió a cargar.

`npm run humo` contra producción durante el ensayo: el frontend dio 200 solo con `NODE_OPTIONS=--use-system-ca`, porque el antivirus del equipo intercepta TLS y Node no confía en su certificado. La API respondió de forma intermitente desde esa red. Ver [INC-12](incidencias.md).

Publicación automática después del rollback (2026-12-09): tras un Instant Rollback, Vercel deja de asignar a producción los deploys nuevos hasta que se promueve uno. Lo comprobé con el identificador de build de Next que va en el HTML de `/acerca`, distinto en cada build. Antes de fusionar el PR #33, producción servía `deU2wFR-…`. Vercel construyó el merge `7497f25` (success a las 15:22:59 UTC), y a los 5 s el dominio ya servía `RUWqcgeE…` sin promoverlo a mano. El **Promote to Production** de la restauración dejó otra vez activa la publicación automática de `main`.
