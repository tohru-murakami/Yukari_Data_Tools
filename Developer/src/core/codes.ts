function assignmentDate(now = new Date()): string {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Tokyo", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(now);
}

function assignCodes(ids: string[], date: string, revision: number): string[] {
  const sortedIds = [...ids].sort();
  let state = 2166136261;
  for (const char of JSON.stringify([date, revision, sortedIds])) {
    state = Math.imul(state ^ char.charCodeAt(0), 16777619) >>> 0;
  }
  function random() {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = Math.imul(state ^ (state >>> 15), state | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  }
  for (let index = sortedIds.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    [sortedIds[index], sortedIds[other]] = [sortedIds[other], sortedIds[index]];
  }
  const codes = new Map(sortedIds.map((id, index) => [id, "S" + String(index + 1).padStart(3, "0")]));
  return ids.map(id => codes.get(id)!);
}

const groupLetters = "ABCDEFGHJKLMNPQRSTUVWXYZ";

interface GroupRoster {
  classId: string;
  groups: string[];
}

function readGroupRoster(roster: ReturnType<typeof readRoster>): GroupRoster | undefined {
  const groupColumn = roster.columns.indexOf("group");
  if (groupColumn < 0) return undefined;
  const groups = roster.rows.map(row => row[groupColumn].trim());
  if (!groups.some(Boolean)) return undefined;
  const counts = new Map<string, number>();
  groups.forEach((group, index) => {
    if (!group) return;
    if (group.length !== 1 || !groupLetters.includes(group)) {
      throw new Error(uiText("学生{{0}}人目の「group」に I・O を除く英大文字1字を指定してください。", index + 1));
    }
    counts.set(group, (counts.get(group) ?? 0) + 1);
  });
  for (const [group, count] of counts) {
    if (count !== 10) throw new Error(uiText("グループ {{0}} は{{1}}人です。10人の名簿を読み込んでください。", group, count));
  }
  return { classId: roster.classId, groups };
}

function assignRosterCodes(ids: string[], date: string, revision: number, groupRoster?: GroupRoster): string[] {
  if (!groupRoster) return assignCodes(ids, date, revision);
  const codes: string[] = [];
  for (const group of new Set(groupRoster.groups)) {
    const members = ids.flatMap((id, index) => groupRoster.groups[index] === group ? [{ id, index }] : []);
    const ranks = assignCodes(members.map(member => member.id), date, revision);
    members.forEach(({ index }, position) => { codes[index] = group ? group + ranks[position].slice(-2) : ranks[position]; });
  }
  return codes;
}

function sequentialCodes(ids: string[], groupRoster?: GroupRoster): string[] {
  const collator = new Intl.Collator("en", { numeric: true });
  const order = ids.map((id, index) => ({ id, index })).sort((a, b) =>
    collator.compare(a.id, b.id) || (a.id < b.id ? -1 : 1));
  const codes: string[] = [];
  const counts = new Map<string, number>();
  for (const { index } of order) {
    const group = groupRoster?.groups[index];
    const prefix = group || "S";
    const number = (counts.get(prefix) ?? 0) + 1;
    counts.set(prefix, number);
    codes[index] = prefix + String(number).padStart(group ? 2 : 3, "0");
  }
  return codes;
}

function savedCodes(roster: ReturnType<typeof readRoster>, groupRoster?: GroupRoster): string[] | undefined {
  const column = roster.columns.indexOf("code");
  if (column < 0) return undefined;

  const seen = new Set<string>();
  return roster.rows.map((row, index) => {
    const code = row[column].trim();
    const group = groupRoster?.groups[index];
    const valid = group
      ? code[0] === group && /^(?:0[1-9]|10)$/.test(code.slice(1))
      : groupRoster ? /^S[0-9]{3,}$/.test(code) : /^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(code);
    if (!valid) {
      throw new Error(uiText("学生{{0}}人目の「code」が空欄か、形式が正しくありません。", index + 1));
    }
    if (seen.has(code)) throw new Error(uiText("学生{{0}}人目の「code」が重複しています。", index + 1));
    seen.add(code);
    return code;
  });
}

function writeCsv(rows: string[][]): string {
  const escape = (value: string) => /[",\r\n]/.test(value) ? '"' + value.replaceAll('"', '""') + '"' : value;
  return "\uFEFF" + rows.map(row => row.map(escape).join(",")).join("\r\n") + "\r\n";
}
