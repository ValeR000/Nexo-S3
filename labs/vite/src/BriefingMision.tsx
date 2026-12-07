import type { Heroe, Mision } from "@dominio/tipos";
import { cubreRoles } from "@dominio/resumir";

// Se carga con React.lazy solo cuando el usuario pulsa "Ver briefing" (chunk JS aparte).
export function BriefingMision({ mision, equipo }: { mision: Mision; equipo: Heroe[] }) {
  const { nombre, presupuesto, objetivo, rolesRequeridos } = mision;
  const cubre = cubreRoles(equipo, rolesRequeridos);
  return (
    <section aria-labelledby="titulo-briefing">
      <h3 id="titulo-briefing">Briefing: {nombre}</h3>
      <ul>
        <li>Presupuesto: {presupuesto} créditos</li>
        <li>Objetivo de potencia: {objetivo}</li>
        <li>Roles requeridos: {rolesRequeridos.join(", ")}</li>
      </ul>
      <p>
        {cubre ? "✔ Tu equipo cubre todos los roles de esta misión" : "✘ Tu equipo todavía no cubre todos los roles"}
      </p>
    </section>
  );
}

export default BriefingMision;
