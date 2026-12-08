import { Pendiente } from "../../components/Pendiente";
import { RequiereSesion } from "../../components/RequiereSesion";

// Vista de coordinación. La cabecera solo enlaza aquí si el rol es coordinador y RequiereSesion (paso 19)
// muestra «Acceso solo para coordinación» a un operador; aun así la API verifica el permiso: un operador que
// envíe POST /misiones recibe 403.
export default function Coordinacion() {
  return (
    <main className="pagina">
      <p className="kicker">Vista de coordinación</p>
      <h1>Publicar misión</h1>
      <RequiereSesion rol="coordinador" sinPermiso="Acceso solo para coordinación">
        <Pendiente pasos={[20]} titulo="Formulario de nueva misión">
          Pide nombre, lugar, presupuesto (1 a 1000), objetivo (1 a 400) y roles requeridos sin repetir. Envía POST
          /misiones con el token. Un 201 muestra la misión creada; un 403 muestra acceso denegado; un 400 muestra los
          errores de cada campo. La vista ya está restringida al rol coordinador (paso 19).
        </Pendiente>
      </RequiereSesion>
    </main>
  );
}
