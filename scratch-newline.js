function fixJsonStrings(str) {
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

const input = `{"id":"-OzlL8jBdkv8Lg3BLvG4","antigo":"","novo":"# Planejamento de Aula - Lei de Terras de 1850\n\nDisciplina: História\nSérie: 8º ano do Ensino Fundamental\nDuração: 2 aulas (50 minutos cada)\n\n---\n\n## 1. Objetivos de Aprendizagem"}`;

const fixed = fixJsonStrings(input);
try { JSON.parse(input); console.log("Original parse: OK"); } catch(e){ console.log("Original parse:", e.message); }
try { JSON.parse(fixed); console.log("Fixed parse: OK"); } catch(e){ console.log("Fixed parse:", e.message); }

