declare const DEMO_ROSTERS: Record<AppLanguage, string>;

const picker = document.querySelector<HTMLInputElement>("#roster-file")!;
const dropZone = document.querySelector<HTMLElement>("#roster-drop")!;
const tableArea = document.querySelector<HTMLElement>(".table-area")!;
const rosterTable = document.querySelector<HTMLTableElement>("#roster-table")!;
const statusMessage = document.querySelector<HTMLElement>("#app-status")!;
const clearButton = document.querySelector<HTMLButtonElement>("#clear-roster")!;
let currentRequest = 0;

const codeActions = document.querySelector<HTMLElement>("#code-actions")!;
const codeMethod = document.querySelector<HTMLSelectElement>("#code-method")!;
const rerollButton = document.querySelector<HTMLButtonElement>("#reroll-codes")!;

interface RosterAssignment {
  columns: string[];
  rows: string[][];
  ids: string[];
  names: string[];
  codes: string[];
  date: string;
  revision: number;
  fileName: string;
  restored: boolean;
  codeMethod: "sequential" | "random" | "existing";
  classId: string;
  assignmentId?: string;
  groupRoster?: GroupRoster;
}

let assignment: RosterAssignment | undefined;

function confirmedRosterRows(current: RosterAssignment): string[][] {
  const metadata = current.assignmentId ? ["AssignmentID"] : [];
  return [["code", ...current.columns, ...metadata], ...current.rows.map((row, index) =>
    [current.codes[index], ...row, ...(current.assignmentId ? [current.assignmentId] : [])])];
}

function renderRoster(current: RosterAssignment) {
  const { fileName, date, restored, revision } = current;
  const [columns, ...rows] = confirmedRosterRows(current);
  rosterTable.replaceChildren();
  const heading = rosterTable.createTHead().insertRow();
  for (const column of columns) {
    const cell = document.createElement("th");
    cell.scope = "col";
    cell.textContent = column;
    heading.append(cell);
  }
  const body = rosterTable.createTBody();
  for (const row of rows) {
    const tableRow = body.insertRow();
    for (const value of row) tableRow.insertCell().textContent = value;
  }
  tableArea.hidden = false;
  rosterTable.hidden = false;
  codeActions.hidden = false;
  codeMethod.value = current.codeMethod;
  rerollButton.hidden = current.codeMethod !== "random";
  rerollButton.disabled = rows.length < 2;
  for (const option of Array.from(codeMethod.options)) {
    option.disabled = option.value === "existing" ? !current.restored : current.restored;
  }
  const detail = restored ? uiText("保存済みの学生コードを引き継ぎました。")
    : revision ? uiText("学生コードを振り直しました（{{0}}回目）。両方のCSVを保存し直してください。", revision)
    : current.codeMethod === "sequential" ? uiText("学籍番号順に学生コードを割り付けました。")
    : uiText("学生コードの割付基準日（日本時間） {{0}}", date);
  const mode = current.groupRoster
    ? uiText("グループ内回答型　{{0}}グループ{{1}}\n", new Set(current.groupRoster.groups.filter(Boolean)).size, current.groupRoster.groups.includes("") ? uiText("（グループ未指定あり）") : "") : "";
  statusMessage.textContent = uiText("{{0}}{{1}}{{2}} — {{3}}人を読み込みました。\n{{4}}", current.classId ? uiText("クラス {{0}}\n", current.classId) : "", mode, fileName, rows.length, detail);
}

function createRosterAssignment(csv: string, fileName: string, requireSavedCodes = false): RosterAssignment {
  const roster = readRoster(csv);
  const date = assignmentDate();
  const ids = roster.rows.map(row => row[roster.columns.indexOf("studentID")].trim());
  const names = roster.rows.map(row => row[roster.columns.indexOf("name")].trim());
  const groupRoster = readGroupRoster(roster);
  const restored = savedCodes(roster, groupRoster);
  const codeColumn = roster.columns.indexOf("code");
  const assignmentId = readAssignmentId(roster.columns, roster.rows);
  if (assignmentId && !restored) throw new Error(uiText("割付ID付き名簿には学生コードが必要です。"));
  const metadataColumn = roster.columns.findIndex(column => column.toLowerCase() === "assignmentid");
  if (requireSavedCodes && !restored) throw new Error(uiText("code と shortDisplay が入った確定名簿CSVを選んでください。"));
  return {
    columns: roster.columns.filter((_, index) => index !== codeColumn && index !== metadataColumn),
    rows: roster.rows.map(row => row.filter((_, index) => index !== codeColumn && index !== metadataColumn)),
    assignmentId: restored ? assignmentId : newAssignmentId(),
    ids, names, date, fileName, revision: 0,
    classId: roster.classId, groupRoster, codes: restored ?? sequentialCodes(ids, groupRoster),
    codeMethod: restored ? "existing" : "sequential",
    restored: restored !== undefined,
  };
}

