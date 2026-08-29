# tools-llm

Biblioteca/Library minimalista para executar funções de texto com marcadores inline.

---

## PT-BR

### Sintaxe suportada

Modo padrão (substitui pelo retorno da função):

- `[[funcao]]`
- `[[funcao:param1]]`
- `[[funcao:param1,param2,param3]]`

Modo silencioso (executa e remove marcador):

- `[[!funcao]]`
- `[[!funcao:param1]]`
- `[[!funcao:param1,param2,param3]]`

### Comportamento

- Executa a função apenas se ela existir em `tools`
- Suporta funções síncronas e assíncronas
- Resolve marcadores da esquerda para a direita
- Converte retorno automaticamente para string no modo padrão
- Modo silencioso (`!`) executa a função e ignora o retorno
- No modo silencioso, o marcador é removido do texto final
- Marcadores desconhecidos são preservados (inclusive silenciosos)
- Se a função lançar erro, o marcador é preservado
- Detecta automaticamente quando um parâmetro é JSON válido
- Se um parâmetro parecer JSON (iniciar com `{` ou `[`) e for mal formatado, lança um erro `MarkerJSONError`

### Instalação

```bash
npm install tools-llm
```

### Uso (PT-BR)

```js
import { executarTools, executeMutedTools } from "tools-llm";
// ou: import executarTools from "tools-llm";

const tools = {
  data_agora() {
    return "24/06/2026";
  },
  async clima(cidade) {
    return cidade === "Recife" ? "32°C" : "N/A";
  },
  somar(a, b) {
    return Number(a) + Number(b);
  },
  processar(payload) {
    return payload.cidade;
  },
  async registrarLog(msg) {
    // side effect
    return "OK";
  }
};

const texto = `Hoje é [[data_agora]]
Clima: [[clima:Recife]]
Soma: [[somar:10,20]]
JSON: [[processar:{"cidade":"Recife","temp":32}]]

[[!registrarLog:usuario entrou]]

Favorito: [[Naruto]]`;

const resultado = await executarTools(texto, tools);

console.log(resultado);
/*
Hoje é 24/06/2026
Clima: 32°C
Soma: 30
JSON: Recife


Favorito: [[Naruto]]
*/

const { results, errors } = await executeMutedTools(texto, tools);
console.log(results);
/*
[
  { tool: "data_agora", result: "24/06/2026" },
  { tool: "clima", result: "32°C" },
  { tool: "somar", result: 30 }
]
*/

console.log(errors);
// [] (ou array de erros caso a IA tenha errado algo ou a função não exista)
```

### API (PT-BR)

- `await executarTools(texto, tools)`: Retorna uma `String` com o texto modificado (marcadores substituídos pelos retornos das funções).
- `await executeMutedTools(texto, tools)`: Executa as funções e retorna um objeto com `{ results, errors }`.
  - `results`: Lista de objetos com os retornos (`Array<{ tool: string, result: any }>`).
  - `errors`: Lista de erros capturados (`Array<{ tool: string, error: string }>`), ideal para feedback da IA.

---

## EN

### Supported syntax

Default mode (replaces with function return):

- `[[functionName]]`
- `[[functionName:param1]]`
- `[[functionName:param1,param2,param3]]`

Silent mode (executes and removes marker):

- `[[!functionName]]`
- `[[!functionName:param1]]`
- `[[!functionName:param1,param2,param3]]`

### Behavior

- Executes only if the function exists in `tools`
- Supports sync and async functions
- Resolves markers left to right
- Converts return values to string in default mode
- Silent mode (`!`) executes the function and ignores return value
- In silent mode, marker is removed from final text
- Unknown markers are preserved (including silent markers)
- If a function throws, the marker is preserved
- Automatically detects valid JSON parameters
- If a parameter looks like JSON (starts with `{` or `[`) but is malformed, throws a `MarkerJSONError`

### Installation

```bash
npm install tools-llm
```

### Usage (EN)

```js
import { executeTools, executeMutedTools } from "tools-llm";
// or: import executarTools from "tools-llm";

const tools = {
  date_now() {
    return "24/06/2026";
  },
  async weather(city) {
    return city === "Recife" ? "32°C" : "N/A";
  },
  sum(a, b) {
    return Number(a) + Number(b);
  },
  process(payload) {
    return payload.city;
  },
  async saveMemory(key, value) {
    // side effect
    return "OK";
  }
};

const text = `Today is [[date_now]]
Weather: [[weather:Recife]]
Sum: [[sum:10,20]]
JSON: [[process:{"city":"Recife","temp":32}]]

[[!saveMemory:name,Caio]]

Favorite: [[Naruto]]`;

const result = await executeTools(text, tools);

console.log(result);
/*
Today is 24/06/2026
Weather: 32°C
Sum: 30
JSON: Recife


Favorite: [[Naruto]]
*/

const { results, errors } = await executeMutedTools(text, tools);
console.log(results);
/*
[
  { tool: "date_now", result: "24/06/2026" },
  { tool: "weather", result: "32°C" },
  { tool: "sum", result: 30 }
]
*/
```

### API (EN)

- `await executeTools(text, tools)` (alias de `executarTools`): Returns a `String` with the text modified (markers replaced by the functions' return values).
- `await executeMutedTools(text, tools)`: Executes the functions and returns an object containing `{ results, errors }`.
  - `results`: Array of objects (`Array<{ tool: string, result: any }>`) with successful execution results.
  - `errors`: Array of caught errors (`Array<{ tool: string, error: string }>`), useful for providing AI feedback.

---

## Notas/Notes

- JSON válido vira objeto/array/valor nativo via `JSON.parse`
- JSON mal formatado (ex.: `{"cidade":Recife}`) lança `MarkerJSONError` em vez de virar string
- Malformed JSON (e.g. `{"city":"Recife"}`) throws `MarkerJSONError` instead of becoming a string
- Texto comum continua string
- Parâmetros com vírgulas internas em JSON são tratados corretamente
- Compatível com Node.js e navegador (ESM)
- Exports disponíveis:
  - `executarTools`
  - `executeTools`
  - `executeMutedTools`
  - `MarkerJSONError`
  - `default` (`executarTools`)
