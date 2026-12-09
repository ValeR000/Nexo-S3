import type { Mision } from "@dominio/tipos";
import estilos from "./MisionesCampana.module.css";

// Rediseño: condiciones de una misión (integrantes, presupuesto y potencia) como en el expediente de la referencia.
// Los datos salen del catálogo; los límites de 2 a 4 integrantes son los del formulario «Guardar equipo».
export function CondicionesMision({ mision }: { mision: Mision }) {
  return (
    <dl className={estilos.condiciones}>
      <div>
        <dt>Integrantes</dt>
        <dd>
          <strong>2–4 héroes</strong>
          <span>Sin repetir personajes</span>
        </dd>
      </div>
      <div>
        <dt>Presupuesto máximo</dt>
        <dd>
          <strong>{mision.presupuesto} créditos</strong>
          <span>Suma del coste del equipo</span>
        </dd>
      </div>
      <div>
        <dt>Potencia mínima</dt>
        <dd>
          <strong>{mision.objetivo} puntos</strong>
          <span>Potencia combinada</span>
        </dd>
      </div>
    </dl>
  );
}
