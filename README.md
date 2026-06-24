# tools-llm

Biblioteca/Library minimalista para executar funções de texto com marcadores inline.

---

## PT-BR

### Sintaxe suportada

- `[[funcao]]`
- `[[funcao:param1]]`
- `[[funcao:param1,param2,param3]]`

### Comportamento

- Executa a função apenas se ela existir em `tools`
- Suporta funções síncronas e assíncronas
- Resolve marcadores da esquerda para a direita
- Converte retorno automaticamente para string
- Marcadores desconhecidos são preservados
- Se a função lançar erro, o marcador é preservado

### Instalação

```bash
npm install tools-llm
```

### Uso (PT-BR)

```js
import { executarTools } from "tools-llm";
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
  }
};

const texto = `Hoje é [[data_agora]]
Clima: [[clima:Recife]]
Soma: [[somar:10,20]]
Favorito: [[Naruto]]`;

const resultado = await executarTools(texto, tools);

console.log(resultado);
/*
Hoje é 24/06/2026
Clima: 32°C
Soma: 30
Favorito: [[Naruto]]
*/
```

### API (PT-BR)

- `await executarTools(texto, tools)`

---

## EN

### Supported syntax

- `[[functionName]]`
- `[[functionName:param1]]`
- `[[functionName:param1,param2,param3]]`

### Behavior

- Executes only if the function exists in `tools`
- Supports sync and async functions
- Resolves markers left to right
- Converts return values to string
- Unknown markers are preserved
- If a function throws, the marker is preserved

### Installation

```bash
npm install tools-llm
```

### Usage (EN)

```js
import { executeTools } from "tools-llm";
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
  }
};

const text = `Today is [[date_now]]
Weather: [[weather:Recife]]
Sum: [[sum:10,20]]
Favorite: [[Naruto]]`;

const result = await executeTools(text, tools);

console.log(result);
/*
Today is 24/06/2026
Weather: 32°C
Sum: 30
Favorite: [[Naruto]]
*/
```

### API (EN)

- `await executeTools(text, tools)` (alias de `executarTools`)

---

## Notas/Notes

- Parâmetros/Parameters são sempre strings (split por vírgula e `trim`)
- Compatível com Node.js e navegador (ESM)
- Exports disponíveis:
  - `executarTools`
  - `executeTools`
  - `default` (`executarTools`)
