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

function parseArg(value) {
  const trimmed = value.trim();

  if (trimmed === "") return "";

  if (trimmed[0] === "'" && trimmed[trimmed.length - 1] === "'") {
    return trimmed.slice(1, -1);
  }

  try {
    return JSON.parse(trimmed);
  } catch {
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

    if (ch === "]" && next === "]" && braceDepth === 0 && bracketDepth === 0) {
      return i;
    }

    if (ch === "]") {
      bracketDepth = Math.max(0, bracketDepth - 1);
      i += 1;
      continue;
    }

    i += 1;
  }

  return -1;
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

  while (i < input.length) {
    if (input[i] === "[" && input[i + 1] === "[") {
      const markerStart = i;
      const contentStart = i + 2;
      const closeStart = findClosingMarker(input, contentStart);

      if (closeStart === -1) {
        resultado += input[i];
        i += 1;
        continue;
      }

      const markerEnd = closeStart + 2;
      const marcadorCompleto = input.slice(markerStart, markerEnd);
      const content = input.slice(contentStart, closeStart);
      const parsed = parseMarkerContent(content);

      if (!parsed) {
        resultado += marcadorCompleto;
        i = markerEnd;
        continue;
      }

      const { nomeFuncao, parametrosBrutos, silenciosa } = parsed;
      const fn = tools?.[nomeFuncao];

      if (typeof fn !== "function") {
        resultado += marcadorCompleto;
        i = markerEnd;
        continue;
      }

      const args =
        parametrosBrutos === undefined
          ? []
          : splitArgs(parametrosBrutos).map(parseArg);

      try {
        const valor = await fn(...args);
        if (!silenciosa) {
          resultado += String(valor);
        }
      } catch {
        resultado += marcadorCompleto;
      }

      i = markerEnd;
      continue;
    }

    resultado += input[i];
    i += 1;
  }

  return resultado;
}

export async function executeMutedTools(texto, tools = {}) {
  const input = String(texto ?? "");
  const resultados = [];
  let i = 0;

  while (i < input.length) {
    if (input[i] === "[" && input[i + 1] === "[") {
      const markerStart = i;
      const contentStart = i + 2;
      const closeStart = findClosingMarker(input, contentStart);

      if (closeStart === -1) {
        i += 1;
        continue;
      }

      const markerEnd = closeStart + 2;
      const content = input.slice(contentStart, closeStart);
      const parsed = parseMarkerContent(content);

      if (!parsed) {
        i = markerEnd;
        continue;
      }

      const { nomeFuncao, parametrosBrutos } = parsed;
      const fn = tools?.[nomeFuncao];

      if (typeof fn !== "function") {
        i = markerEnd;
        continue;
      }

      const args =
        parametrosBrutos === undefined
          ? []
          : splitArgs(parametrosBrutos).map(parseArg);

      try {
        const valor = await fn(...args);
        resultados.push({ tool: nomeFuncao, result: valor });
      } catch {
        // Ignora erros na execução silenciosa
      }

      i = markerEnd;
      continue;
    }

    i += 1;
  }

  return resultados;
}

export const executeTools = executarTools;
export default executarTools;
