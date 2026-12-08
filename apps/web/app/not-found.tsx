import Link from "next/link";

// 404 de la app: rutas que no existen (por ejemplo /mision-secreta) y notFound() fuera de /heroes.
export default function NoEncontrado() {
  return (
    <main className="pagina">
      <p className="kicker">Error 404</p>
      <h1>Página no encontrada</h1>
      <p>Esta dirección no existe en Ciudad Nexo.</p>
      <Link href="/">← Volver a la campaña</Link>
    </main>
  );
}
