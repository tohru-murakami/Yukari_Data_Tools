const responsePicker = document.querySelector<HTMLInputElement>("#response-file")!;
const responseDrop = document.querySelector<HTMLElement>("#response-drop")!;
const responseStatus = document.querySelector<HTMLElement>("#response-status")!;
const responseMapping = document.querySelector<HTMLElement>("#response-mapping")!;
const responseCutoff = document.querySelector<HTMLInputElement>("#response-cutoff")!;
const saveResponses = document.querySelector<HTMLButtonElement>("#save-yukari-responses")!;
const responseOutput = document.querySelector<HTMLElement>("#response-group-outputs")!;
const responseZone = document.querySelector<HTMLSelectElement>("#response-zone")!;
const responseDateOrder = document.querySelector<HTMLSelectElement>("#response-date-order")!;
const responseRosterStatus = document.querySelector<HTMLElement>("#response-roster-status")!;
const responseSelectors = new Map<ResponseColumn, HTMLSelectElement>();
let records: string[][] | undefined;
let responseRequest = 0;

for (const { key, label } of responseFields) {
  const field = document.createElement("label");
  const select = document.createElement("select");
  select.id = `response-${key}`;
  field.append(label, select);
  responseMapping.append(field);
  responseSelectors.set(key, select);
}

function checkResponses(download = false) {
  saveResponses.disabled = true;
  responseOutput.replaceChildren();
  const roster = formRoster ?? assignment;
  const groupMode = Boolean(roster?.groupRoster);
  responseSelectors.get("group")!.parentElement!.hidden = !groupMode;
  saveResponses.hidden = groupMode;
  responseRosterStatus.textContent = roster
    ? uiText("使用する名簿 {{0}}（{{1}}人・{{2}}）", roster.fileName, roster.rows.length, groupMode ? uiText("グループ別") : uiText("単一クラス（所属グループの指定は不要）"))
    : uiText("「フォーム準備」または「学生名簿」で、フォーム作成時の確定名簿を読み込んでください。");
  if (!records) return;
  if (!roster) {
    responseStatus.textContent = uiText("確定名簿を読み込んでから変換してください。");
    return;
  }
  try {
    const offset = Number(responseZone.value);
    const cutoff = responseCutoff.value ? readResponseDate(responseCutoff.value, offset) : Infinity;
    if (Number.isNaN(cutoff)) throw new Error(uiText("締切日時を確認してください。"));
    const mapping = Object.fromEntries([...responseSelectors].map(([key, select]) => [key, Number(select.value)])) as ResponseColumns;
    if (groupMode && mapping.group === -1) {
      throw new Error(uiText("所属グループの列を選んでください。単一クラスの回答を変換する場合は、その確定名簿を読み込んでください。「フォーム準備」で別の名簿を指定している場合は、そこでクリアできます。"));
    }
    const result = convertResponses(roster, records, mapping, cutoff, Number(getSettings().constants.blankScore),
      offset, responseDateOrder.value === "day-first");
    responseStatus.textContent = [
      uiText("採用 {{0}}人・未回答扱い {{1}}人", result.accepted, result.missing),
      uiText("重複で除外 {{0}}件・締切後 {{1}}件・名簿との未照合 {{2}}件", result.duplicates, result.late, result.unmatched.length),
      ...(result.unmatched.length ? [uiText("未照合のCSV行（除外） {{0}}{{1}}", result.unmatched.slice(0, 10).join("、"), result.unmatched.length > 10 ? uiText(" ほか") : "")] : []),
      ...(groupMode ? [uiText("所属グループ不一致 {{0}}件（未回答扱い）", result.groupMismatches.length)] : []),
      ...result.groupMismatches.slice(0, 10).map(({ line, expected, selected }) =>
        uiText("CSVの{{0}}行目：名簿は {{1}}、回答は {{2}}", line, expected, selected || uiText("空欄"))),
      ...(result.groupMismatches.length > 10 ? [uiText("ほか")] : []),
    ].join("\n");
    if (!result.accepted) {
      responseStatus.textContent += uiText("\n採用できる回答がありません。");
      return;
    }
    const save = (output: typeof result.outputs[number]) => {
      const filename = sampleCsvName("3-yukari3_input", roster.classId, groupMode, output.accepted + output.missing, output.group);
      downloadFile(filename, output.csv, "text/csv;charset=utf-8");
    };
    if (groupMode) {
      for (const output of result.outputs) {
        const row = document.createElement("div");
        row.className = "actions";
        const stats = document.createElement("span");
        stats.textContent = uiText("グループ {{0}}　採用 {{1}}人・未回答扱い {{2}}人", output.group, output.accepted, output.missing);
        const button = document.createElement("button");
        button.className = "primary";
        button.textContent = uiText("{{0}} のCSVを保存", output.group);
        button.addEventListener("click", () => save(output));
        row.append(stats, button);
        responseOutput.append(row);
      }
    } else {
      saveResponses.disabled = false;
      if (download) save(result.outputs[0]);
    }
  } catch (error) {
    responseStatus.textContent = (error as Error).message;
  }
}

