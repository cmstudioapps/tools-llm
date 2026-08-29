import { executarTools, executeMutedTools } from "./executarTools.js";

const tools = {
  clima: (cidade) => cidade === "Recife" ? "32°C" : "25°C",
  log: (msg) => console.log("LOG:", msg)
};

const textoDaIA = "A temperatura em Recife é [[clima:Recife]] e também tem um log [[!log:teste]]";

executarTools(textoDaIA, tools).then(res => {
  console.log("executarTools:", JSON.stringify(res, null, 2));
});

executeMutedTools(textoDaIA, tools).then(res => {
  console.log("executeMutedTools:", JSON.stringify(res, null, 2));
});
