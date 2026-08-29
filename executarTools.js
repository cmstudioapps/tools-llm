/**
 * Executa marcadores no formato:
 * [[funcao]]
 * [[funcao:param1]]
 * [[funcao:param1,param2,param3]]
 *
 * Regras:
 * - Executa somente se tools[nome] for função
 * - Suporta funções sync e async
 * - Resolve da esquerda para a direita
 * - Marcador desconhecido permanece inalterado
 * - Em caso de erro na execução, preserva marcador original
 */

function splitArgs(raw) {
  const args = [];
  let current = "";
  let inString = false;
  let stringQuote = "";
  let escape = false;
  let braceDepth = 0;
  let bracketDepth = 0;

  for (let i = 0; i < raw.length; i += 1) {
    const ch = raw[i];

    if (escape) {
      current += ch;
      escape = false;
      continue;
    }

    if (ch === "\\") {
      current += ch;
      escape = true;
      continue;
    }

    if (inString) {
      current += ch;
      if (ch === stringQuote) {
        inString = false;
        stringQuote = "";
      }
      continue;
    }

    if (ch === '"' || ch === "'") {
      inString = true;
      stringQuote = ch;
      current += ch;
      continue;
    }

    if (ch === "{") {
      braceDepth += 1;
      current += ch;
      continue;
    }

    if (ch === "}") {
      braceDepth = Math.max(0, braceDepth - 1);
      current += ch;
      continue;
    }

    if (ch === "[") {
      bracketDepth += 1;
      current += ch;
      continue;
    }

    if (ch === "]") {
      bracketDepth = Math.max(0, bracketDepth - 1);
      current += ch;
      continue;
    }

    if (ch === "," && braceDepth === 0 && bracketDepth === 0) {
      args.push(current.trim());
      current = "";
      continue;
    }

    current += ch;
  }

  args.push(current.trim());
  return args;
}

export class MarkerJSONError extends Error {
  constructor(message) {
    super(message);
    this.name = "MarkerJSONError";
  }
}

function escapeNewlinesInStrings(str) {
  let inString = false;
  let escapeNext = false;
  let result = "";
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (escapeNext) {
      result += ch;
      escapeNext = false;
      continue;
    }
    if (ch === '\\') {
      result += ch;
      escapeNext = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      result += ch;
      continue;
    }
    if (inString && (ch === '\n' || ch === '\r' || ch === '\t')) {
      if (ch === '\n') result += '\\n';
      else if (ch === '\r') result += '\\r';
      else if (ch === '\t') result += '\\t';
      continue;
    }
    result += ch;
  }
  return result;
}

function parseArg(value) {
  const trimmed = value.trim();

  if (trimmed === "") return "";

  if (trimmed[0] === "'" && trimmed[trimmed.length - 1] === "'") {
    return trimmed.slice(1, -1);
  }

  try {
    return JSON.parse(trimmed);
  } catch {
    if (
      (trimmed.startsWith("{") && trimmed.endsWith("}")) ||
      (trimmed.startsWith("[") && trimmed.endsWith("]"))
    ) {
      try {
        let fixed = escapeNewlinesInStrings(trimmed);
        
        fixed = fixed
          // 1. Aspas simples em chaves: {'chave': ...} -> {"chave": ...}
          .replace(/([{,]\s*)'([^']+)'\s*:/g, '$1"$2":')
          // 2. Chaves não cotadas: {chave: ...} -> {"chave": ...}
          .replace(/([{,]\s*)([$a-zA-Z_][a-zA-Z0-9_$]*)\s*:/g, '$1"$2":')
          // 3. Remove trailing commas: [1,2,] -> [1,2]
          .replace(/,\s*([\]}])/g, "$1")
          // 4. Aspas simples em valores de strings (objetos e arrays)
          .replace(/(:\s*)'([^']*)'/g, '$1"$2"')
          .replace(/([\[,]\s*)'([^']*)'/g, '$1"$2"');

        return JSON.parse(fixed);
      } catch {
        throw new MarkerJSONError(
          `JSON mal formatado no comando: ${trimmed}`
        );
      }
    } else if (trimmed[0] === "{" || trimmed[0] === "[") {
      throw new MarkerJSONError(
        `JSON mal formatado no comando: ${trimmed}`
      );
    }
    return trimmed;
  }
}

function findClosingMarker(input, startIndex) {
  let i = startIndex;
  let inString = false;
  let stringQuote = "";
  let escape = false;
  let braceDepth = 0;
  let bracketDepth = 0;

  while (i < input.length - 1) {
    const ch = input[i];
    const next = input[i + 1];

    if (escape) {
      escape = false;
      i += 1;
      continue;
    }

    if (ch === "\\") {
      escape = true;
      i += 1;
      continue;
    }

    if (inString) {
      if (ch === stringQuote) {
        inString = false;
        stringQuote = "";
      }
      i += 1;
      continue;
    }

    if (ch === '"' || ch === "'") {
      inString = true;
      stringQuote = ch;
      i += 1;
      continue;
    }

    if (ch === "{") {
      braceDepth += 1;
      i += 1;
      continue;
    }

    if (ch === "}") {
      braceDepth = Math.max(0, braceDepth - 1);
      i += 1;
      continue;
    }

    if (ch === "[") {
      bracketDepth += 1;
      i += 1;
      continue;
    }

    if (ch === "]" && braceDepth === 0 && bracketDepth === 0) {
      return {
        closeStart: i,
        closeEnd: next === "]" ? i + 2 : i + 1
      };
    }
    
    // Tolerate missing second closing bracket if we hit EOF and structures are closed
    if (i === input.length - 1 && ch === "]" && braceDepth === 0 && bracketDepth === 0) {
      return {
        closeStart: i,
        closeEnd: i + 1
      };
    }

    if (ch === "]") {
      bracketDepth = Math.max(0, bracketDepth - 1);
      i += 1;
      continue;
    }

    i += 1;
  }

  return null;
}

