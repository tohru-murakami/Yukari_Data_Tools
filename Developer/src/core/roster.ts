function readCsv(source: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let state: "plain" | "quoted" | "closed" = "plain";
  const finishCell = () => {
    row.push(cell);
    cell = "";
    state = "plain";
  };
  const finishRow = () => {
    finishCell();
    rows.push(row);
    row = [];
  };

  const csv = source.replace(/^\uFEFF/, "");
  for (let index = 0; index < csv.length; index++) {
    const char = csv[index];
    if (state === "quoted") {
      if (char !== '"') cell += char;
      else if (csv[index + 1] === '"') {
        cell += '"';
        index++;
      } else state = "closed";
      continue;
    }
    if (char === ",") finishCell();
    else if (char === "\r" || char === "\n") {
      if (char === "\r" && csv[index + 1] === "\n") index++;
      finishRow();
    } else if (char === '"' && !cell && state === "plain") state = "quoted";
    else if (char === '"' || state === "closed") {
      throw new Error(uiText("CSVの{{0}}行目、{{1}}列目の引用符を確認してください。", rows.length + 1, row.length + 1));
    } else cell += char;
  }
  if (state === "quoted") throw new Error(uiText("CSVの{{0}}行目、{{1}}列目の引用符が閉じていません。", rows.length + 1, row.length + 1));
  if (row.length || cell || state === "closed") finishRow();
  return rows;
}

const rosterTemplateColumns = ["class", "group", "studentID", "name", "userName", "plus", "minus"];

function rosterClass(columns: string[], rows: string[][]): string {
  const index = columns.indexOf("class");
  const values = new Set(rows.map(row => row[index]?.trim()).filter(Boolean));
  if (values.size > 1) throw new Error(uiText("class は1ファイルにつき1種類にしてください。"));
  return [...values][0] ?? "";
}

function classSuffix(classId: string): string {
  return classId ? "_" + classId.replace(/[<>:"/\\|?*\x00-\x1f]/g, "_") : "";
}

function addShortDisplays(columns: string[], rows: string[][]) {
  const name = columns.indexOf("name"), id = columns.indexOf("studentID");
  const names = rows.map(row => row[name].trim().split(/\s+/u));
  const surnames = names.map(parts => /^[\p{Script=Latin} .'-]+$/u.test(parts.join(" ")) ? parts.at(-1)! : parts[0]);
  const counts = new Map<string, number>();
  for (const surname of surnames) counts.set(surname, (counts.get(surname) ?? 0) + 1);
  const labels = rows.map((row, index) => {
    const parts = names[index], surname = surnames[index];
    const shortId = row[id].trim().match(/\d+$/u)?.[0].slice(-3) ?? row[id].trim();
    const compact = /^[\p{Script=Latin} .'-]+$/u.test(parts.join(" "))
      ? surname + parts.slice(0, -1).map(part => part[0].toUpperCase()).join("")
      : counts.get(surname)! > 1 ? parts.join(" ") : surname;
    return `${shortId} ${compact}`;
  });
  const frequencies = new Map<string, number>();
  for (const label of labels) frequencies.set(label, (frequencies.get(label) ?? 0) + 1);
  return rows.map((row, index) => [...row, frequencies.get(labels[index]) === 1 ? labels[index] : `${labels[index]} (${row[id].trim()})`]);
}

// Yukari 3 calls the calculation identifier ID; YDT stores it as code.
// Keep studentID (the institutional student number) separate.
function normalizeStudentCodeColumn(value: string): string {
  const trimmed = value.trim();
  return /^(?:id|code)$/i.test(trimmed) ? "code" : trimmed;
}

function readRoster(source: string) {
  const [header, ...rows] = readCsv(source);
  const aliases = new Map([["studentId", "studentID"], ["respondentUsername", "userName"], ["classId", "class"], ["Class", "class"], ["team", "group"], ["Team", "group"], ["Group", "group"]]);
  const columns = header?.map(normalizeStudentCodeColumn).map(value => aliases.get(value) ?? value) ?? [];
  if (!columns.length) throw new Error(uiText("名簿が空です。"));
  if (columns.some(column => !column) || new Set(columns).size !== columns.length) {
    throw new Error(uiText("CSVの1行目に空欄または重複した列名があります。"));
  }

  const required = ["studentID", "name", "userName", ...(columns.includes("shortDisplay") ? ["shortDisplay"] : [])];
  if (columns.includes("code") && !columns.includes("shortDisplay")) throw new Error(uiText("確定名簿に shortDisplay 列がありません。"));
  const flags = ["plus", "minus"].flatMap(key => columns.includes(key) ? [{ key, index: columns.indexOf(key) }] : []);
  const rules = required.map(name => {
    const column = columns.indexOf(name);
    if (column === -1) throw new Error(uiText("必須列「{{0}}」がありません。", name));
    return { name, column, seen: new Map<string, number>() };
  });
  const isBlank = (row: string[]) => row.every(cell => !cell.trim());
  const students = rows.filter(row => !isBlank(row));
  if (!students.length) throw new Error(uiText("名簿に学生の行がありません。"));

  const errors: string[] = [];
  rows.forEach((row, index) => {
    if (isBlank(row)) return;
    const line = index + 2;
    if (row.length !== columns.length) {
      errors.push(uiText("{{0}}行目の列数は{{1}}です。ヘッダーの{{2}}列と一致させてください。", line, row.length, columns.length));
      return;
    }
    for (const { key, index } of flags) {
      if (!["", "0", "1"].includes(row[index].trim())) errors.push(uiText("{{0}}行目「{{1}}」は0、1、または空欄にしてください。", line, key));
    }
    for (const { name, column, seen } of rules) {
      const value = row[column].trim();
      const label = uiText("{{0}}行目「{{1}}」", line, name);
      if (!value) errors.push(uiText("{{0}}が空欄です。", label));
      else if (name !== "name") {
        const key = name === "userName" ? value.toLowerCase() : value;
        const first = seen.get(key);
        if (first !== undefined) errors.push(uiText("{{0}}が{{1}}行目と重複しています。", label, first));
        else seen.set(key, line);
      }
    }
  });
  if (errors.length) {
    throw new Error(errors.slice(0, 12).join("\n") + (errors.length > 12 ? uiText("\nほか{{0}}件", errors.length - 12) : ""));
  }
  const classId = rosterClass(columns, students);
  if (columns.includes("shortDisplay")) return { columns, rows: students, classId };
  return { columns: [...columns, "shortDisplay"], rows: addShortDisplays(columns, students), classId };
}
