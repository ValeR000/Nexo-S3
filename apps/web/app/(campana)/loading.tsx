// Mientras el servidor pide las misiones, Next.js muestra esto dentro de un <Suspense>.
// Va en el grupo (campana) y no en app/: un loading.tsx en la raíz envolvería también /heroes/[id] y,
// como el streaming ya habría empezado, notFound() respondería con HTTP 200 en lugar de 404.
export default function CargandoCampana() {
  return (
    <main id="contenido" tabIndex={-1} className="pagina">
      <p role="status">Cargando misiones…</p>
    </main>
  );
}
