import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import test from "node:test";
import vm from "node:vm";

const read = path => readFileSync(new URL(path, import.meta.url), "utf8");
const core = name => stripTypeScriptTypes(read("../src/core/" + name + ".ts"));
const app = read("../src/ui/app.ts");
function appFunction(name, next) {
  const start = app.indexOf("function " + name + "(");
  const end = app.indexOf("function " + next + "(", start);
  assert(start >= 0 && end > start);
  return stripTypeScriptTypes(app.slice(start, end));
}
const ctx = vm.createContext({crypto: globalThis.crypto});
vm.runInContext([
  "const QUESTIONNAIRE = " + read("../src/templates/Yukari_Questionnaire_Generic_JA_Pair_Adjustments.json"),
  "const FORM_TRANSLATIONS = " + read("../src/templates/form-translations.json"),
  "function uiText(text,...args){return text.replace(/\\{\\{(\\d+)\\}\\}/g,(_,i)=>String(args[Number(i)]))}",
  stripTypeScriptTypes(read("../src/ui/localization.ts").split("function rememberLanguage")[0]),
  ...["roster", "codes", "questionnaire", "responses", "team-roster"].map(core),
  appFunction("confirmedRosterRows", "renderRoster"),
  appFunction("createRosterAssignment", "showRoster"),
  "globalThis.api = {readCsv,writeCsv,readRoster,createRosterAssignment,confirmedRosterRows,readRestorationRoster,readTeamResults,restoreTeamRoster,responseFields,convertResponses}",
].join("\n"), ctx);
const a = ctx.api;
const base = "code,studentID,name,userName,shortDisplay\nS002,001,Ana,a@example.edu,001 Ana\nS001,002,Rafi,b@example.edu,002 Rafi\n";
const changeHeading = (csv, name) => {
  const rows = a.readCsv(csv);
  rows[0][0] = name;
  return a.writeCsv(rows);
};
const assignments = "Team,Team Size,Members\n1,2,S002; S001\n";
const json = x => JSON.stringify(x);

test("ID and Code aliases preserve saved codes and canonical output", () => {
  const expected = a.createRosterAssignment(base, "base.csv", true);
  assert.equal(json(expected.codes), json(["S002", "S001"]));
  for (const heading of ["code", "Code", "CODE", "ID", "id", "Id", " ID "]) {
    const csv = changeHeading(base, heading);
    const actual = a.createRosterAssignment(csv, "base.csv", true);
    assert.equal(actual.restored, true);
    assert.equal(json(actual.codes), json(expected.codes));
    assert.equal(json(actual.ids), json(expected.ids));
    assert.equal(json(a.confirmedRosterRows(actual)), json(a.confirmedRosterRows(expected)));
    assert.equal(a.confirmedRosterRows(actual)[0][0], "code");
    const restored = a.restoreTeamRoster(a.readTeamResults(assignments).get("1"), a.readRestorationRoster(csv));
    const reference = a.restoreTeamRoster(a.readTeamResults(assignments).get("1"), a.readRestorationRoster(base));
    assert.equal(restored.csv, reference.csv);
  }
});

test("ambiguous headings, missing institutional IDs, and duplicate codes are rejected", () => {
  const both = "ID,Code,studentID,name,userName,shortDisplay\nS002,S002,001,Ana,a@example.edu,001 Ana\n";
  assert.throws(() => a.createRosterAssignment(both, "bad.csv", true), /重複/);
  assert.throws(() => a.readRestorationRoster(both), /重複/);
  const missingStudentId = "ID,name,userName,shortDisplay\nS001,Ana,a@example.edu,001 Ana\n";
  assert.throws(() => a.createRosterAssignment(missingStudentId, "bad.csv", true), /studentID/);
  assert.throws(() => a.readRestorationRoster(missingStudentId), /studentid/);
  const duplicate = changeHeading(base.replace("S001,002", "S002,002"), "ID");
  assert.throws(() => a.createRosterAssignment(duplicate, "bad.csv", true), /重複/);
  assert.throws(() => a.readRestorationRoster(duplicate), /重複/);
  const missingShortDisplay = "ID,studentID,name,userName\nS001,001,Ana,a@example.edu\n";
  assert.throws(() => a.createRosterAssignment(missingShortDisplay, "bad.csv", true), /shortDisplay/);
});

test("legacy code mapping without account or short display remains supported", () => {
  const mapping = "ID,studentID,name\nS002,001,Ana\nS001,002,Rafi\n";
  const output = a.restoreTeamRoster(a.readTeamResults(assignments).get("1"), a.readRestorationRoster(mapping));
  assert.equal(json(a.readCsv(output.csv)), json([["team","studentID","name"], ["1","001","Ana"], ["1","002","Rafi"]]));
});

