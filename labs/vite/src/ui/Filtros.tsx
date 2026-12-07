type Props = {
  nombre: string;
  rol: string;
  roles: string[];
  onNombre: (nombre: string) => void;
  onRol: (rol: string) => void;
};

// Filtros del catálogo: búsqueda por nombre y selector de rol, cada uno con su <label> asociado por htmlFor/id.
export function Filtros({ nombre, rol, roles, onNombre, onRol }: Props) {
  return (
    <div className="filtros" role="search">
      <div>
        <label htmlFor="buscar-heroe">Buscar héroe</label>
        <input id="buscar-heroe" type="search" value={nombre} onChange={(evento) => onNombre(evento.target.value)} />
      </div>
      <div>
        <label htmlFor="filtrar-rol">Rol</label>
        <select id="filtrar-rol" value={rol} onChange={(evento) => onRol(evento.target.value)}>
          <option value="">Todos los roles</option>
          {roles.map((opcion) => (
            <option key={opcion} value={opcion}>
              {opcion}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
