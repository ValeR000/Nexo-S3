import { describe, expect, it } from "vitest";
import { revisarEntrega, type Evidencia } from "../packages/dominio/revisarEntrega";
import { armarEvidencias, leerSecciones, primerSimbolo, rutasCitadas, TEMAS } from "../scripts/evidencias";

const completa = (paso: number): Evidencia => ({
  paso,
  ruta: `packages/dominio/tema${paso}.ts`,
  simbolo: `simbolo${paso}`,
  prueba: `tests/tema${paso}.test.ts`,
});
const VEINTINUEVE = Array.from({ length: 29 }, (_, indice) => completa(indice + 1));

describe("revisarEntrega (código aprobado)", () => {
  it("29 evidencias completas, una por paso → lista true y sin faltantes", () => {
    expect(revisarEntrega(VEINTINUEVE)).toEqual({ lista: true, faltantes: [] });
  });

  it("el orden de las evidencias no importa", () => {
    expect(revisarEntrega([...VEINTINUEVE].reverse())).toEqual({ lista: true, faltantes: [] });
  });

  it("faltan pasos → lista false con los pasos que faltan, en orden", () => {
    const sinAlgunos = VEINTINUEVE.filter((evidencia) => ![3, 17, 29].includes(evidencia.paso));
    expect(revisarEntrega(sinAlgunos)).toEqual({ lista: false, faltantes: [3, 17, 29] });
  });

  it("sin evidencias → faltan los 29", () => {
    const resultado = revisarEntrega([]);
    expect(resultado.lista).toBe(false);
    expect(resultado.faltantes).toEqual(Array.from({ length: 29 }, (_, indice) => indice + 1));
  });

  it.each(["ruta", "simbolo", "prueba"] as const)("campo %s vacío o solo con espacios → ese paso falta", (campo) => {
    const conVacio = VEINTINUEVE.map((evidencia) => (evidencia.paso === 5 ? { ...evidencia, [campo]: "" } : evidencia));
    expect(revisarEntrega(conVacio)).toEqual({ lista: false, faltantes: [5] });
    const conEspacios = VEINTINUEVE.map((evidencia) =>
      evidencia.paso === 6 ? { ...evidencia, [campo]: "   \n\t" } : evidencia,
    );
    expect(revisarEntrega(conEspacios)).toEqual({ lista: false, faltantes: [6] });
  });

  it("un paso duplicado falta aunque las dos copias estén completas", () => {
    expect(revisarEntrega([...VEINTINUEVE, completa(12)])).toEqual({ lista: false, faltantes: [12] });
  });

  it("duplicado con una copia vacía: sigue faltando (no basta con que una esté completa)", () => {
    expect(revisarEntrega([...VEINTINUEVE, { ...completa(8), prueba: "" }])).toEqual({ lista: false, faltantes: [8] });
  });

  it("pasos fuera de rango o no enteros se ignoran: no completan nada ni cuentan como duplicado", () => {
    const fuera = [0, -1, 30, 2.5, Number.NaN, Number.POSITIVE_INFINITY].map((paso) => ({ ...completa(1), paso }));
    expect(revisarEntrega([...VEINTINUEVE, ...fuera])).toEqual({ lista: true, faltantes: [] });
    const sinElUno = VEINTINUEVE.filter((evidencia) => evidencia.paso !== 1);
    expect(revisarEntrega([...sinElUno, ...fuera])).toEqual({ lista: false, faltantes: [1] });
  });
});

