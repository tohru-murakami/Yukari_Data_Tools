const adjustmentSection = document.querySelector<HTMLElement>("#pair-adjustments")!;
const adjustmentOutput = document.querySelector<HTMLElement>("#adjustment-output")!;

function resetAdjustments() {
  adjustmentSection.hidden = true;
  adjustmentOutput.replaceChildren();
}

function renderAdjustmentOutput(current: RosterAssignment) {
  adjustmentSection.hidden = false;
  adjustmentOutput.replaceChildren();
  for (const [key, title] of [["plus", uiText("プラス調整（促進）")], ["minus", uiText("マイナス調整（抑制）")]]) {
    const column = current.columns.indexOf(key);
    if (column < 0) continue;
    const codes = current.codes.filter((_, index) => current.rows[index][column].trim() === "1").sort();
    if (!codes.length) continue;

    const heading = document.createElement("h3");
    heading.textContent = title;
    const summary = document.createElement("p");
    summary.textContent = uiText("{{0}}人・{{1}}ペア", codes.length, codes.length * (codes.length - 1) / 2);
    const field = document.createElement("textarea");
    field.readOnly = true;
    field.rows = 2;
    field.value = codes.length > 1 ? `^(?:${codes.join("|")})$` : "";
    field.setAttribute("aria-label", uiText("{{0}}の正規表現", title));
    const copy = document.createElement("button");
    copy.textContent = uiText("コピー");
    copy.disabled = !field.value;
    const message = document.createElement("span");
    message.setAttribute("role", "status");
    copy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(field.value);
        message.textContent = uiText("コピーしました。");
      } catch {
        field.focus();
        field.select();
        message.textContent = uiText("選択した正規表現をコピーしてください。");
      }
    });
    const save = document.createElement("button");
    save.textContent = uiText("{{0}}リストを保存", title);
    save.addEventListener("click", () => {
      const labeledTitle = title + (current.classId ? `（${current.classId}）` : "");
      const markdown = [
        "# " + labeledTitle, "", summary.textContent, "", uiText("学生コード"), "",
        ...codes.map(code => "- " + code), "",
        ...(field.value ? [uiText("正規表現"), "", field.value] : [uiText("対象が2人未満です。")]), "",
      ].join("\n");
      downloadFile(`Yukari_${key}${classSuffix(current.classId)}.md`, markdown, "text/markdown;charset=utf-8");
    });
    const actions = document.createElement("div");
    actions.className = "actions";
    actions.append(message, copy, save);
    adjustmentOutput.append(heading, summary, ...(field.value ? [field] : []), actions);
  }
  if (!adjustmentOutput.childElementCount) adjustmentOutput.textContent = uiText("調整対象はありません。");
}