function showRoster(csv: string, fileName: string) {
  assignment = createRosterAssignment(csv, fileName);
  renderRoster(assignment);
  renderAdjustmentOutput(assignment);
}

function resetRoster() {
  assignment = undefined;
  resetAdjustments();
  rosterTable.replaceChildren();
  tableArea.hidden = true;
  tableArea.scrollTop = 0;
  rosterTable.hidden = true;
  codeActions.hidden = true;
}

function sampleCsvName(prefix: string, classId: string, grouped: boolean, count: number,
                       group = "", candidate = ""): string {
  const scope = grouped ? "groups_to_teams" : "single_class";
  return `${prefix}_${scope}${classSuffix(classId)}${classSuffix(group)}_${count}${classSuffix(candidate)}.csv`;
}

function downloadFile(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.download = filename;
  link.href = url;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

rerollButton.addEventListener("click", () => {
  const current = assignment;
  if (!current || current.codeMethod !== "random" || current.rows.length < 2) return;
  const previous = current.codes;
  do {
    current.revision++;
    current.codes = assignRosterCodes(current.ids, current.date, current.revision, current.groupRoster);
  } while (current.codes.every((code, index) => code === previous[index]));
  current.assignmentId = newAssignmentId();
  renderRoster(current);
  renderAdjustmentOutput(current);
});

document.querySelector("#save-roster")!.addEventListener("click", () => {
  const current = assignment;
  if (!current) return;
  const filename = sampleCsvName("1-coded", current.classId, Boolean(current.groupRoster), current.rows.length);
  downloadFile(filename, writeCsv(confirmedRosterRows(current)), "text/csv;charset=utf-8");
});

codeMethod.addEventListener("change", () => {
  const current = assignment;
  if (!current || current.restored || codeMethod.value === "existing") return;
  current.codeMethod = codeMethod.value === "random" ? "random" : "sequential";
  current.revision = 0;
  current.codes = current.codeMethod === "random"
    ? assignRosterCodes(current.ids, current.date, 0, current.groupRoster)
    : sequentialCodes(current.ids, current.groupRoster);
  current.assignmentId = newAssignmentId();
  renderRoster(current);
  renderAdjustmentOutput(current);
});
document.querySelector("#download-roster-template")!.addEventListener("click", () => {
  downloadFile("Yukari_Roster_Template.csv", writeCsv([rosterTemplateColumns]), "text/csv;charset=utf-8");
});

async function loadRoster(name: string, read: () => string | Promise<string>) {
  const request = ++currentRequest;
  resetRoster();
  clearButton.disabled = false;
  statusMessage.textContent = uiText("読み込み中…");
  try {
    const csv = await read();
    if (request === currentRequest) showRoster(csv, name);
  } catch (error) {
    if (request === currentRequest) {
      statusMessage.textContent = error instanceof Error ? error.message : uiText("名簿を読み込めませんでした。");
    }
  }
}

function loadFile(file: File) {
  return loadRoster(file.name, async () => {
    const bytes = await file.arrayBuffer();
    try {
      return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    } catch {
      throw new Error(uiText("名簿をUTF-8のCSVとして保存してください。"));
    }
  });
}

document.querySelector("#choose-roster")!.addEventListener("click", () => picker.click());
document.querySelector("#demo-roster")!.addEventListener("click", () => void loadRoster(uiText("架空名簿"), () => DEMO_ROSTERS[interfaceLanguageSelect.value as AppLanguage]));
clearButton.addEventListener("click", () => {
  currentRequest++;
  resetRoster();
  clearButton.disabled = true;
  statusMessage.textContent = "";
});
picker.addEventListener("change", () => {
  const file = picker.files?.[0];
  picker.value = "";
  if (file) void loadFile(file);
});
dropZone.addEventListener("dragover", event => event.preventDefault());
dropZone.addEventListener("drop", event => {
  event.preventDefault();
  const files = event.dataTransfer?.files;
  if (files?.length === 1) void loadFile(files[0]);
  else if (files?.length) void loadRoster("", () => { throw new Error(uiText("CSVを1ファイルずつ読み込んでください。")); });
});
