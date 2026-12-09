import type { Metadata } from "next";
import type { Lugar } from "@dominio/esquemas";
import { FormularioMision } from "../../components/FormularioMision";
import { RequiereSesion } from "../../components/RequiereSesion";
import { listarLugares } from "../../lib/misiones";

export const metadata: Metadata = { title: "Coordinación" };

// Vista de coordinación. La cabecera solo enlaza aquí si el rol es coordinador y RequiereSesion (paso 19)
// muestra «Acceso solo para coordinación» a un operador. Aun así el operador puede intentar publicar: la API
// verifica el permiso y responde 403, que el formulario muestra como «Acceso denegado» (paso 20).
// Los lugares son públicos y se cargan en el servidor para el <select> del formulario.
export default async function Coordinacion() {
  let lugares: Lugar[] = [];
  try {
    lugares = await listarLugares();
  } catch {
    // El formulario avisa que no hay lugares; publicar sin lugar no pasa la validación.
  }
  return (
    <main id="contenido" tabIndex={-1} className="pagina">
      <p className="kicker">Vista de coordinación</p>
      <h1>Publicar misión</h1>
      <RequiereSesion
        rol="coordinador"
        sinPermiso="Acceso solo para coordinación"
        intento="Intentar publicar igualmente (la API decide)"
      >
        <FormularioMision lugares={lugares} />
      </RequiereSesion>
    </main>
  );
}
