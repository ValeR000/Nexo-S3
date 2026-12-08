import { describe, expect, it } from "vitest";
import { equipoSchema, leerFormulario } from "../apps/web/lib/formulario";
import { esquemaCamposEquipo, esquemaGuardarEquipo, esquemaIntegrantesTexto } from "../apps/web/lib/formularioEquipo";
import { esquemaCredenciales, esquemaMisionEntrada, revisarContraMision } from "@dominio/formularios";
import type { Heroe } from "@dominio/tipos";

// Paso 20: esquemas de los formularios. equipoSchema y leerFormulario son el código aprobado (lib/formulario.ts).

const mensajes = (resultado: { success: boolean; error?: { issues: { message: string }[] } }) =>
  resultado.error?.issues.map((issue) => issue.message) ?? [];

describe("equipoSchema (código aprobado)", () => {
  it("recorta el nombre con trim", () => {
    const resultado = equipoSchema.safeParse({ nombre: "  Alfa  ", integrantes: [1, 2] });
    expect(resultado).toEqual({ success: true, data: { nombre: "Alfa", integrantes: [1, 2] } });
  });

  it("límites del nombre: 3 a 60 caracteres después de recortar", () => {
    expect(mensajes(equipoSchema.safeParse({ nombre: "  ab ", integrantes: [1, 2] }))).toEqual([
      "El nombre debe tener al menos 3 caracteres",
    ]);
    expect(equipoSchema.safeParse({ nombre: "abc", integrantes: [1, 2] }).success).toBe(true);
    expect(equipoSchema.safeParse({ nombre: "a".repeat(60), integrantes: [1, 2] }).success).toBe(true);
    expect(mensajes(equipoSchema.safeParse({ nombre: "a".repeat(61), integrantes: [1, 2] }))).toEqual([
      "El nombre no puede pasar de 60 caracteres",
    ]);
  });

  it("límites de integrantes: de 2 a 4", () => {
    expect(mensajes(equipoSchema.safeParse({ nombre: "Alfa", integrantes: [1] }))).toEqual(["Elige al menos 2 héroes"]);
    expect(equipoSchema.safeParse({ nombre: "Alfa", integrantes: [1, 2, 3, 4] }).success).toBe(true);
    expect(mensajes(equipoSchema.safeParse({ nombre: "Alfa", integrantes: [1, 2, 3, 4, 5] }))).toEqual([
      "Elige como máximo 4 héroes",
    ]);
  });

  it("rechaza IDs repetidos", () => {
    expect(mensajes(equipoSchema.safeParse({ nombre: "Alfa", integrantes: [3, 3] }))).toEqual([
      "Los integrantes deben ser distintos",
    ]);
  });

  it("rechaza IDs decimales, cero y negativos", () => {
    expect(equipoSchema.safeParse({ nombre: "Alfa", integrantes: [1.5, 2] }).success).toBe(false);
    expect(equipoSchema.safeParse({ nombre: "Alfa", integrantes: [0, 2] }).success).toBe(false);
    expect(equipoSchema.safeParse({ nombre: "Alfa", integrantes: [-1, 2] }).success).toBe(false);
  });

  it("vacío: nombre en blanco e integrantes vacíos dan un error por campo", () => {
    const resultado = equipoSchema.safeParse({ nombre: "   ", integrantes: [] });
    expect(resultado.success).toBe(false);
    expect(resultado.error?.issues.map((issue) => issue.path[0])).toEqual(["nombre", "integrantes"]);
  });
});

describe("leerFormulario (código aprobado)", () => {
  it("lee el nombre recortado y convierte los IDs de FormData a números", () => {
    const form = new FormData();
    form.set("nombre", "  Escuadrón Alfa ");
    form.append("integrantes", "1");
    form.append("integrantes", "7");
    expect(leerFormulario(form)).toEqual({ success: true, data: { nombre: "Escuadrón Alfa", integrantes: [1, 7] } });
  });

  it('sin nombre usa "" y un ID que no es número no pasa', () => {
    const form = new FormData();
    form.append("integrantes", "abc");
    form.append("integrantes", "2");
    const resultado = leerFormulario(form);
    expect(resultado.success).toBe(false);
    expect(resultado.error?.issues.map((issue) => issue.path.join("."))).toEqual(["nombre", "integrantes.0"]);
  });

  it("IDs repetidos en FormData se rechazan", () => {
    const form = new FormData();
    form.set("nombre", "Alfa");
    form.append("integrantes", "4");
    form.append("integrantes", "4");
    expect(mensajes(leerFormulario(form))).toEqual(["Los integrantes deben ser distintos"]);
  });
});