function parseMarkerContent(content) {
  const colonIndex = content.indexOf(":");
  const nomeBruto = colonIndex === -1 ? content : content.slice(0, colonIndex);
  const parametrosBrutos = colonIndex === -1 ? undefined : content.slice(colonIndex + 1);

  const silenciosa = nomeBruto.startsWith("!");
  const nomeFuncao = silenciosa ? nomeBruto.slice(1) : nomeBruto;

  if (!/^[a-zA-Z_$][\w$]*$/.test(nomeFuncao)) {
    return null;
  }

  return { nomeFuncao, parametrosBrutos, silenciosa };
}

export async function executarTools(texto, tools = {}) {
  const input = String(texto ?? "");
  let resultado = "";
  let i = 0;
  const history = [];

  while (i < input.length) {
    if (input[i] === "[") {
      const isDoubleOpen = input[i + 1] === "[";
      const markerStart = i;
      const contentStart = isDoubleOpen ? i + 2 : i + 1;
      const closing = findClosingMarker(input, contentStart);

      if (!closing) {
        resultado += input[i];
        i += 1;
        continue;
      }

      const { closeStart, closeEnd } = closing;
      const isDoubleClose = (closeEnd - closeStart) >= 2;

      // Rejeita [texto] normal se não tiver nenhum dos lados duplos
      if (!isDoubleOpen && !isDoubleClose) {
        resultado += input[i];
        i += 1;
        continue;
      }

      const marcadorCompleto = input.slice(markerStart, closeEnd);
      const content = input.slice(contentStart, closeStart);
      const parsed = parseMarkerContent(content);

      if (!parsed) {
        resultado += marcadorCompleto;
        i = closeEnd;
        continue;
      }

      const { nomeFuncao, parametrosBrutos, silenciosa } = parsed;
      const fn = tools?.[nomeFuncao];

      if (typeof fn !== "function") {
        resultado += marcadorCompleto;
        i = closeEnd;
        continue;
      }

      let args;
      try {
        args =
          parametrosBrutos === undefined
            ? []
            : splitArgs(parametrosBrutos).map(parseArg);
      } catch {
        resultado += marcadorCompleto;
        i = closeEnd;
        continue;
      }

      history.push({ tool: nomeFuncao, args: args });

      try {
        const valor = await fn(...args);
        if (!silenciosa) {
          resultado += String(valor);
        }
      } catch {
        resultado += marcadorCompleto;
      }

      i = closeEnd;
      continue;
    }

    resultado += input[i];
    i += 1;
  }

  return { text: resultado, history };
}

export async function executeMutedTools(texto, tools = {}) {
  const input = String(texto ?? "");
  const results = [];
  const errors = [];
  const history = [];
  let i = 0;

  while (i < input.length) {
    if (input[i] === "[") {
      const isDoubleOpen = input[i + 1] === "[";
      const markerStart = i;
      const contentStart = isDoubleOpen ? i + 2 : i + 1;
      const closing = findClosingMarker(input, contentStart);

      if (!closing) {
        i += 1;
        continue;
      }

      const { closeStart, closeEnd } = closing;
      const isDoubleClose = (closeEnd - closeStart) >= 2;

      if (!isDoubleOpen && !isDoubleClose) {
        i += 1;
        continue;
      }

      const content = input.slice(contentStart, closeStart);
      const parsed = parseMarkerContent(content);

      if (!parsed) {
        i = closeEnd;
        continue;
      }

      const { nomeFuncao, parametrosBrutos } = parsed;
      const fn = tools?.[nomeFuncao];

      if (typeof fn !== "function") {
        errors.push({ tool: nomeFuncao, error: "Função não encontrada em tools" });
        i = closeEnd;
        continue;
      }

      let args;
      try {
        args =
          parametrosBrutos === undefined
            ? []
            : splitArgs(parametrosBrutos).map(parseArg);
      } catch (err) {
        errors.push({ tool: nomeFuncao, error: err.message || String(err) });
        i = closeEnd;
        continue;
      }

      history.push({ tool: nomeFuncao, args: args });

      try {
        const valor = await fn(...args);
        results.push({ tool: nomeFuncao, result: valor });
      } catch (err) {
        errors.push({ tool: nomeFuncao, error: err.message || String(err) });
      }

      i = closeEnd;
      continue;
    }

    i += 1;
  }

  if (results.length === 0) {
    errors.push({
      tool: "system",
      error: "Nenhum comando válido foi encontrado no texto."
    });
  }

  return { results, errors, history };
}

export const executeTools = executarTools;
export default executarTools;
