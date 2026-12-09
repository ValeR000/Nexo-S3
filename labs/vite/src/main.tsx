import React from "react";
import ReactDOM from "react-dom/client";
import { App } from "./App";
// Sistema de diseño compartido con apps/web, en orden: la paleta, las escalas, los semánticos que apuntan a la
// paleta y la base que solo usa semánticos y escalas. style.css va al final: solo la disposición del laboratorio.
import "../../../packages/estilos/primitivos.css";
import "../../../packages/estilos/escalas.css";
import "../../../packages/estilos/semanticos.css";
import "../../../packages/estilos/base.css";
import "./style.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
