import { executarTools } from "./executarTools.js";
const texto = `[[substituir_texto:{"id":"1","novo":"linha1\nlinha2"}]]`;
executarTools(texto).then(console.log);
