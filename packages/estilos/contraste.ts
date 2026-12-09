function canal(valor: number): number {
  const c = valor / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}
export function luminancia(hex: string): number {
  if (!/^#[0-9a-fA-F]{6}$/.test(hex)) {
    throw new Error(`Color inválido: ${hex}. Usa el formato #rrggbb`);
  }
  const r = canal(parseInt(hex.slice(1, 3), 16));
  const g = canal(parseInt(hex.slice(3, 5), 16));
  const b = canal(parseInt(hex.slice(5, 7), 16));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contraste(a: string, b: string): number {
  const la = luminancia(a);
  const lb = luminancia(b);
  const mayor = Math.max(la, lb);
  const menor = Math.min(la, lb);
  return Math.round(((mayor + 0.05) / (menor + 0.05)) * 100) / 100;
}
export function cumpleAA(texto: string, fondo: string, grande = false): boolean {
  return contraste(texto, fondo) >= (grande ? 3 : 4.5);
}
