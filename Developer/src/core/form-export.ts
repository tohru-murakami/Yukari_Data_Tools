type ResolvedQuestionnaire = ReturnType<typeof buildQuestionnairePreview>;

const publicationChecklist = [
  "回答者を対象の学内アカウントに限定し、メールアドレスの収集を「確認済み」に設定する。",
  "回答の編集、回答のコピー送信、結果の概要表示、回答の自動保存をオフにする。",
  "複数回の新規回答を受け付けるため、「回答を1回に制限する」をオフにする。締切時に受付を停止する。",
  "公開前にテスト用の回答者で、送信後に回答を見返せないことと、最後の確認の両方の分岐を確認する。",
];

function manualFormText(form: ResolvedQuestionnaire): string {
  const formText = (text: string) => translateText(FORM_TRANSLATIONS, form.language, text);
  const titles = new Map(form.pages.map(page => [page.id, page.title]));
  return [
    form.title, "",
    ...form.pages.flatMap((page, index) => [
      `${formText("{{current}} / {{total}} ページ").replace("{{current}}", String(index + 1)).replace("{{total}}", String(form.pages.length))}　${page.title}`, "",
      ...page.description.flatMap(line => [line, ""]),
      ...(page.grid ? [
        formText("【ラジオボタンのグリッド・任意回答】"),
        page.grid.title, page.grid.description, "",
        formText("【列】"), ...page.grid.columns.map(option => option.label), "",
        formText("【行】"), ...page.grid.rows, "",
      ] : []),
      ...page.questions.flatMap(question => [
        question.required ? formText("【単一選択・必須】") : formText("【単一選択・任意】"),
        question.title, question.description,
        ...question.options.map(option => option.navigation
          ? `${option.label} → ${titles.get(option.navigation.pageId)}` : option.label), "",
      ]),
      ...(page.nextPageId ? [`${formText("【このセクションの後】")} → ${titles.get(page.nextPageId)}`, ""] : []),
    ]),
    formText("【公開前の設定】"), ...publicationChecklist.map(item => "・" + formText(item)), "",
  ].join("\n");
}

function googleFormScript(form: ResolvedQuestionnaire): string {
  const data = JSON.stringify(form, null, 2).replaceAll("\u2028", "\\u2028").replaceAll("\u2029", "\\u2029");
  return [
    "// Paste into Apps Script and run createYukariForm.",
    "// Each run creates a new unpublished form.",
    ...publicationChecklist.map(item => "// " + translateText(FORM_TRANSLATIONS, "en", item)),
    "",
    "function createYukariForm() {",
    "  const questionnaire = " + data.replaceAll("\n", "\n  ") + ";",
    `  const form = FormApp.create(questionnaire.title, false)
    .setCollectEmail(true)
    .setAllowResponseEdits(false)
    .setPublishingSummary(false)
    .setLimitOneResponsePerUser(false)
    .setShuffleQuestions(false)
    .setProgressBar(true);
  const pageBreaks = new Map();
  const branches = [];

  // Create all sections before wiring navigation.
  questionnaire.pages.forEach((page, index) => {
    const description = page.description.join("\\n\\n");
    if (index === 0) {
      form.setDescription(description);
    } else {
      const pageBreak = form.addPageBreakItem()
        .setTitle(page.title)
        .setHelpText(description);
      pageBreaks.set(page.id, pageBreak);
    }
    if (page.grid) {
      form.addGridItem()
        .setTitle(page.grid.title)
        .setHelpText(page.grid.description)
        .setRows(page.grid.rows)
        .setColumns(page.grid.columns.map(option => option.label))
        .setRequired(false);
    }
    for (const question of page.questions) {
      const item = form.addMultipleChoiceItem()
        .setTitle(question.title)
        .setHelpText(question.description)
        .setRequired(question.required);
      if (question.options.some(option => option.navigation)) branches.push({ item, options: question.options });
      else item.setChoiceValues(question.options.map(option => option.label));
    }
  });
  function navigationTarget(pageId) {
    if (pageId === questionnaire.pages[0].id) return FormApp.PageNavigationType.RESTART;
    const destination = pageBreaks.get(pageId);
    if (!destination) throw new Error("Unknown navigation target: " + pageId);
    return destination;
  }
  questionnaire.pages.forEach((page, index) => {
    if (!page.nextPageId) return;
    // Set the destination on the page break immediately after this section.
    const nextPage = questionnaire.pages[index + 1];
    const boundary = nextPage && pageBreaks.get(nextPage.id);
    if (!boundary) throw new Error("Missing next page break: " + page.id);
    boundary.setGoToPage(navigationTarget(page.nextPageId));
  });
  for (const { item, options } of branches) {
    item.setChoices(options.map(option => {
      if (!option.navigation) return item.createChoice(option.label, FormApp.PageNavigationType.CONTINUE);
      return item.createChoice(option.label, navigationTarget(option.navigation.pageId));
    }));
  }
  Logger.log(${JSON.stringify(translateText(FORM_TRANSLATIONS, form.language, "フォームの編集URL") + " ")} + form.getEditUrl());
}`, "",
  ].join("\n");
}
