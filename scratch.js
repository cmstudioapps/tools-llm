function parseArg(value) {
  const trimmed = value.trim();
  if (trimmed === "") return "";
  if (trimmed[0] === "'" && trimmed[trimmed.length - 1] === "'") {
    return trimmed.slice(1, -1);
  }

  try {
    return JSON.parse(trimmed);
  } catch {
    if ((trimmed.startsWith("{") && trimmed.endsWith("}")) || 
        (trimmed.startsWith("[") && trimmed.endsWith("]"))) {
      try {
        let fixed = trimmed
          // 1. Aspas simples em chaves: {'chave': ...} -> {"chave": ...}
          .replace(/([{,]\s*)'([^']+)'\s*:/g, '$1"$2":')
          // 2. Chaves não cotadas: {chave: ...} -> {"chave": ...}
          .replace(/([{,]\s*)([$a-zA-Z_][a-zA-Z0-9_$]*)\s*:/g, '$1"$2":')
          // 3. Remove trailing commas: [1,2,] -> [1,2]
          .replace(/,\s*([\]}])/g, '$1')
          // 4. Aspas simples em valores de strings (objetos e arrays)
          .replace(/(:\s*)'([^']*)'/g, '$1"$2"')
          .replace(/([\[,]\s*)'([^']*)'/g, '$1"$2"');
          
        return JSON.parse(fixed);
      } catch (e) {
        // failed
      }
    }
    return trimmed;
  }
}

console.log(parseArg(`{ 'cidade': 'Recife', nome: 'Caio', idade: 25, hobbies: [ 'ler', "jogar", ] }`));
