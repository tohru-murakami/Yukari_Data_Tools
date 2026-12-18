type SettingValue = string | number | null;
interface FormSettings {
  variables: Record<string, SettingValue>;
  constants: Record<string, SettingValue>;
}

interface FormOption {
  label: string;
  value: string | number;
  navigation?: { pageId: string };
}

interface FormQuestion {
  id: string;
  title: string;
  description: string;
  required: boolean;
  options: FormOption[];
}

interface TemplatePage {
  id: string;
  title: string;
  description: string[];
  items?: FormQuestion[];
  type?: "rosterPages";
  grid?: {
    title: string;
    description: string;
    columns: FormOption[];
  };
  appendToLastPage?: FormQuestion[];
}

declare const QUESTIONNAIRE: {
  title: string;
  variables: FormSettings["variables"];
  constants: FormSettings["constants"];
  pages: TemplatePage[];

};

interface PreviewPage {
  id: string;
  nextPageId?: string;
  title: string;
  description: string[];
  questions: FormQuestion[];
  grid?: { title: string; description: string; columns: FormOption[]; rows: string[] };
}

function defaultFormSettings(): FormSettings {
  return {
    variables: Object.fromEntries(Object.entries(QUESTIONNAIRE.variables).filter(([key]) => key !== "courseAcademicYear" && key !== "courseYearOfStudy")),
    constants: { ...QUESTIONNAIRE.constants },
  };
}

function validateFormSettings(input: unknown): FormSettings {
  if (!input || typeof input !== "object" || !("schemaVersion" in input) || input.schemaVersion !== 1
    || !("variables" in input) || !("constants" in input)) {
    throw new Error(uiText("設定JSONの形式を確認してください。"));
  }

  const defaults = defaultFormSettings();
  function validateFields(raw: unknown, fields: Record<string, SettingValue>) {
    if (!raw || typeof raw !== "object") throw new Error(uiText("設定JSONの項目を確認してください。"));
    const values = raw as Record<string, unknown>;
    return Object.fromEntries(Object.entries(fields).map(([key, fallback]) => {
      const value = values[key];
      if (typeof fallback === "string") {
        if (typeof value !== "string" || !value.trim()) throw new Error(uiText("{{0}}を入力してください。", key));
        return [key, value.trim()];
      }
      if (fallback === null && value === null) return [key, null];
      const maximum = key === "blankScore" ? 5 : Number.MAX_SAFE_INTEGER;
      if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 1 || value > maximum) {
        throw new Error(uiText("{{0}}に有効な整数を入力してください。", key));
      }
      return [key, value];
    })) as Record<string, SettingValue>;
  }

  return {
    variables: validateFields(input.variables, defaults.variables),
    constants: validateFields(input.constants, defaults.constants),
  };
}

