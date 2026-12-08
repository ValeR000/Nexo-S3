"use client";

import { useId, useState, type ChangeEvent, type FormEvent } from "react";
import { interpretarImportacion, type Descartado } from "@dominio/importarEquipo";
import type { Heroe } from "@dominio/tipos";
import { useEquipo } from "../context/equipo";

type Props = {
  // Catálogo validado en el servidor: solo se cargan ids que existan aquí.
  heroes: Heroe[];
};

type Resultado =
  | { tipo: "ninguno" }
  | { tipo: "error"; mensaje: string }
  | { tipo: "listo"; nombres: string[]; descartados: Descartado[] };

// «Importar equipo» (paso 26): carga en el planificador una selección traída de fuera, pegada como JSON o en un
// archivo .json con { "integrantes": [...] }. Los ids pasan por normalizarIds (dentro de interpretarImportacion)
// y se avisa de cada valor descartado y por qué. Reemplaza el equipo actual con «vaciar» + «añadir», así que el
// equipoReducer sigue imponiendo sus reglas. El formulario «Guardar equipo» no cambia: valida con Zod y muestra
// sus propios errores; normalizarIds no se usa para esconderlos.
export function ImportarEquipo({ heroes }: Props) {
  const { despachar } = useEquipo();
  const [texto, setTexto] = useState("");
  const [resultado, setResultado] = useState<Resultado>({ tipo: "ninguno" });
  const idAyuda = useId();

  function importar(contenido: string) {
    const interpretado = interpretarImportacion(
      contenido,
      heroes.map((heroe) => heroe.id),
    );
    if (!interpretado.ok) {
      setResultado({ tipo: "error", mensaje: interpretado.error });
      return;
    }
    // Sin ningún id utilizable no se toca el equipo que ya había.
    if (interpretado.ids.length > 0) {
      despachar({ tipo: "vaciar" });
      interpretado.ids.forEach((id) => despachar({ tipo: "añadir", id }));
    }
    const nombres = interpretado.ids.flatMap((id) => heroes.find((heroe) => heroe.id === id)?.nombre ?? []);
    setResultado({ tipo: "listo", nombres, descartados: interpretado.descartados });
  }

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    importar(texto);
  }

  async function elegirArchivo(evento: ChangeEvent<HTMLInputElement>) {
    const archivo = evento.target.files?.[0];
    if (!archivo) return;
    try {
      importar(await archivo.text());
    } catch {
      setResultado({ tipo: "error", mensaje: "No se pudo leer el archivo." });
    } finally {
      // Permite volver a elegir el mismo archivo después de corregirlo.
      evento.target.value = "";
    }
  }

  return (
    <section aria-labelledby="titulo-importar">
      <h2 id="titulo-importar">Importar equipo</h2>
      <p id={idAyuda}>
        Pega un JSON como <code>{'{ "integrantes": [1, 5, 9] }'}</code> o elige un archivo .json. Reemplaza el equipo
        del planificador (máximo 4 héroes del catálogo).
      </p>
      <form onSubmit={enviar}>
        <label>
          JSON de la selección
          <textarea
            value={texto}
            onChange={(evento) => setTexto(evento.target.value)}
            rows={3}
            aria-describedby={idAyuda}
          />
        </label>
        <button type="submit">Importar equipo</button>
      </form>
      <label>
        O elige un archivo .json <input type="file" accept=".json,application/json" onChange={elegirArchivo} />
      </label>

      {resultado.tipo === "error" && <p role="alert">No se importó nada. {resultado.mensaje}</p>}
      {resultado.tipo === "listo" && (
        <div role="status">
          <p>
            {resultado.nombres.length === 0
              ? "No se cargó ningún héroe: ningún id era válido. El equipo no cambió."
              : `Cargados en el planificador: ${resultado.nombres.join(", ")}.`}
          </p>
          {resultado.descartados.length > 0 && (
            <>
              <p>Descartados:</p>
              <ul>
                {resultado.descartados.map((descartado, indice) => (
                  <li key={indice}>
                    {descartado.valor}: {descartado.motivo}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </section>
  );
}
