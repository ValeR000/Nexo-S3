export function serializarFiltros(nombre: string, rol: string): string {
  return new URLSearchParams({ nombre, rol }).toString();
}