async function loadResponseFile(file: File) {
  const request = ++responseRequest;
  records = undefined;
  saveResponses.disabled = true;
  responseMapping.hidden = true;
  responseOutput.replaceChildren();
  responseStatus.textContent = uiText("読み込み中…");
  try {
    const source = new TextDecoder("utf-8", { fatal: true }).decode(await file.arrayBuffer());
    if (request !== responseRequest) return;
    const parsed = readCsv(source);
    if (!parsed[0] || parsed[0].length < 5) throw new Error(uiText("Googleフォームから取得したCSVを選んでください。"));
    records = parsed;
    for (const { key, matches } of responseFields) {
      const select = responseSelectors.get(key)!;
      const options = parsed[0].map((label, index) => new Option(label, String(index)));
      const hits = parsed[0].flatMap((label, index) => matches.test(label.trim()) ? [index] : []);
      select.replaceChildren(new Option(uiText("列を選択"), "-1"), ...options);
      select.value = hits.length === 1 ? String(hits[0]) : "-1";
    }
    const timestampColumn = Number(responseSelectors.get("timestamp")!.value);
    if (timestampColumn >= 0) {
      const dates = parsed.slice(1).flatMap(row => {
        const date = /^(\d{1,2})[/-](\d{1,2})[/-]\d{4}\s/.exec(row[timestampColumn]?.trim() ?? "");
        return date ? [[Number(date[1]), Number(date[2])]] : [];
      });
      if (dates.some(([day]) => day > 12) && dates.every(([, month]) => month <= 12)) {
        responseDateOrder.value = "day-first";
      }
    }
    responseMapping.hidden = false;
    checkResponses();
  } catch (error) {
    if (request === responseRequest) responseStatus.textContent = uiText("回答CSVを読み込めませんでした。 {{0}}", (error as Error).message);
  }
}

document.querySelector("#choose-responses")!.addEventListener("click", () => responsePicker.click());
responsePicker.addEventListener("change", () => {
  const file = responsePicker.files?.[0];
  responsePicker.value = "";
  if (file) void loadResponseFile(file);
});
responseDrop.addEventListener("dragover", event => event.preventDefault());
responseDrop.addEventListener("drop", event => {
  event.preventDefault();
  const files = event.dataTransfer?.files;
  if (files?.length === 1) void loadResponseFile(files[0]);
  else if (files?.length) {
    responseRequest++;
    records = undefined;
    responseMapping.hidden = true;
    responseOutput.replaceChildren();
    saveResponses.disabled = true;
    responseStatus.textContent = uiText("CSVを1ファイルずつ読み込んでください。");
  }
});
responseMapping.addEventListener("change", () => checkResponses());
responseCutoff.addEventListener("input", () => checkResponses());
responseZone.addEventListener("change", () => checkResponses());
responseDateOrder.addEventListener("change", () => checkResponses());
document.querySelector('[data-panel="responses-panel"]')!.addEventListener("click", () => checkResponses());
saveResponses.addEventListener("click", () => checkResponses(true));

