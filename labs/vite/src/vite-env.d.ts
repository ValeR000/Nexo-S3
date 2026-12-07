/// <reference types="vite/client" />

// Variables de entorno del laboratorio. Vite solo expone al navegador las que empiezan por VITE_.
// Es opcional en el tipo porque puede faltar si no se creó el .env: entorno.ts lo comprueba.
interface ImportMetaEnv {
  readonly VITE_NEXO_API?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
