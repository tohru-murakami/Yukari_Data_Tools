import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";

const read = path => readFileSync(new URL(path, import.meta.url), "utf8");
const hash = source => "sha256-" + createHash("sha256").update(source).digest("base64");

const demo = Object.fromEntries(["ja", "en", "id"].map(language => [
  language,
  read(`../Sample Data/Single Class/1-source_single_class_127_${language.toUpperCase()}.csv`),
]));
const template = JSON.parse(read("src/templates/Yukari_Questionnaire_Generic_JA_Pair_Adjustments.json"));
const js = path => stripTypeScriptTypes(read(path), { mode: "strip" });
const script = [
  "const DEMO_ROSTERS = " + JSON.stringify(demo).replaceAll("<", "\\u003c") + ";",
  "const QUESTIONNAIRE = " + JSON.stringify(template).replaceAll("<", "\\u003c") + ";",
  "const INTERFACE_TRANSLATIONS = " + JSON.stringify(JSON.parse(read("src/templates/interface-translations.json"))) + ";",
  "const FORM_TRANSLATIONS = " + JSON.stringify(JSON.parse(read("src/templates/form-translations.json"))) + ";",
  js("src/ui/localization.ts"),
  js("src/core/roster.ts"),
  js("src/core/questionnaire.ts"),
  js("src/core/form-export.ts"),
  js("src/core/codes.ts"),
  js("src/ui/app.ts"),
  js("src/ui/adjustments.ts"),
  js("src/ui/questionnaire.ts"),
  js("src/core/responses.ts"),
  js("src/ui/responses.ts"),
  js("src/core/team-roster.ts"),
  js("src/ui/team-roster.ts"),
  "applyInterfaceLanguage();",
].join("\n");
const style = read("src/ui/style.css");
if (/<\/script/i.test(script) || /<\/style/i.test(style)) {
  throw new Error("Inline HTML separator in bundle");
}
const parts = { SCRIPT_HASH: hash(script), STYLE_HASH: hash(style), SCRIPT: script, STYLE: style };
const html = read("src/ui/index.html").replace(/@(SCRIPT_HASH|STYLE_HASH|SCRIPT|STYLE)@/g, (_, key) => parts[key]);
writeFileSync(new URL("../Yukari_Data_Tools.html", import.meta.url), html);