const cutoffCalendar = document.querySelector<HTMLDetailsElement>("#cutoff-calendar")!;
const cutoffMonth = document.querySelector<HTMLElement>("#cutoff-month")!;
const cutoffDays = document.querySelector<HTMLTableElement>("#cutoff-days")!;
let calendarMonth = cutoffToday();
calendarMonth.setUTCDate(1);

function cutoffToday(): Date {
  return new Date(Date.now() + Number(responseZone.value) * 3_600_000);
}

function cutoffDateKey(date: Date): string {
  return date.toISOString().slice(0, 10).replaceAll("-", "/");
}

function selectedCutoffDate(): Date | undefined {
  const timestamp = readResponseDate(responseCutoff.value, 0);
  return Number.isFinite(timestamp) ? new Date(timestamp) : undefined;
}

function setCutoffDay(date?: Date) {
  const time = selectedCutoffDate()?.toISOString().slice(11, 16) ?? "00:00";
  responseCutoff.value = date ? `${cutoffDateKey(date)} ${time}` : "";
  cutoffCalendar.open = false;
  responseCutoff.focus();
  checkResponses();
}

function renderCutoffCalendar() {
  const locale = interfaceLanguageSelect.value;
  const monthFormat = new Intl.DateTimeFormat(locale, { year: "numeric", month: "long", timeZone: "UTC" });
  const weekdayFormat = new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: "UTC" });
  const dateFormat = new Intl.DateTimeFormat(locale, { dateStyle: "full", timeZone: "UTC" });
  const firstDay = calendarMonth.getUTCDay();
  const year = calendarMonth.getUTCFullYear(), month = calendarMonth.getUTCMonth();
  const days = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const today = cutoffDateKey(cutoffToday());
  const selected = selectedCutoffDate();
  cutoffMonth.textContent = monthFormat.format(calendarMonth);
  cutoffDays.replaceChildren();
  const headers = cutoffDays.createTHead().insertRow();
  for (let day = 0; day < 7; day++) {
    const th = document.createElement("th");
    th.scope = "col";
    th.textContent = weekdayFormat.format(new Date(Date.UTC(2024, 0, 7 + day)));
    headers.append(th);
  }

  const body = cutoffDays.createTBody();
  for (let week = 0; week < Math.ceil((firstDay + days) / 7); week++) {
    const row = body.insertRow();
    for (let column = 0; column < 7; column++) {
      const cell = row.insertCell();
      const day = week * 7 + column - firstDay + 1;
      if (day < 1 || day > days) continue;
      const date = new Date(Date.UTC(year, month, day));
      const key = cutoffDateKey(date);
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = String(day);
      button.setAttribute("aria-label", dateFormat.format(date));
      button.setAttribute("aria-pressed", String(selected !== undefined && cutoffDateKey(selected) === key));
      if (key === today) button.setAttribute("aria-current", "date");
      button.addEventListener("click", () => setCutoffDay(date));
      cell.append(button);
    }
  }
}

cutoffCalendar.addEventListener("toggle", () => {
  if (!cutoffCalendar.open) return;
  const date = selectedCutoffDate() ?? cutoffToday();
  calendarMonth = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1));
  renderCutoffCalendar();
});
for (const [id, offset] of [["#cutoff-prev", -1], ["#cutoff-next", 1]] as const) {
  document.querySelector(id)!.addEventListener("click", () => {
    calendarMonth.setUTCMonth(calendarMonth.getUTCMonth() + offset);
    renderCutoffCalendar();
  });
}
document.querySelector("#cutoff-clear")!.addEventListener("click", () => setCutoffDay());
document.querySelector("#cutoff-today")!.addEventListener("click", () => setCutoffDay(cutoffToday()));
responseZone.addEventListener("change", () => { if (cutoffCalendar.open) renderCutoffCalendar(); });
