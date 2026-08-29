import { readFileSync } from 'fs';

// Extract parseArg from executarTools.js
const code = readFileSync('./executarTools.js', 'utf8');
const parseArgStr = code.match(/function escapeNewlinesInStrings[\s\S]*?function findClosingMarker/)[0].replace('function findClosingMarker', '');
eval(parseArgStr);

const input = `{"id":"-OzlL8jBdkv8Lg3BLvG4","antigo":"","novo":"# Planejamento de Aula - Lei de Terras de 1850\n\nDisciplina: História\nSérie: 8º ano do Ensino Fundamental\nDuração: 2 aulas (50 minutos cada)\n\n---\n\n## 1. Objetivos de Aprendizagem"}`;

try {
  console.log(parseArg(input));
} catch(e) {
  console.log("Error:", e.message);
}
