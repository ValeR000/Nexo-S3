import { interpretarCatalogo } from "@dominio/catalogo";
import { MisEquipos } from "../../components/MisEquipos";
import { RequiereSesion } from "../../components/RequiereSesion";
import { cargarCatalogoServidor } from "../../lib/catalogoServidor";
import { API_NEXO } from "../../lib/config";

// Equipos y asignaciones guardados en la API (paso 18). La página es de servidor y solo carga las misiones
// públicas (para mostrar su nombre y elegirlas al modificar una asignación). Todo lo que necesita sesión va en
// MisEquipos, un componente cliente que lee el token con useToken(). Paso 19: RequiereSesion solo lo monta con
// sesión (sin ella ofrece ingresar) y un 401 de la API limpia la sesión y lleva al login.
export default async function PaginaMisEquipos() {
  const { misiones } = interpretarCatalogo(await cargarCatalogoServidor(API_NEXO));
  return (
    <main className="pagina">
      <p className="kicker">Operaciones guardadas</p>
      <h1>Mis equipos</h1>
      <RequiereSesion>
        <MisEquipos misiones={misiones} />
      </RequiereSesion>
    </main>
  );
}
