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
  },
  tipo(valor) {
    if (Array.isArray(valor)) return "array";
    if (valor === null) return "null";
    return typeof valor;
  },
  cidade(payload) {
    return payload?.cidade ?? "sem-cidade";
  },
  async registrarLog(msg) {
    return `log:${msg}`;
  },
  async salvarMemoria(chave, valor) {
    return `saved:${chave}=${valor}`;
  },
  falhar() {
    throw new Error("erro intencional");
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
  },
  typeOf(value) {
    if (Array.isArray(value)) return "array";
    if (value === null) return "null";
    return typeof value;
  },
  city(payload) {
    return payload?.city ?? "no-city";
  },
  async saveMemory(key, value) {
    return `saved:${key}=${value}`;
  }
};

const textoPtBr = `Hoje é [[data_agora]]
Clima: [[clima:Recife]]
Soma: [[somar:10,20]]
JSON objeto: [[cidade:{"cidade":"Recife","temp":32}]]
JSON array: [[tipo:[1,2,3]]]
JSON número: [[tipo:123]]
JSON bool: [[tipo:true]]
JSON null: [[tipo:null]]
Texto comum: [[tipo:Recife]]
Múltiplos params texto: [[somar:'10', '20']]
Silenciosa log: [[!registrarLog:usuario entrou]]
Silenciosa memória: [[!salvarMemoria:nome,Caio]]
Desconhecido: [[Naruto]]
Silenciosa desconhecida: [[!NaoExiste]]
Erro de função: [[falhar]]

Bem-vindo ao sistema.`;

const textEn = `Today is [[date_now]]
Weather: [[weather:Recife]]
Sum: [[sum:10,20]]
JSON object: [[city:{"city":"Recife","temp":32}]]
JSON array: [[typeOf:[1,2,3]]]
JSON number: [[typeOf:123]]
JSON bool: [[typeOf:true]]
JSON null: [[typeOf:null]]
Plain text: [[typeOf:Recife]]
Silent memory: [[!saveMemory:name,Caio]]
Unknown marker: [[Naruto]]
Silent unknown: [[!MissingTool]]

Welcome.`;

const resultadoPtBr = await executarTools(textoPtBr, toolsPtBr);
const resultEn = await executeTools(textEn, toolsEn);

console.log("=== PT-BR ===");
console.log(resultadoPtBr);
console.log("\n=== EN ===");
console.log(resultEn);

// casos limite
console.log("\n=== EDGE CASES ===");
console.log(await executarTools("", toolsPtBr));
console.log(await executarTools(null, toolsPtBr));
console.log(await executarTools(undefined, toolsPtBr));

// JSON mal formatado
console.log("\n=== JSON MAL FORMATADO ===");
try {
  await executarTools('[[cidade:{"cidade":Recife}]]', toolsPtBr);
  console.log("não deveria chegar aqui");
} catch (err) {
  console.log(err.name + ":", err.message);
}
