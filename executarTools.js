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
export async function executarTools(texto, tools = {}) {
  const input = String(texto ?? "");
  const regex = /\[\[([a-zA-Z_$][\w$]*)(?::([^\]]*))?\]\]/g;

  let resultado = "";
  let ultimoIndex = 0;
  let match;

  while ((match = regex.exec(input)) !== null) {
    const marcadorCompleto = match[0];
    const nomeFuncao = match[1];
    const parametrosBrutos = match[2];
    const inicio = match.index;
    const fim = regex.lastIndex;

    resultado += input.slice(ultimoIndex, inicio);

    const fn = tools?.[nomeFuncao];

    if (typeof fn !== "function") {
      resultado += marcadorCompleto;
      ultimoIndex = fim;
      continue;
    }

    const args =
      parametrosBrutos === undefined
        ? []
        : parametrosBrutos.split(",").map((p) => p.trim());

    try {
      const valor = await fn(...args);
      resultado += String(valor);
    } catch {
      resultado += marcadorCompleto;
    }

    ultimoIndex = fim;
  }

  resultado += input.slice(ultimoIndex);
  return resultado;
}

export const executeTools = executarTools;
export default executarTools;
