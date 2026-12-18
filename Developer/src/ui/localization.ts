type AppLanguage = "ja" | "en" | "id";
type Translations = Record<string, [string, string]>;
declare const INTERFACE_TRANSLATIONS: Translations;
declare const FORM_TRANSLATIONS: Translations;

function translateText(dictionary: Translations, language: AppLanguage, text: string): string {
  if (language === "ja") return text;
  return dictionary[text]?.[language === "en" ? 0 : 1] ?? text;
}

function rememberLanguage(key: string, select: HTMLSelectElement) {
  try {
    const stored = localStorage.getItem(key);
    if (stored === "ja" || stored === "en" || stored === "id") select.value = stored;
  } catch { /* The selector still works without browser storage. */ }
  select.addEventListener("change", () => {
    try { localStorage.setItem(key, select.value); } catch { /* Optional persistence. */ }
  });
}

const interfaceLanguageSelect = document.querySelector<HTMLSelectElement>("#interface-language")!;
const formLanguageSelect = document.querySelector<HTMLSelectElement>("#form-language")!;
rememberLanguage("yukari-data-tools.interface-language", interfaceLanguageSelect);
rememberLanguage("yukari-data-tools.form-language", formLanguageSelect);

function formLanguage(): AppLanguage {
  return formLanguageSelect.value as AppLanguage;
}

function uiText(text: string, ...values: (string | number | undefined)[]): string {
  return translateText(INTERFACE_TRANSLATIONS, interfaceLanguageSelect.value as AppLanguage, text)
    .replace(/\{\{(\d+)\}\}/g, (token, index: string) => String(values[Number(index)] ?? token));
}

const interfaceNodes = new Map<Node, string>();
function applyInterfaceLanguage() {
  document.documentElement.lang = interfaceLanguageSelect.value;
  refreshSettingDefaults();
  if (!interfaceNodes.size) {
    const walker = document.createTreeWalker(document.querySelector("main")!, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const value = node.nodeValue ?? "";
      if (Object.hasOwn(INTERFACE_TRANSLATIONS, value.trim())) interfaceNodes.set(node, value);
    }
  }
  for (const [node, value] of interfaceNodes) node.nodeValue = value.replace(value.trim(), uiText(value.trim()));
  for (const element of Array.from(document.querySelectorAll<HTMLElement>("main [aria-label]"))) {
    const source = element.dataset.originalLabel ?? element.getAttribute("aria-label")!;
    element.dataset.originalLabel = source;
    element.setAttribute("aria-label", uiText(source));
  }
}

interfaceLanguageSelect.addEventListener("change", () => {
  applyInterfaceLanguage();
  if (assignment) {
    renderRoster(assignment);
    renderAdjustmentOutput(assignment);
  }
  showFormRosterSource();
  checkResponses();
  if (cutoffCalendar.open) renderCutoffCalendar();
  checkTeamRoster();
  for (const select of responseSelectors.values()) {
    const option = select.querySelector<HTMLOptionElement>('option[value="-1"]');
    if (option) option.textContent = uiText("列を選択");
  }
  for (const option of Array.from(candidatePicker.options)) {
    option.textContent = option.value ? uiText("候補 {{0}}", option.value) : uiText("選択してください");
  }
});
