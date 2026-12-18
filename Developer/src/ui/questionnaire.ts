const settingsForm = document.querySelector<HTMLFormElement>("#form-settings")!;
const settingsStatus = document.querySelector<HTMLElement>("#settings-status")!;
const previewStatus = document.querySelector<HTMLElement>("#preview-status")!;
const settingsFile = document.querySelector<HTMLInputElement>("#settings-file")!;
const settingsKey = "yukari-data-tools.form-settings.v1";

const settingFields = [
  ["variables", "activity", "授業・活動名", "text"],
  ["variables", "deadline", "回答締切", "text"],
  ["variables", "officialEnd", "所定の終了時刻", "text"],
  ["variables", "teamSize", "班の標準人数", "number"],
  ["variables", "retention", "保管期間", "text"],
  ["constants", "rowsPerPage", "評価ページ1枚あたりの人数", "number"],
  ["constants", "blankScore", "空欄の評価値", "number"],
  ["constants", "lowScoreGuide", "評価1・2の割合の目安", "text"],
] as const;
const settingInputs = new Map<string, HTMLInputElement>();
for (const [, key, label, type] of settingFields) {
  const wrapper = document.createElement("label");
  const input = document.createElement("input");
  input.type = type;
  input.name = key;
  if (type === "number") input.min = "1";
  wrapper.append(label, input);
  document.querySelector("#setting-fields")!.append(wrapper);
  settingInputs.set(key, input);
}

function refreshSettingDefaults() {
  const defaults = defaultFormSettings();
  const language = interfaceLanguageSelect.value as AppLanguage;
  for (const [section, key] of settingFields) {
    const input = settingInputs.get(key)!;
    const fallback = defaults[section][key];
    input.placeholder = typeof fallback === "string"
      ? translateText(FORM_TRANSLATIONS, language, fallback)
      : String(fallback ?? "");
  }
  responseCutoff.lang = language;
}

function fillSettings(settings: FormSettings) {
  const defaults = defaultFormSettings();
  for (const [section, key] of settingFields) {
    const value = settings[section][key];
    settingInputs.get(key)!.value = value === defaults[section][key] ? "" : String(value ?? "");
  }
}

function getSettings() {
  const raw = { schemaVersion: 1, variables: {}, constants: {} } as
    { schemaVersion: number; variables: FormSettings["variables"]; constants: FormSettings["constants"] };
  const defaults = defaultFormSettings();
  for (const [section, key, , type] of settingFields) {
    const value = settingInputs.get(key)!.value.trim();
    raw[section][key] = !value ? defaults[section][key] : type === "number" ? Number(value) : value;
  }
  return validateFormSettings(raw);
}

function persistSettings(settings: FormSettings) {
  try {
    localStorage.setItem(settingsKey, JSON.stringify({ schemaVersion: 1, ...settings }));
    settingsStatus.textContent = uiText("設定を自動保存しました。");
  } catch {
    settingsStatus.textContent = uiText("ブラウザに自動保存できません。設定JSONは保存できます。");
  }
}

fillSettings(defaultFormSettings());
try {
  const stored = localStorage.getItem(settingsKey);
  if (stored) fillSettings(validateFormSettings(JSON.parse(stored)));
} catch {
  settingsStatus.textContent = uiText("保存済みの設定を読み込めませんでした。");
}
settingsForm.addEventListener("submit", event => event.preventDefault());
settingsForm.addEventListener("input", () => {
  try { persistSettings(getSettings()); }
  catch { settingsStatus.textContent = uiText("設定を入力してください。有効な値がそろうと自動保存します。"); }
});

document.querySelector("#export-settings")!.addEventListener("click", () => {
  try {
    downloadFile("Yukari_Settings.json", JSON.stringify({ schemaVersion: 1, ...getSettings() }, null, 2) + "\n", "application/json");
  } catch (error) { settingsStatus.textContent = (error as Error).message; }
});
document.querySelector("#choose-settings")!.addEventListener("click", () => settingsFile.click());
async function importSettings(file: File) {
  try {
    const settings = validateFormSettings(JSON.parse(await file.text()));
    fillSettings(settings);
    persistSettings(settings);
  } catch (error) { settingsStatus.textContent = uiText("設定を読み込めませんでした。 {{0}}", (error as Error).message); }
}
settingsFile.addEventListener("change", () => {
  const file = settingsFile.files?.[0];
  settingsFile.value = "";
  if (file) void importSettings(file);
});
const settingsDrop = document.querySelector<HTMLElement>("#settings-drop")!;
settingsDrop.addEventListener("dragover", event => event.preventDefault());
settingsDrop.addEventListener("drop", event => {
  event.preventDefault();
  const files = event.dataTransfer?.files;
  if (files?.length === 1) void importSettings(files[0]);
  else if (files?.length) settingsStatus.textContent = uiText("設定JSONは1ファイルずつ読み込んでください。");
});

