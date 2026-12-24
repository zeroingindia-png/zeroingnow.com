// Puts the shared header and tabs on the khata page. node scripts/build-khata.mjs
import { readFileSync, writeFileSync } from "node:fs"; import { top, tabs } from "./shell.mjs"; const at = (p) => new URL(p, import.meta.url);
writeFileSync(at("../app/khata.html"), readFileSync(at("khata.src.html"), "utf8").replace("@@TOP@@", top("./")).replace("@@TABS@@", tabs("./"))); console.log("khata: page written");
