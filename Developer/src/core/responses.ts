type ResponseColumn = "timestamp" | "username" | "motivation" | "time" | "group";
type ResponseColumns = Record<Exclude<ResponseColumn, "group">, number> & { group?: number };

const responseFields: { key: ResponseColumn; label: string; matches: RegExp }[] = [
  { key: "timestamp", label: "回答日時", matches: /^(?:タイムスタンプ|回答日時|timestamp|stempel waktu|cap waktu)$/i },
  { key: "username", label: "回答者ユーザー名", matches: /^(?:ユーザー名|メール(?:アドレス)?|email(?: address)?|alamat email|username)$/i },
  { key: "motivation", label: "モチベーション", matches: /(?:へのモチベーション|^motivation|^motivasi)$/i },
  { key: "time", label: "時間の余裕", matches: /(?:に割ける時間|実習に割ける時間の余裕|^time|^availability|^ketersediaan waktu)$/i },
  { key: "group", label: "所属グループ", matches: /^(?:所属するグループ|所属グループ|group|kelompok)$/i },
];

function readResponseDate(text: string, offsetHours = 9, dayFirst = false): number {
  const normalized = dayFirst ? text.trim().replace(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})(?=\s)/, "$3/$2/$1") : text.trim();
  // Accept Japanese Google Forms timestamps and year-first timestamps.
  const match = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})[ T](?:(午前|午後)\s*)?(\d{1,2}):(\d{2})(?::(\d{2}))?(?:\s*(午前|午後|AM|PM))?(?:\s*(?:GMT|UTC)?(Z|[+-]\d{1,2}(?::?\d{2})?))?$/i.exec(normalized);
  if (!match) return NaN;
  const [, yr, mo, dy, before, hr, min, sec, after, zone] = match;
  let hour = Number(hr);
  const period = (before || after)?.toUpperCase();
  const year = Number(yr), month = Number(mo), day = Number(dy), minute = Number(min), second = Number(sec ?? 0);
  if (before && after || year < 100 || minute > 59 || second > 59) return NaN;
  if (period) {
    if (hour < 1 || hour > 12) return NaN;
    hour = hour % 12 + (period === "午後" || period === "PM" ? 12 : 0);
  }
  if (hour > 23) return NaN;
  const wallTime = Date.UTC(year, month - 1, day, hour, minute, second);
  const date = new Date(wallTime);
  if (date.getUTCFullYear() !== year || date.getUTCMonth() + 1 !== month || date.getUTCDate() !== day) return NaN;
  if (zone?.toUpperCase() === "Z") return wallTime;
  const offset = zone ? /^([+-])(\d{1,2})(?::?(\d{2}))?$/.exec(zone) : null;
  if (!offset) return wallTime - offsetHours * 60 * 60_000;
  const hours = Number(offset[2]), minutes = Number(offset[3] ?? 0);
  if (hours > 23 || minutes > 59) return NaN;
  return wallTime - (offset[1] === "+" ? 1 : -1) * (hours * 60 + minutes) * 60_000;
}

