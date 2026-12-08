// Propuesta de una IA para normalizarIds (paso 26), copiada tal cual y RECHAZADA. Solo la usa
// tests/normalizarIds.test.ts para demostrar por qué no cumple. Está en JS plano porque así llegó:
// sin tipos, valor.map lanza TypeError si valor no es un array.
export const propuestaIa = (valor) => valor.map(Number).filter(Boolean);
