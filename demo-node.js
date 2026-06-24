import { executarTools, executeTools } from "./executarTools.js";

const toolsPtBr = {
  data_agora() {
    return "24/06/2026";
  },
  async clima(cidade) {
    return cidade === "Recife" ? "32°C" : "N/A";
  },
  somar(a, b) {
    return Number(a) + Number(b);
  }
};

const toolsEn = {
  date_now() {
    return "24/06/2026";
  },
  async weather(city) {
    return city === "Recife" ? "32°C" : "N/A";
  },
  sum(a, b) {
    return Number(a) + Number(b);
  }
};

const textoPtBr = `Hoje é [[data_agora]]
Clima: [[clima:Recife]]
Soma: [[somar:10,20]]
Favorito: [[Naruto]]`;

const textEn = `Today is [[date_now]]
Weather: [[weather:Recife]]
Sum: [[sum:10,20]]
Favorite: [[Naruto]]`;

const resultadoPtBr = await executarTools(textoPtBr, toolsPtBr);
const resultEn = await executeTools(textEn, toolsEn);

console.log("=== PT-BR ===");
console.log(resultadoPtBr);
console.log("\n=== EN ===");
console.log(resultEn);
