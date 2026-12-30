interface TeamRow {
  team: string;
  members: string[];
  assignmentId?: string;
}

function nonemptyCsv(source: string): string[][] {
  return readCsv(source).filter(row => row.some(cell => cell.trim()));
}

function teamColumns(header: string[], required: string[]) {
  const keys = header.map(value => value.trim().toLowerCase());
  if (new Set(keys).size !== keys.length) throw new Error(uiText("CSVの見出しに重複があります。"));
  return required.map(key => {
    const index = keys.indexOf(key);
    if (index < 0) throw new Error(uiText("CSVに「{{0}}」列がありません。", key));
    return index;
  });
}

function readTeamResults(source: string): Map<string, TeamRow[]> {
  const [header, ...rows] = nonemptyCsv(source);
  if (!header || !rows.length) throw new Error(uiText("班編成結果に班がありません。"));
  const [teamColumn, sizeColumn, membersColumn] = teamColumns(header, ["team", "team size", "members"]);
  const candidateColumn = header.findIndex(cell => cell.trim().toLowerCase() === "candidate");
  const assignmentId = readAssignmentId(header, rows);
  const candidates = new Map<string, TeamRow[]>();
  rows.forEach((row, index) => {
    const line = index + 2;
    if (row.length !== header.length) throw new Error(uiText("班編成結果の{{0}}行目の列数が一致しません。", line));
    const candidate = candidateColumn < 0 ? "1" : row[candidateColumn].trim();
    const team = row[teamColumn].trim();
    const members = row[membersColumn].split(";").map(item => item.trim());
    if (!/^[1-9]\d*$/.test(candidate) || !/^[1-9]\d*$/.test(team)) {
      throw new Error(uiText("班編成結果の{{0}}行目の候補番号または班番号が正しくありません。", line));
    }
    if (members.some(code => !code) || row[sizeColumn].trim() !== String(members.length)) {
      throw new Error(uiText("班編成結果の{{0}}行目で、班の人数と学生コードが一致しません。", line));
    }
    const teams = candidates.get(candidate) ?? [];
    teams.push({ team, members, assignmentId });
    candidates.set(candidate, teams);
  });
  return candidates;
}

function readRestorationRoster(source: string) {
  const [header, ...rows] = nonemptyCsv(source);
  if (!header || !rows.length) throw new Error(uiText("確定名簿に学生がいません。"));
  const [codeColumn, idColumn, nameColumn] = teamColumns(header.map(normalizeStudentCodeColumn), ["code", "studentid", "name"]);
  const keys = header.map(value => value.trim().toLowerCase());
  const groupColumn = keys.includes("group") ? keys.indexOf("group") : keys.indexOf("team");
  const classId = rosterClass(header.map(value =>
    ["class", "classid"].includes(value.trim().toLowerCase()) ? "class" : value.trim()), rows);
  const byCode = new Map<string, { id: string; name: string; group: string }>();
  const ids = new Set<string>();
  rows.forEach((row, index) => {
    const code = row[codeColumn]?.trim(), id = row[idColumn]?.trim(), name = row[nameColumn]?.trim();
    if (row.length !== header.length || !code || !id || !name) {
      throw new Error(uiText("確定名簿の{{0}}行目のコード・学籍番号・氏名を確認してください。", index + 2));
    }
    if (byCode.has(code) || ids.has(id)) throw new Error(uiText("確定名簿の{{0}}行目に重複があります。", index + 2));
    byCode.set(code, { id, name, group: row[groupColumn]?.trim() ?? "" });
    ids.add(id);
  });
  const counts = new Map<string, number>();
  for (const { group } of byCode.values()) counts.set(group, (counts.get(group) ?? 0) + 1);
  const assignmentId = readAssignmentId(header, rows);
  return { byCode, counts, classId, assignmentId, grouped: [...counts.keys()].some(Boolean) };
}

function restoreTeamRoster(teams: TeamRow[], roster: ReturnType<typeof readRestorationRoster>) {
  const assignmentId = teams[0]?.assignmentId;
  if (teams.some(team => team.assignmentId !== assignmentId)) {
    throw new Error(uiText("割付ID（AssignmentID）が空欄、重複、不統一、または不正な形式です。"));
  }
  if (assignmentId && roster.assignmentId && assignmentId !== roster.assignmentId) {
    throw new Error(uiText("割付IDが一致しません。この班編成結果に対応する確定名簿を選んでください。復元を中止しました。"));
  }
  const verified = Boolean(assignmentId && roster.assignmentId);
  const used = new Set<string>();
  const teamNumbers = new Set<string>();
  const groups = new Set<string>();
  const rows = teams.flatMap(({ team, members }) => {
    if (teamNumbers.has(team)) throw new Error(uiText("班番号 {{0}} が重複しています。", team));
    teamNumbers.add(team);
    return members.map(code => {
      const student = roster.byCode.get(code);
      if (!student) throw new Error(uiText("班 {{0}} の学生コード {{1}} が確定名簿にありません。", team, code));
      if (used.has(code)) throw new Error(uiText("学生コード {{0}} が班編成結果に複数回あります。", code));
      used.add(code);
      groups.add(student.group);
      return [team, student.id, student.name];
    });
  });
  const group = groups.values().next().value ?? "";
  if (roster.grouped && (groups.size !== 1 || !group)) {
    throw new Error(uiText("班編成結果には、同じグループの学生だけを含めてください。"));
  }
  const missing = (roster.counts.get(group) ?? 0) - used.size;
  if (missing) {
    const scope = group ? uiText("グループ {{0}}", group) : uiText("確定名簿");
    throw new Error(uiText("{{0}}のうち{{1}}人が班編成結果にいません。同じ割付のファイルを確認してください。", scope, missing));
  }

  const header = ["team", "studentID", "name"];
  if (group) header.unshift("group");
  if (roster.classId) header.unshift("class");
  const prefix = [roster.classId, group].filter(Boolean);
  return { csv: writeCsv([header, ...rows.map(row => [...prefix, ...row])]), studentCount: rows.length,
    teamCount: teamNumbers.size, group, verified };
}