for (const folder of ["Single Class", "Groups to Teams"]) {
  for (const lang of ["JA", "EN", "ID"]) {
    test(folder + " / " + lang + ": ID and Code produce identical conversion and restoration", () => {
      const dir = new URL("../../Sample Data/" + folder + "/", import.meta.url);
      const names = readdirSync(dir);
      const roster = readFileSync(new URL(names.find(n => n.startsWith("1-") && n.endsWith("_" + lang + ".csv")), dir), "utf8");
      const responses = a.readCsv(readFileSync(new URL(names.find(n => n.startsWith("3-") && n.endsWith("_" + lang + ".csv")), dir), "utf8"));
      const results = readFileSync(new URL(names.find(n => n.startsWith("4-")), dir), "utf8");
      const source = a.createRosterAssignment(roster, "source.csv");
      const coded = a.writeCsv(a.confirmedRosterRows(source));
      const grouped = folder === "Groups to Teams";
      const columns = Object.fromEntries(a.responseFields.flatMap(({key, matches}) => {
        if (key === "group" && !grouped) return [];
        const found = responses[0].flatMap((v,i) => matches.test(v.trim()) ? [i] : []);
        assert.equal(found.length,1,key);
        return [[key,found[0]]];
      }));
      const teams = a.readTeamResults(results);
      const first = teams.values().next().value;
      const outputs = [];
      for (const header of ["code", "ID", "Code"]) {
        const csv = changeHeading(coded, header);
        const assigned = a.createRosterAssignment(csv, "coded.csv", true);
        const converted = a.convertResponses(assigned, responses, columns, Infinity, 3, 9, grouped);
        assert(converted.accepted > 0);
        assert(converted.outputs.every(out => a.readCsv(out.csv)[1][0] === "ID"));
        const restored = a.restoreTeamRoster(first, a.readRestorationRoster(csv));
        assert.equal(restored.studentCount, grouped ? 10 : 127);
        outputs.push(json({converted, restored}));
      }
      assert.equal(outputs[0], outputs[1]);
      assert.equal(outputs[0], outputs[2]);
    });
  }
}

test("assignment IDs identify mappings, reject wrong rosters, and preserve legacy status", () => {
  const source = (classId) => "class,studentID,name,userName\n" +
    [1,2].map(i => classId + "," + classId + "-" + i + ",Student " + i + ",s" + i + "@example.invalid").join("\n");
  const c01 = a.createRosterAssignment(source("C01"), "C01.csv");
  const c02 = a.createRosterAssignment(source("C02"), "C02.csv");
  assert.equal(json(c01.codes), json(c02.codes));
  assert.notEqual(c01.assignmentId, c02.assignmentId);
  assert.notEqual(c02.assignmentId, a.createRosterAssignment(source("C02"), "C02.csv").assignmentId);
  const csv = a.writeCsv(a.confirmedRosterRows(c02));
  assert.equal(a.createRosterAssignment(csv, "coded.csv", true).assignmentId, c02.assignmentId);
  const map = a.readRestorationRoster(csv);
  const result = "Team,Team Size,Members,AssignmentID\n1,2,S001; S002," + c02.assignmentId + "\n";
  assert.equal(a.restoreTeamRoster(a.readTeamResults(result).get("1"), map).verified, true);
  assert.throws(() => a.restoreTeamRoster(a.readTeamResults(result).get("1"), a.readRestorationRoster(a.writeCsv(a.confirmedRosterRows(c01)))), /割付IDが一致しません/);
  assert.throws(() => a.restoreTeamRoster(a.readTeamResults(result.replace("S002","Z99")).get("1"), map), /Z99/);
  assert.equal(a.restoreTeamRoster(a.readTeamResults(assignments).get("1"), map).verified, false);
  assert.equal(a.restoreTeamRoster(a.readTeamResults(assignments).get("1"), a.readRestorationRoster(base)).verified, false);
  assert.throws(() => a.readTeamResults(result.replace(c02.assignmentId, "")), /割付ID/);
  assert.throws(() => a.readTeamResults(result + "2,2,S001; S002," + c01.assignmentId), /割付ID/);
  assert.throws(() => a.readRestorationRoster(csv.replace(c02.assignmentId, c01.assignmentId)), /割付ID/);
  assert.throws(() => a.readRestorationRoster(csv.replace(c02.assignmentId, "")), /割付ID/);
});
