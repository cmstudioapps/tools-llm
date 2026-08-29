function findClosingMarker(input, startIndex) {
  let i = startIndex;
  let inString = false;
  let stringQuote = "";
  let escape = false;
  let braceDepth = 0;
  let bracketDepth = 0;

  while (i < input.length) {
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

function testLogic(input) {
  let i = 0;
  let res = "";
  while (i < input.length) {
    if (input[i] === "[") {
      const isDoubleOpen = input[i + 1] === "[";
      const markerStart = i;
      const contentStart = isDoubleOpen ? i + 2 : i + 1;
      
      const closing = findClosingMarker(input, contentStart);

      if (!closing) {
        res += input[i];
        i += 1;
        continue;
      }

      const { closeStart, closeEnd } = closing;
      const isDoubleClose = (closeEnd - closeStart) >= 2;

      if (!isDoubleOpen && !isDoubleClose) {
        res += input[i];
        i += 1;
        continue;
      }
      
      const content = input.slice(contentStart, closeStart);
      res += `(TOOL: ${content})`;
      i = closeEnd;
      continue;
    }
    res += input[i];
    i += 1;
  }
  return res;
}

console.log(testLogic("Texto normal [com colchetes] aqui")); // should be ignored
console.log(testLogic("Marker 1: [[tool:1]]")); // should match
console.log(testLogic("Marker 2: [[tool:1]")); // should match
console.log(testLogic("Marker 3: [tool:1]]")); // should match
console.log(testLogic("Marker 4: [tool:1]")); // should be ignored
