import Link from "next/link";
import { interpretarCatalogo } from "@dominio/catalogo";
import { Pendiente } from "../../components/Pendiente";
import { API_NEXO } from "../../lib/config";
import { cargarCatalogoServidor } from "../../lib/catalogoServidor";
import estilos from "./campana.module.css";

// Campaña: portada y misiones. Componente de servidor (paso 16): carga las misiones con
// cargarCatalogoServidor(API_NEXO) en cada petición (no-store) y las valida con Zod antes de dibujarlas.
// Vive en el grupo de rutas (campana): la carpeta no cambia la URL (sigue siendo /), pero su loading.tsx
// solo envuelve esta página y no a /heroes/[id], que así conserva su 404 real.
export default async function Campana() {
  const { misiones } = interpretarCatalogo(await cargarCatalogoServidor(API_NEXO));
  const primera = misiones.at(0);
  return (
    <main className="pagina">
      <section aria-labelledby="titulo-portada">
        <p className="kicker">Ciudad Nexo / Sector 07</p>
        <h1 id="titulo-portada">Forma tu escuadrón. Protege la ciudad.</h1>
        <p>
          Elige una misión, recluta hasta cuatro héroes sin pasarte del presupuesto y reúne la potencia que pide el
          objetivo.
        </p>
        {primera && (
          <Link href={`/formacion/${primera.id}`} className="boton-primario">
            Empezar con «{primera.nombre}»
          </Link>
        )}
        <Pendiente pasos={[25, 33]} titulo="Imagen de la portada">
          Agrega la imagen de Ciudad Nexo con next/image (prioridad y tamaños declarados). El texto y el botón hacia la
          primera misión ya están (paso 16).
        </Pendiente>
      </section>

      <section aria-labelledby="titulo-misiones">
        <h2 id="titulo-misiones">Misiones</h2>
        <ul className={estilos.misiones}>
          {misiones.map((mision) => (
            <li key={mision.id}>
              <article aria-labelledby={`mision-${mision.id}`}>
                <h3 id={`mision-${mision.id}`}>
                  <Link href={`/formacion/${mision.id}`}>{mision.nombre}</Link>
                </h3>
                <dl>
                  <dt>Presupuesto</dt>
                  <dd>{mision.presupuesto} créditos</dd>
                  <dt>Objetivo</dt>
                  <dd>{mision.objetivo} de potencia</dd>
                  <dt>Roles requeridos</dt>
                  <dd>{mision.rolesRequeridos.join(", ")}</dd>
                </dl>
              </article>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
