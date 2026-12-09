// Next.js envuelve /catalogo en un <Suspense> con este contenido mientras el servidor pide los héroes a la API.
// Va aquí y no en app/: un loading.tsx en la raíz envolvería también /heroes/[id] y, como el streaming ya
// habría empezado, notFound() respondería con HTTP 200 en lugar de 404.
export default function Cargando() {
  return (
    <main id="contenido" tabIndex={-1} className="pagina">
      <p role="status">Cargando héroes…</p>
    </main>
  );
}
