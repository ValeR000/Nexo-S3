"use client";

import { useEffect } from "react";

type Props = {
  error: unknown;
  retry: () => void;
};

// Límite de error de la app (componente cliente). Recoge los fallos de las páginas, por ejemplo
// si la API no responde o devuelve datos que no cumplen el esquema Zod. «Reintentar» vuelve a
// pedir los datos y a renderizar el segmento sin recargar toda la página.
// En producción Next.js no envía al navegador el mensaje de un error de servidor, solo un digest.
export default function ErrorApp({ error, retry }: Props) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  // WCAG 2.4.2: un componente cliente no puede exportar metadata. Se pone el título al montar; un <title> en el
  // JSX quedaría junto al que Next ya escribió con la metadata de la ruta (dos <title> en el <head>).
  useEffect(() => {
    document.title = "Error al cargar · NEXO";
  }, []);
  const digest = error instanceof Error && "digest" in error ? String(error.digest) : null;
  return (
    <main id="contenido" tabIndex={-1} className="pagina">
      <div role="alert">
        <h1>No se pudo cargar esta página</h1>
        <p>La API docente no respondió como se esperaba. Revisa tu conexión e inténtalo de nuevo.</p>
        {digest && <p>Código del error: {digest}</p>}
      </div>
      <button type="button" className="boton-primario" onClick={() => retry()}>
        Reintentar
      </button>
    </main>
  );
}
