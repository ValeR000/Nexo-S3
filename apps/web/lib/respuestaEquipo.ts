export type Equipo = {
  id: number;
  usuarioId: number;
  nombre: string;
  integrantes: number[];
  coste: number;
  potencia: number;
  roles: string[];
};

function esEnteroPositivo(valor: unknown): valor is number {
  return typeof valor === "number" && Number.isInteger(valor) && valor > 0;
}

function esNoNegativo(valor: unknown): valor is number {
  return typeof valor === "number" && Number.isFinite(valor) && valor >= 0;
}

export function esEquipo(valor: unknown): valor is Equipo {
  if (typeof valor !== "object" || valor === null) return false;
  return (
    "id" in valor && esEnteroPositivo(valor.id) &&
    "usuarioId" in valor && esEnteroPositivo(valor.usuarioId) &&
    "nombre" in valor && typeof valor.nombre === "string" &&
    "integrantes" in valor && Array.isArray(valor.integrantes) && valor.integrantes.every(esEnteroPositivo) &&
    "coste" in valor && esNoNegativo(valor.coste) &&
    "potencia" in valor && esNoNegativo(valor.potencia) &&
    "roles" in valor && Array.isArray(valor.roles) && valor.roles.every((rol) => typeof rol === "string")
  );
}

export function interpretarEquipo(valor: unknown): {ok:true; equipo:Equipo} | {ok:false; error:string} {
  if (esEquipo(valor)) return { ok: true, equipo: valor };
  return { ok: false, error: "Respuesta inválida" };
}
