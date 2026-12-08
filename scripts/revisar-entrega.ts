// npm run revisar-entrega: lee docs/evidencias.md, arma las 29 evidencias y las pasa por revisarEntrega (paso 29).
// Además avisa de campos vacíos, rutas citadas que no existen y commits sin hash.
// Termina con código 1 si la entrega no está lista o hay algún problema.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { revisarEntrega } from "../packages/dominio/revisarEntrega";
import { armarEvidencias, TEMAS } from "./evidencias";

const raiz = fileURLToPath(new URL("..", import.meta.url));
const markdown = readFileSync(`${raiz}docs/evidencias.md`, "utf8");

// Una ruta citada existe si coincide con un archivo o carpeta que git sigue, completa o como final de la ruta
// (las evidencias a veces citan desde apps/web, como «app/equipos/page.tsx», o solo el nombre del archivo).
const archivos = execFileSync("git", ["ls-files"], { cwd: raiz, encoding: "utf8" }).split(/\r?\n/).filter(Boolean);
const conocidas = new Set<string>();
for (const archivo of archivos) {
  const partes = archivo.split("/");
  for (let inicio = 0; inicio < partes.length; inicio++) {
    for (let fin = inicio + 1; fin <= partes.length; fin++) conocidas.add(partes.slice(inicio, fin).join("/"));
  }
}
const existe = (ruta: string) => conocidas.has(ruta.replace(/^\.\//, ""));

const { evidencias, problemas } = armarEvidencias(markdown, existe);
const resultado = revisarEntrega(evidencias);

for (const evidencia of [...evidencias].sort((a, b) => a.paso - b.paso)) {
  const tema = TEMAS[evidencia.paso - 1];
  const marca = resultado.faltantes.includes(evidencia.paso) ? "✗" : "✓";
  const ruta = evidencia.ruta || "(sin ruta)";
  const simbolo = evidencia.simbolo || "(sin símbolo)";
  console.log(`${marca} ${tema.numero.padEnd(4)} ${tema.titulo.padEnd(34)} ${ruta} → ${simbolo}`);
}
console.log("");
const faltantes = resultado.faltantes.map((paso) => TEMAS[paso - 1].numero).join(", ");
console.log(`revisarEntrega: lista=${resultado.lista}, faltantes=[${faltantes}]`);
for (const problema of problemas) console.log(`  ${problema.numero} ${problema.titulo}: ${problema.detalle}`);
if (!resultado.lista || problemas.length > 0) process.exitCode = 1;