describe("lectura de docs/evidencias.md (scripts/evidencias.ts)", () => {
  // Cada sección se titula «## <número> · <tema>»; el número sale de TEMAS.
  const numeroDe = (titulo: string) => TEMAS.find((tema) => tema.titulo === titulo)?.numero ?? "?";
  const seccion = (titulo: string, donde: string, prueba = "- `tests/a.test.ts` pasa.") =>
    [
      `## ${numeroDe(titulo)} · ${titulo}`,
      "",
      "- **Requisito:** algo.",
      "- **Dónde:**",
      donde,
      "- **Cómo se comprueba:**",
      prueba,
      "- **Explicación:**",
      "Porque sí.",
      "- **Decisión propia:** Una.",
      "- **Commit:** abc1234",
      "",
    ].join("\n");
  const existe = (ruta: string) => ["packages/dominio/filtrar.ts", "tests/a.test.ts"].includes(ruta);

  it("hay 29 temas, numerados 3.1…3.9, 4.1…4.6, 5.1…5.8 y 6.1…6.6", () => {
    expect(TEMAS).toHaveLength(29);
    expect(TEMAS.map((tema) => tema.numero).join(" ")).toBe(
      "3.1 3.2 3.3 3.4 3.5 3.6 3.7 3.8 3.9 4.1 4.2 4.3 4.4 4.5 4.6 5.1 5.2 5.3 5.4 5.5 5.6 5.7 5.8 " +
        "6.1 6.2 6.3 6.4 6.5 6.6",
    );
  });

  it("lee los campos de cada sección, incluidas las líneas que siguen al título del campo", () => {
    const [leida] = leerSecciones(seccion("Spread y rest", "  - `packages/dominio/filtrar.ts` → `filtrarHeroes`"));
    expect(leida.titulo).toBe("3.4 · Spread y rest");
    expect(leida.campos["Dónde"]).toContain("`filtrarHeroes`");
    expect(leida.campos.Commit).toBe("abc1234");
  });

  it("arma la evidencia con el número de tema como paso, la primera ruta que existe y el símbolo tras →", () => {
    const texto = seccion("Spread y rest", "  - `packages/dominio/filtrar.ts` → `filtrarHeroes` y `otro`");
    const { evidencias, problemas } = armarEvidencias(texto, existe);
    expect(evidencias).toEqual([
      { paso: 4, ruta: "packages/dominio/filtrar.ts", simbolo: "filtrarHeroes", prueba: "- `tests/a.test.ts` pasa." },
    ]);
    expect(problemas).toEqual([]);
  });

  it("solo reconoce el título «número · tema»: el formato antiguo o un número equivocado no cuentan", () => {
    const valida = seccion("Spread y rest", "  - `packages/dominio/filtrar.ts` → `filtrarHeroes`");
    const antigua = valida.replace("## 3.4 · ", "## Módulo 3 · ");
    const otroNumero = valida.replace("## 3.4 · ", "## 3.5 · ");
    expect(armarEvidencias(valida, existe).evidencias).toHaveLength(1);
    expect(armarEvidencias(antigua, existe).evidencias).toEqual([]);
    expect(armarEvidencias(otroNumero, existe).evidencias).toEqual([]);
  });

  it("una ruta que no existe deja la evidencia sin ruta y se anota como problema", () => {
    const texto = seccion("Spread y rest", "  - `labs/vite/src/Viejo.tsx` → `Viejo`");
    const { evidencias, problemas } = armarEvidencias(texto, existe);
    expect(evidencias[0].ruta).toBe("");
    expect(problemas.map((problema) => problema.detalle)).toContain(
      "ruta citada que no existe: labs/vite/src/Viejo.tsx",
    );
    expect(revisarEntrega(evidencias).faltantes).toContain(4);
  });

  it("una sección de plantilla vacía queda incompleta y anota cada campo que falta", () => {
    const vacia = "## 6.4 · Despliegue en producción\n\n- **Requisito:**\n- **Commit:**\n";
    const { evidencias, problemas } = armarEvidencias(vacia, existe);
    expect(evidencias).toEqual([{ paso: 27, ruta: "", simbolo: "", prueba: "" }]);
    expect(problemas).toHaveLength(6);
  });

  it("rutasCitadas ignora paquetes npm, tipos MIME, código, salidas de build y extensiones sueltas", () => {
    const texto =
      "`@testing-library/react` `next/image` `application/wasm` `getByLabel(/alias/i)` `dist/assets/a.js` " +
      "`.wasm` `apps/web/lib/http.ts` `package.json` `npm run build`";
    expect(rutasCitadas(texto)).toEqual(["apps/web/lib/http.ts", "package.json"]);
  });

  it("primerSimbolo toma solo el símbolo justo después de la flecha", () => {
    expect(primerSimbolo("`a.ts` → `uno`, `dos`")).toBe("uno");
    expect(primerSimbolo("`a.ts` → job `uno`")).toBe("");
  });
});
