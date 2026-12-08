export type Heroe = {
  id: number;
  nombre: string;
  rol: string;
  coste: number;
  fuerza: number;
  inteligencia: number;
  velocidad: number;
  arte?: { retrato: string; columna: number; fila: number; columnas: number; filas: number };
};

// Equipo guardado en la API v2 (respuesta de POST /equipos, contrato OpenAPI «Equipo»).
export type Equipo = {
  id: number;
  usuarioId: number;
  nombre: string;
  integrantes: number[];
  coste: number;
  potencia: number;
  roles: string[];
};

// Asignación de un equipo a una misión en la API v2 (contrato OpenAPI «Asignacion»).
export type Asignacion = {
  id: number;
  usuarioId: number;
  equipoId: number;
  misionId: number;
};

export type Mision = {
  id: number;
  nombre: string;
  presupuesto: number;
  objetivo: number;
  rolesRequeridos: string[];
};