function convertResponses(current: RosterAssignment, records: string[][], columns: ResponseColumns, cutoff: number, blankScore: number, offsetHours = 9, dayFirst = false) {
  const membership = current.groupRoster?.groups;
  if (membership?.some(group => !group)) throw new Error(uiText("確定名簿に所属グループが未指定の学生がいます。"));
  const groupColumn = membership ? columns.group ?? -1 : -1;
  const [header, ...rows] = records;
  const chosen = [columns.timestamp, columns.username, columns.motivation, columns.time];
  if (membership) chosen.push(groupColumn);
  if (chosen.some(index => !Number.isInteger(index) || index < 0 || index >= header.length) || new Set(chosen).size !== chosen.length) {
    throw new Error(uiText("回答日時・ユーザー名・モチベーション・時間{{0}}の列をそれぞれ指定してください。", membership ? uiText("・所属グループ") : ""));
  }
  const shortDisplay = current.columns.indexOf("shortDisplay");
  const username = current.columns.indexOf("userName");
  const displays = new Map(current.rows.map((row, index) => [row[shortDisplay].trim().normalize("NFC"), index]));
  if (displays.size !== current.rows.length) throw new Error(uiText("名簿の短縮表示に重複があります。"));
  const users = new Map(current.rows.map((row, index) => [row[username].trim().toLowerCase(), index]));
  const peers = new Map<number, number>();
  header.forEach((value, column) => {
    if (chosen.includes(column)) return;
    const label = /\[([^\]]+)\]\s*$/u.exec(value)?.[1].trim().normalize("NFC");
    const student = label === undefined ? undefined : displays.get(label);
    if (student === undefined) return;
    if (peers.has(student)) throw new Error(uiText("評価列が重複しています（{{0}}）。", label));
    peers.set(student, column);
  });
  const missing = current.rows.filter((_, index) => !peers.has(index));
  if (missing.length) {
    throw new Error(uiText("名簿と一致する評価列がない学生が{{0}}人います（{{1}}）。", missing.length, missing.slice(0, 5).map(row => row[shortDisplay]).join("、")));
  }
  const peerColumns = current.rows.map((_, index) => peers.get(index)!);
  const peerPrefixes = new Set(peerColumns.map(column => header[column].replace(/\[[^\]]+\]\s*$/u, "").trim()));
  const matched = new Set(peerColumns);
  header.forEach((value, index) => {
    if (!matched.has(index) && /\[[^\]]+\]\s*$/u.test(value) && peerPrefixes.has(value.replace(/\[[^\]]+\]\s*$/u, "").trim())) {
      throw new Error(uiText("名簿にない評価列があります（CSVの{{0}}列目）。", index + 1));
    }
  });

  const groups = new Map<string, number[]>();
  current.codes.forEach((_, index) => {
    const group = membership?.[index] ?? "";
    const members = groups.get(group) ?? [];
    members.push(index);
    groups.set(group, members);
  });
  const selectedGroup = (row: string[]) => row[groupColumn]?.trim().replace(/^(?:グループ|Group|Kelompok)\s*/iu, "").toUpperCase() ?? "";

  const latest = new Map<number, { row: string[]; time: number; line: number; tied: boolean }>();
  const unmatched: number[] = [];
  let late = 0, duplicates = 0;
  rows.forEach((row, index) => {
    if (row.every(cell => !cell.trim())) return;
    const line = index + 2;
    if (row.length !== header.length) throw new Error(uiText("CSVの{{0}}行目の列数が見出しと一致しません。", line));
    const who = users.get(row[columns.username].trim().toLowerCase());
    if (who === undefined) {
      unmatched.push(line);
      return;
    }
    const time = readResponseDate(row[columns.timestamp], offsetHours, dayFirst);
    if (!Number.isFinite(time)) throw new Error(uiText("CSVの{{0}}行目の回答日時を読み取れません。", line));
    if (time > cutoff) {
      late++;
      return;
    }
    const previous = latest.get(who);
    if (previous) duplicates++;
    if (!previous || time > previous.time) latest.set(who, { row, time, line, tied: false });
    else if (time === previous.time) {
      const expected = membership?.[who] ?? "";
      const peerIndices = groups.get(expected)!.filter(peer => peer !== who);
      const scoreColumns = [columns.motivation, columns.time, ...peerIndices.map(peer => peerColumns[peer])];
      if ((membership && selectedGroup(row) !== selectedGroup(previous.row))
        || scoreColumns.some(column => row[column].trim() !== previous.row[column].trim())) previous.tied = true;
    }
  });

  const motivationPage = QUESTIONNAIRE.pages.find(page => page.id === "motivation")!;
  const scoreOptions = (id: string) => new Map(motivationPage.items!.find(item => item.id === id)!.options.flatMap(option => (["ja", "en", "id"] as const).map(language =>
    [translateText(FORM_TRANSLATIONS, language, option.label), String(option.value)] as const)));
  const motivation = scoreOptions("motivation");
  const time = scoreOptions("time");
  const grid = new Map(QUESTIONNAIRE.pages.find(page => page.id === "ratings")!.grid!.columns.map(option => [option.label, String(option.value)]));
  function score(value: string, options: Map<string, string>, fallback: number, line: number, column: number) {
    const cell = value.trim();
    if (!cell) return String(fallback);
    const normalized = options.get(cell) ?? (/^[1-5]$/u.test(cell) ? cell : undefined);
    if (!normalized) throw new Error(uiText("CSVの{{0}}行目、{{1}}列目の選択肢を判定できません。", line, column + 1));
    return normalized;
  }

  const groupMismatches: { line: number; expected: string; selected: string }[] = [];
  const outputs = [...groups].sort(([a], [b]) => a.localeCompare(b)).map(([group, members]) => {
    let accepted = 0;
    const data = members.map(index => {
      const code = current.codes[index];
      const answer = latest.get(index);
      const blankRow = () => [code, "3", "3", ...members.map(peer => peer === index ? "" : String(blankScore))];
      if (!answer) return blankRow();
      if (answer.tied) throw new Error(uiText("CSVの{{0}}行目と同じ最新日時に異なる回答があります。元の回答を確認してください。", answer.line));
      const { row, line } = answer;
      if (membership && selectedGroup(row) !== group) {
        groupMismatches.push({ line, expected: group, selected: selectedGroup(row) });
        return blankRow();
      }
      accepted++;
      return [
        code, score(row[columns.motivation], motivation, 3, line, columns.motivation),
        score(row[columns.time], time, 3, line, columns.time),
        ...members.map(peer => {
          const column = peerColumns[peer];
          return peer === index ? "" : score(row[column], grid, blankScore, line, column);
        }),
      ];
    });
    return {
      group, accepted, missing: members.length - accepted,
      csv: writeCsv([[current.assignmentId ? "Questionnaire Data | AssignmentID=" + current.assignmentId : "Questionnaire Data"], ["ID", "motivation", "time", ...members.map(index => current.codes[index])], ...data]),
    };
  });
  const accepted = latest.size - groupMismatches.length;
  return { outputs, accepted, missing: current.codes.length - accepted, duplicates, late, unmatched, groupMismatches };
}
