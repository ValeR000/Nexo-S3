import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { interpretarCatalogo } from "@dominio/catalogo";
import { API_NEXO } from "../../lib/config";
import { cargarCatalogoServidor } from "../../lib/catalogoServidor";
import estilos from "./campana.module.css";

export const metadata: Metadata = { title: "Campaña" };

// Campaña: portada y misiones. Componente de servidor (paso 16): carga las misiones con
// cargarCatalogoServidor(API_NEXO) en cada petición (no-store) y las valida con Zod antes de dibujarlas.
// Vive en el grupo de rutas (campana): la carpeta no cambia la URL (sigue siendo /), pero su loading.tsx
// solo envuelve esta página y no a /heroes/[id], que así conserva su 404 real.
export default async function Campana() {
  const { misiones } = interpretarCatalogo(await cargarCatalogoServidor(API_NEXO));
  const primera = misiones.at(0);
  return (
    <main id="contenido" tabIndex={-1} className="pagina">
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
        {/* Paso 25: imagen de portada con next/image. La API no publica una imagen de la ciudad: se usa el atlas
            de cuerpos completos (el escuadrón). Es la imagen más grande de la portada y la candidata a LCP: se
            precarga con prioridad alta y sin lazy loading. width/height reservan el hueco (sin saltos) y sizes
            le dice al navegador que ocupa el ancho de .pagina (90 % de la ventana, hasta 1296 px). */}
        <Image
          className={estilos.portada}
          src="https://frontend-ucaldas-yanethm.fly.dev/imagenes/nexo/cuerpos-completos.png"
          alt="Los dieciocho héroes de Ciudad Nexo, de cuerpo entero, con su equipo de misión"
          width={1536}
          height={1024}
          sizes="(max-width: 1440px) 90vw, 1296px"
          preload
          loading="eager"
          fetchPriority="high"
        />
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
