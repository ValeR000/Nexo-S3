import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Acerca",
  description: "Qué es NEXO y las reglas para formar un escuadrón.",
};

// Información estática (SSG, paso 16). No pide datos ni lee la petición (cookies, headers, searchParams),
// así que Next.js la genera una sola vez en next build (○ en la salida) y sirve el mismo HTML a todos.
// Si una regla cambia, se cambia aquí y se vuelve a hacer el build.
export default function Acerca() {
  return (
    <main id="contenido" tabIndex={-1} className="pagina">
      <p className="kicker">Central de héroes</p>
      <h1>Acerca de NEXO</h1>
      <p>
        NEXO es la central que coordina a los héroes de Ciudad Nexo. Cada misión tiene un presupuesto, un objetivo de
        potencia y unos roles que el escuadrón debe cubrir. Tu trabajo es elegir a los héroes adecuados.
      </p>
      <h2>Reglas del equipo</h2>
      <ol>
        <li>Un escuadrón tiene como máximo cuatro héroes.</li>
        <li>Un héroe no puede estar dos veces en el mismo escuadrón.</li>
        <li>La suma del coste de los héroes no puede superar el presupuesto de la misión.</li>
        <li>La potencia del equipo debe alcanzar el objetivo de la misión.</li>
        <li>El equipo debe cubrir todos los roles requeridos por la misión.</li>
      </ol>
    </main>
  );
}
