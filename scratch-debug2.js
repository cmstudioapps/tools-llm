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

const input = `{"id":"1","novo":"linha1\nlinha2"}`;
console.log("Input:", JSON.stringify(input));
const fixed = escapeNewlinesInStrings(input);
console.log("Fixed:", JSON.stringify(fixed));
try {
  console.log("Parse:", JSON.parse(fixed));
} catch (e) {
  console.log("Error:", e.message);
}