function buildQuestionnairePreview(current: RosterAssignment, settings: FormSettings, language: AppLanguage = "ja") {
  const { variables, constants } = settings;
  const formText = (text: string) => translateText(FORM_TRANSLATIONS, language, text);
  const replace = (text: string, context: Record<string, SettingValue> = {}) =>
    formText(text).replace(/\{\{(\w+)\}\}/g, (token, key: string) => {
      const value = context[key] ?? variables[key] ?? constants[key] ?? token;
      const fallback = QUESTIONNAIRE.variables[key] ?? QUESTIONNAIRE.constants[key];
      return typeof value === "string" && value === fallback ? formText(value) : String(value);
    });
  const title = replace(QUESTIONNAIRE.title) + (current.classId ? `（${current.classId}）` : "");
  if (current.groupRoster) return { title, language, pages: buildGroupPages(current, title, replace) };
  const index = current.columns.indexOf("shortDisplay");
  const members = current.ids.map((id, row) => ({ id, row }))
    .sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0)
    .map(({ row }) => current.rows[row][index].trim());
  const size = constants.rowsPerPage as number;
  const slices: { start: number; end: number; rows: string[] }[] = [];
  for (let start = 0; start < members.length; start += size) {
    slices.push({ start: start + 1, end: Math.min(start + size, members.length), rows: members.slice(start, start + size) });
  }
  const base = { ratingPageCount: slices.length };
  const questions = (items: FormQuestion[] = []) => items.map(item => ({
    ...item, title: replace(item.title), description: replace(item.description),
    options: item.options.map(option => ({ ...option, label: replace(option.label) })),
  }));
  const pages = QUESTIONNAIRE.pages.flatMap<PreviewPage>(page => {
    if (page.type !== "rosterPages" || !page.grid) return [{
      id: page.id, title: replace(page.title, base),
      description: page.description.map(line => replace(line, base)), questions: questions(page.items),
    }];
    const grid = page.grid;
    return slices.map((slice, position) => {
      const context = {
        ...base, ratingPageIndex: position + 1, groupFirst: slice.start, groupLast: slice.end,
        groupTitle: formText("履修生"),
      };
      return {
        id: `ratings-${position + 1}`, title: replace(page.title, context),
        description: page.description.map(line => replace(line, context)),
        questions: position === slices.length - 1 ? questions(page.appendToLastPage) : [],
        grid: {
          title: replace(grid.title), description: replace(grid.description),
          columns: grid.columns, rows: slice.rows,
        },
      };
    });
  });
  return { title, language, pages: pages.map(page => page.id === "intro" ? { ...page, title } : page) };
}


function buildGroupPages(current: RosterAssignment, title: string, replace: (text: string, context?: Record<string, SettingValue>) => string): PreviewPage[] {
  const membership = current.groupRoster!.groups;
  const unassigned = membership.filter(group => !group).length;
  if (unassigned) throw new Error(uiText("グループ未指定の学生が{{0}}人います。名簿の group 列を確認してください。", unassigned));

  const templates = new Map(QUESTIONNAIRE.pages.map(page => [page.id, page]));
  const grid = templates.get("ratings")!.grid!;
  const confirmation = templates.get("ratings")!.appendToLastPage!;
  const titlePage = templates.get("intro")!;
  const instructions = templates.get("instructions")!;
  const finish = templates.get("finish")!;
  const motivation = templates.get("motivation")!;
  const namedQuestions = (items: FormQuestion[] = []) => items.map(item => ({
    ...item,
    title: replace(item.title),
    description: replace(item.description),
    options: item.options.map(option => ({ ...option, label: replace(option.label) })),
  }));

  const displayColumn = current.columns.indexOf("shortDisplay");
  const order = current.ids.map((id, index) => ({ id, index }))
    .sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  const groups = [...new Set(membership)].sort();
  const initial: PreviewPage = {
    id: "group-selection",
    title,
    description: titlePage.description.map(line => replace(line)),
    questions: [{
      id: "respondent_group",
      title: replace("所属するグループ"),
      description: replace("自分が所属するグループを選んでください。"),
      required: true,
      options: groups.map(group => ({
        label: replace("グループ {{group}}", { group }), value: group, navigation: { pageId: `group-${group}` },
      })),
    }, ...namedQuestions(motivation.items)],
  };
  const groupPages: PreviewPage[] = groups.map(group => ({
    id: `group-${group}`,
    nextPageId: "confirmation",
    title: replace("グループ {{group}} の評価", { group }),
    description: instructions.description.map(line => replace(line)),
    questions: [],
    grid: {
      title: replace(grid.title), description: replace(grid.description), columns: grid.columns,
      rows: order.filter(({ index }) => membership[index] === group)
        .map(({ index }) => current.rows[index][displayColumn].trim()),
    },
  }));
  return [
    initial,
    ...groupPages,
    {
      id: "confirmation",
      title: replace("送信前の確認"),
      description: [],
      questions: namedQuestions(confirmation).map(question => ({
        ...question,
        options: question.options.map(option => ({
          ...option,
          navigation: option.navigation?.pageId === "instructions" ? { pageId: "group-selection" } : option.navigation,
        })),
      })),
    },
    { id: finish.id, title: replace(finish.title), description: finish.description.map(line => replace(line)), questions: [] },
  ];
}
