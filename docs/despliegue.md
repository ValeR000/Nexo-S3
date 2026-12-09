# Despliegue en producción

Solo se publica el frontend (`apps/web`). La API, la base de datos y la autenticación del servidor son de la docente y ya están publicadas.

## Proveedor y URL

| Dato | Valor |
|---|---|
| Proveedor | Vercel (plan gratuito, HTTPS incluido) |
| URL de producción (HTTPS) | _pendiente_ |
| Rama que se despliega | `main`. Solo recibe código con el check «Calidad / verificar» en verde; ver [docs/ci.md](ci.md). |
| Commit publicado | _pendiente_ |
| Fecha de publicación | _pendiente_ |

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

Se hace en una ventana privada con la URL de producción. Resultado: _pendiente_.

Antes de publicar (local, 2026-12-09): con la app construida desde main y `next start`, `npm run humo -- http://localhost:3456 https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2` → `{"lista":true,"frontend":200,"api":200}`. No sustituye a la prueba en producción.

| Comprobación | Resultado |
|---|---|
| `npm run humo -- <URL de Vercel> https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2` (`comprobarPublicacion`: `/catalogo` y `/salud`) | _pendiente_ |
| Ruta directa `/catalogo` y recarga: carga sin pasar por la portada | _pendiente_ |
| Rutas directas `/heroes/3` y `/formacion/1` y recarga | _pendiente_ |
| Iniciar sesión | _pendiente_ |
| Crear un equipo, recargar y recuperarlo en `/equipos` (también después de volver a iniciar sesión) | _pendiente_ |
| Editar y eliminar ese equipo | _pendiente_ |
| Cerrar sesión e intentar escribir: se deniega (pide ingresar, sin guardar nada) | _pendiente_ |

## Rollback

Cómo volver a una versión anterior:

1. Vercel → proyecto → **Deployments**.
2. Elegir el último deployment de producción que funcionaba (se ve su commit) → menú **⋯** → **Promote to Production**. También sirve **Instant Rollback** desde la página del proyecto. Es inmediato: no se vuelve a construir, solo se cambia qué deployment sirve el dominio de producción.
3. Comprobar con la prueba de humo (`npm run humo -- <URL>`).

Cómo restaurar después del rollback: con un rollback, Vercel deja de promover automáticamente los nuevos deploys de `main`. Primero se arregla el fallo en una rama, con su PR y el check en verde, y se fusiona en `main`. Después, en **Deployments**, se promueve el deployment nuevo (**Promote to Production**), o se deshace el rollback con **Undo Rollback**. Si el problema estaba en una variable de entorno, se corrige en **Settings → Environment Variables** y se hace **Redeploy**.

Ensayo de rollback:

| Fecha | Commit al que se volvió | Tiempo | Restaurado a |
|---|---|---|---|
| _pendiente_ | _pendiente_ | _pendiente_ | _pendiente_ |