const heroe = (id: number, rol: string, coste: number): Heroe => ({
  id,
  nombre: `Héroe ${id}`,
  rol,
  coste,
  fuerza: 50,
  inteligencia: 50,
  velocidad: 50,
});
const heroes = [
  heroe(1, "Vanguardia", 18),
  heroe(2, "Control", 25),
  heroe(3, "Soporte", 32),
  heroe(4, "Vanguardia", 90),
];
const mision = { id: 1, nombre: "Apagón", presupuesto: 100, objetivo: 180, rolesRequeridos: ["Vanguardia", "Control"] };

describe("revisarContraMision (resumirEquipo y cubreRoles)", () => {
  it("un equipo dentro del presupuesto y con los roles no tiene problemas", () => {
    expect(revisarContraMision(heroes, [1, 2], mision)).toEqual({});
  });

  it("informa el coste que supera el presupuesto y los roles que faltan", () => {
    expect(revisarContraMision(heroes, [3, 4], mision)).toEqual({
      presupuesto: "El coste del equipo (122 créditos) supera el presupuesto de la misión (100).",
      roles: "Faltan roles requeridos por la misión: Control.",
    });
  });
});

describe("esquemas del formulario de equipo (sobre equipoSchema)", () => {
  it("campos dinámicos: { id } de texto → números; un campo vacío pide elegir un héroe", () => {
    expect(esquemaCamposEquipo.parse({ nombre: " Alfa ", integrantes: [{ id: "1" }, { id: "2" }] })).toEqual({
      nombre: "Alfa",
      integrantes: [1, 2],
    });
    const vacio = esquemaCamposEquipo.safeParse({ nombre: "Alfa", integrantes: [{ id: "1" }, { id: "" }] });
    expect(vacio.error?.issues).toMatchObject([{ path: ["integrantes", 1, "id"], message: "Elige un héroe" }]);
  });

  it("con la misión, presupuesto y roles van en el campo integrantes", () => {
    const resultado = esquemaGuardarEquipo(heroes, mision).safeParse({
      nombre: "Caro",
      integrantes: [{ id: "3" }, { id: "4" }],
    });
    expect(resultado.error?.issues).toMatchObject([
      { path: ["integrantes"], message: expect.stringMatching(/supera el presupuesto.*Faltan roles/) },
    ]);
    const sinMision = esquemaGuardarEquipo(heroes, undefined).safeParse({
      nombre: "Caro",
      integrantes: [{ id: "3" }, { id: "4" }],
    });
    expect(sinMision.success).toBe(true);
  });

  it("edición: «1, 2, 3» se convierte con las mismas reglas", () => {
    expect(esquemaIntegrantesTexto.parse({ integrantes: " 1, 2 ,3" })).toEqual({ integrantes: [1, 2, 3] });
    expect(mensajes(esquemaIntegrantesTexto.safeParse({ integrantes: "1, 1" }))).toEqual([
      "Los integrantes deben ser distintos",
    ]);
    expect(mensajes(esquemaIntegrantesTexto.safeParse({ integrantes: "1, x" }))).toEqual([
      "Escribe IDs de héroes (enteros positivos) separados por comas",
    ]);
  });
});

describe("esquemaCredenciales y esquemaMisionEntrada (openapi)", () => {
  it("credenciales: patrón del alias y largo de la clave", () => {
    expect(esquemaCredenciales.safeParse({ usuario: "op_demo-1", clave: "0123456789" }).success).toBe(true);
    expect(mensajes(esquemaCredenciales.safeParse({ usuario: "Op Demo", clave: "corta" }))).toEqual([
      "El alias lleva de 3 a 40 caracteres: minúsculas sin tildes, números, - o _",
      "La clave debe tener al menos 10 caracteres",
    ]);
  });

  it("misión: límites de presupuesto y objetivo, enteros, lugar y roles", () => {
    const valida = { nombre: "Rescate", lugarId: 1, presupuesto: 100, objetivo: 180, rolesRequeridos: ["Control"] };
    expect(esquemaMisionEntrada.safeParse(valida).success).toBe(true);
    const mala = esquemaMisionEntrada.safeParse({
      nombre: "ab",
      lugarId: Number.NaN,
      presupuesto: 1001,
      objetivo: 2.5,
      rolesRequeridos: [],
    });
    expect(mala.error?.issues.map((issue) => [issue.path.join("."), issue.message])).toEqual([
      ["nombre", "El nombre debe tener al menos 3 caracteres"],
      ["lugarId", "Elige un lugar"],
      ["presupuesto", "Máximo 1000"],
      ["objetivo", "El objetivo debe ser un número entero"],
      ["rolesRequeridos", "Elige al menos un rol"],
    ]);
    expect(mensajes(esquemaMisionEntrada.safeParse({ ...valida, rolesRequeridos: ["Control", "Control"] }))).toEqual([
      "Los roles no se pueden repetir",
    ]);
  });
});
