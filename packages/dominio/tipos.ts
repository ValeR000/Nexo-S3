export type Heroe = {
  id: number;
  nombre: string;
  rol: string;
  coste: number;
  fuerza: number;
  inteligencia: number;
  velocidad: number;
  // Poder («Energía», «Gravedad»…) y descripción: los trae la API v2 y el rediseño los muestra.
  poder?: string;
  descripcion?: string;
  // cuerpoCompleto: atlas de cuerpos enteros con la misma rejilla que el de retratos (rediseño visual).
  arte?: { retrato: string; cuerpoCompleto?: string; columna: number; fila: number; columnas: number; filas: number };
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
  // Las misiones del catálogo los traen; las publicadas por coordinación (POST /misiones) no.
  riesgo?: string;
  descripcion?: string;
};

// Usuario autenticado de la API v2 (contrato OpenAPI «Usuario»): respuesta de GET /auth/me.
// El registro siempre crea operadores; la docente habilita las cuentas coordinadoras.
export type Rol = "operador" | "coordinador";
export type Usuario = { id: number; usuario: string; rol: Rol };

// Sesión de la API v2 (contrato «Sesion»): respuesta de POST /auth/registro (201) y POST /auth/login (200).
// expiraEn es una fecha ISO: el token dura ocho horas y POST /auth/logout lo revoca antes.
export type Sesion = { token: string; expiraEn: string; usuario: Usuario };