const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>("[data-panel]"));
for (const tab of tabs) tab.addEventListener("click", () => {
  for (const button of tabs) {
    const selected = button === tab;
    button.setAttribute("aria-selected", String(selected));
    button.tabIndex = selected ? 0 : -1;
    document.getElementById(button.dataset.panel!)!.hidden = !selected;
  }
});

document.querySelector(".tabs")!.addEventListener("keydown", event => {
  const { key } = event as KeyboardEvent;
  const current = tabs.indexOf(document.activeElement as HTMLButtonElement);
  if (current < 0 || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(key)) return;
  event.preventDefault();
  const next = key === "Home" ? 0 : key === "End" ? tabs.length - 1
    : (current + (key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
  tabs[next].click();
  tabs[next].focus();
});

function displayQuestionnaire(tab: Window, questionnaire: ReturnType<typeof buildQuestionnairePreview>) {
  const doc = tab.document;
  doc.documentElement.lang = questionnaire.language;
  const formText = (text: string) => translateText(FORM_TRANSLATIONS, questionnaire.language, text);
  doc.title = questionnaire.title;
  const viewport = doc.createElement("meta");
  viewport.name = "viewport";
  viewport.content = "width=device-width, initial-scale=1";
  doc.head.append(viewport, document.querySelector("style")!.cloneNode(true));
  const element = <K extends keyof HTMLElementTagNameMap>(name: K, text?: string) => {
    const node = doc.createElement(name);
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const container = element("main");
  doc.body.replaceChildren(container);
  const heading = element("h1", questionnaire.title);
  const notice = element("p", formText("プレビュー。回答は送信・保存されません。"));
  const pages = questionnaire.pages.map(page => {
    const section = element("section");
    section.dataset.page = page.id;
    section.append(element("h2", page.title), ...page.description.map(line => element("p", line)));
    if (page.grid) {
      const { title, description, columns, rows } = page.grid;
      const box = element("div");
      box.className = "preview-grid";
      const table = element("table");
      table.setAttribute("aria-label", title);
      const header = table.createTHead().insertRow();
      header.append(element("th", formText("履修生")), ...columns.map(column => element("th", column.label)));
      const body = table.createTBody();
      rows.forEach((row, index) => {
        const tr = body.insertRow();
        const label = element("th", row);
        label.scope = "row";
        tr.append(label);
        for (const column of columns) {
          const input = element("input");
          input.type = "radio";
          input.name = `${page.id}-${index}`;
          input.setAttribute("aria-label", `${row} ${column.label}`);
          tr.insertCell().append(input);
        }
      });
      box.append(table);
      section.append(element("h3", title), element("p", description), box);
    }
    for (const question of page.questions) {
      const group = element("fieldset");
      group.append(element("legend", question.title + (question.required ? formText("（必須）") : "")),
        element("p", question.description));
      question.options.forEach(option => {
        const label = element("label");
        const input = element("input");
        input.type = "radio";
        input.name = question.id;
        input.value = String(option.value);
        label.append(input, " " + option.label);
        group.append(label);
      });
      section.append(group);
    }
    section.className = "preview-page";
    return section;
  });
  const progress = element("p");
  const feedback = element("p");
  feedback.setAttribute("role", "status");
  const nav = element("div");
  nav.className = "actions";
  const previous = element("button", formText("戻る"));
  const next = element("button", formText("次へ"));
  next.className = "primary";
  nav.append(previous, next);
  container.append(heading, notice, ...pages, progress, nav, feedback);

  let position = 0;
  const history: number[] = [];
  function showPage() {
    pages.forEach((page, index) => { page.hidden = index !== position; });
    previous.disabled = !history.length;
    next.textContent = questionnaire.pages[position].id === "finish" ? formText("送信") : formText("次へ");
    progress.textContent = formText("{{current}} / {{total}} ページ").replace("{{current}}", String(position + 1)).replace("{{total}}", String(pages.length));
    feedback.textContent = "";
    tab.scrollTo(0, 0);
  }
  previous.addEventListener("click", () => {
    const target = history.pop();
    if (target !== undefined) position = target;
    showPage();
  });
  next.addEventListener("click", () => {
    const page = questionnaire.pages[position];
    if (page.id === "finish") {
      feedback.textContent = formText("プレビューを完了しました。");
      return;
    }
    const choice = page.questions.find(question => question.required);
    const selected = choice ? pages[position].querySelector<HTMLInputElement>(`input[name="${choice.id}"]:checked`) : null;
    if (choice && !selected) {
      feedback.textContent = formText("必須の項目を選んでください。");
      return;
    }
    const target = choice?.options.find(option => String(option.value) === selected?.value)?.navigation?.pageId
      ?? page.nextPageId;
    const nextIndex = target ? questionnaire.pages.findIndex(candidate => candidate.id === target) : position + 1;
    if (nextIndex < 0 || nextIndex >= pages.length) return;
    history.push(position);
    position = nextIndex;
    showPage();
  });
  showPage();
}

const formRosterFile = document.querySelector<HTMLInputElement>("#form-roster-file")!;
const formRosterDrop = document.querySelector<HTMLElement>("#form-roster-drop")!;
const formRosterStatus = document.querySelector<HTMLElement>("#form-roster-status")!;
const clearFormRoster = document.querySelector<HTMLButtonElement>("#clear-form-roster")!;
let formRoster: RosterAssignment | undefined;
let formRosterRequest = 0;

function showFormRosterSource() {
  const roster = formRoster ?? assignment;
  formRosterStatus.textContent = roster
    ? uiText("使用する名簿 {{0}}（{{1}}人{{2}}）", roster.fileName, roster.rows.length, roster.classId ? uiText("、クラス {{0}}", roster.classId) : "")
    : uiText("確定名簿CSVを読み込むか、「学生名簿」タブで名簿を読み込んでください。");
  clearFormRoster.disabled = !formRoster;
}

async function loadFormRoster(file: File) {
  const request = ++formRosterRequest;
  formRosterStatus.textContent = uiText("確定名簿を読み込んでいます…");
  clearFormRoster.disabled = false;
  try {
    const csv = new TextDecoder("utf-8", { fatal: true }).decode(await file.arrayBuffer());
    if (request !== formRosterRequest) return;
    formRoster = createRosterAssignment(csv, file.name, true);
    showFormRosterSource();
    previewStatus.textContent = "";
    formExportStatus.textContent = "";
  } catch (error) {
    if (request !== formRosterRequest) return;
    showFormRosterSource();
    formRosterStatus.textContent = uiText("読み込めませんでした。 {{0}} {{1}}", (error as Error).message, formRosterStatus.textContent);
  }
}

document.querySelector("#tab-form")!.addEventListener("click", showFormRosterSource);
document.querySelector("#choose-form-roster")!.addEventListener("click", () => formRosterFile.click());
formRosterFile.addEventListener("change", () => {
  const file = formRosterFile.files?.[0];
  formRosterFile.value = "";
  if (file) void loadFormRoster(file);
});
clearFormRoster.addEventListener("click", () => {
  formRosterRequest++;
  formRoster = undefined;
  showFormRosterSource();
  previewStatus.textContent = "";
  formExportStatus.textContent = "";
});
formRosterDrop.addEventListener("dragover", event => event.preventDefault());
formRosterDrop.addEventListener("drop", event => {
  event.preventDefault();
  const files = event.dataTransfer?.files;
  if (files?.length === 1) void loadFormRoster(files[0]);
  else if (files?.length) formRosterStatus.textContent = uiText("確定名簿CSVを1ファイルずつ読み込んでください。");
});

document.querySelector("#open-preview")!.addEventListener("click", () => {
  try {
    const roster = formRoster ?? assignment;
    if (!roster) throw new Error(uiText("確定名簿CSVを読み込んでください。"));
    const questionnaire = buildQuestionnairePreview(roster, getSettings(), formLanguage());
    const tab = window.open("", "_blank");
    if (!tab) throw new Error(uiText("新しいタブを開けませんでした。ブラウザの設定を確認してください。"));
    tab.opener = null;
    displayQuestionnaire(tab, questionnaire);
    previewStatus.textContent = uiText("プレビューを新しいタブに表示しました。");
  } catch (error) { previewStatus.textContent = (error as Error).message; }
});

const formExportStatus = document.querySelector<HTMLElement>("#form-export-status")!;
const formExports = [
  { button: "#save-manual-form", name: "Yukari_Form_Draft.txt", format: manualFormText },
  { button: "#save-google-form", name: "Yukari_Google_Form.gs", format: googleFormScript },
];
for (const { button, name, format } of formExports) {
  document.querySelector(button)!.addEventListener("click", () => {
    try {
      const roster = formRoster ?? assignment;
      if (!roster) throw new Error(uiText("確定名簿CSVを読み込んでください。"));
      const questionnaire = buildQuestionnairePreview(roster, getSettings(), formLanguage());
      const filename = name.replace(/(\.[^.]+)$/, extension => classSuffix(roster.classId) + extension);
      downloadFile(filename, format(questionnaire), "text/plain;charset=utf-8");
      formExportStatus.textContent = uiText("{{0}}を書き出しました。", filename);
    } catch (error) {
      formExportStatus.textContent = (error as Error).message;
    }
  });
}
