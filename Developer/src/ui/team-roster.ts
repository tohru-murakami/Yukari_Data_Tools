const teamStatus = document.querySelector<HTMLElement>("#restore-status")!;
const candidatePicker = document.querySelector<HTMLSelectElement>("#restore-candidate")!;
const candidateField = document.querySelector<HTMLElement>("#restore-candidate-field")!;
const saveTeamRoster = document.querySelector<HTMLButtonElement>("#save-team-roster")!;
const restorePreview = document.querySelector<HTMLElement>("#restore-preview")!;
const restorePreviewArea = restorePreview.querySelector<HTMLElement>(".table-area")!;
const restorePreviewTable = document.querySelector<HTMLTableElement>("#restore-preview-table")!;
let teamCandidates: ReturnType<typeof readTeamResults> | undefined;
let restorationRoster: ReturnType<typeof readRestorationRoster> | undefined;

function checkTeamRoster(download = false) {
  saveTeamRoster.disabled = true;
  delete teamStatus.dataset.verification;
  if (!download) {
    restorePreview.hidden = true;
    restorePreviewTable.replaceChildren();
  }
  if (!teamCandidates || !restorationRoster) {
    teamStatus.textContent = uiText("班編成結果CSVと、その割付で保存した確定名簿CSVを読み込んでください。");
    return;
  }
  const selected = teamCandidates.get(candidatePicker.value);
  if (!selected) {
    teamStatus.textContent = uiText("保存する候補を選んでください。");
    return;
  }
  try {
    const { csv, studentCount, teamCount, group, verified } = restoreTeamRoster(selected, restorationRoster);
    const classId = restorationRoster.classId;
    const scope = [classId ? uiText("クラス {{0}}", classId) : "", group ? uiText("グループ {{0}}", group) : ""].filter(Boolean).join("・");
    teamStatus.textContent = uiText("{{0}}{{1}}{{2}}・{{3}}人を照合しました。", scope ? scope + "　" : "", teamCount, group ? uiText("チーム") : uiText("班"), studentCount);
    teamStatus.dataset.verification = verified ? "verified" : "unverified";
    teamStatus.textContent += "\n" + (verified
      ? uiText("割付ID一致：同じ割付であることを確認しました。")
      : uiText("警告：割付IDなし（旧形式・未照合）。匿名コードは一致しても同じ名簿とは限りません。元の確定名簿を確認してください。"));
    saveTeamRoster.disabled = false;
    if (download) {
      const candidate = teamCandidates.size > 1 ? `candidate_${candidatePicker.value}` : "";
      const filename = sampleCsvName("4-yukari3_teams", classId, Boolean(group), studentCount, group, candidate);
      downloadFile(filename, csv, "text/csv;charset=utf-8");
    } else {
      const [columns, ...rows] = readCsv(csv);
      const heading = restorePreviewTable.createTHead().insertRow();
      for (const column of columns) {
        const cell = document.createElement("th");
        cell.scope = "col";
        const names: Record<string, string> = { class: "クラス", group: "グループ", team: "班番号", studentID: "学籍番号", name: "氏名" };
        cell.textContent = uiText(names[column] ?? column);
        heading.append(cell);
      }
      const body = restorePreviewTable.createTBody();
      for (const row of rows) {
        const tableRow = body.insertRow();
        for (const value of row) tableRow.insertCell().textContent = value;
      }
      restorePreview.hidden = false;
      restorePreviewArea.scrollTop = 0;
      restorePreviewArea.scrollLeft = 0;
    }
  } catch (error) {
    restorePreview.hidden = true;
    restorePreviewTable.replaceChildren();
    teamStatus.dataset.verification = "rejected";
    teamStatus.textContent = (error as Error).message;
  }
}

function bindRestoreInput(kind: "result" | "map") {
  const input = document.querySelector<HTMLInputElement>(`#restore-${kind}-file`)!;
  const zone = document.querySelector<HTMLElement>(`#restore-${kind}-drop`)!;
  const filename = document.querySelector<HTMLElement>(`#restore-${kind}-name`)!;
  let request = 0;

  async function load(files: FileList) {
    const version = ++request;
    if (kind === "map") restorationRoster = undefined;
    else {
      teamCandidates = undefined;
      candidateField.hidden = true;
      candidatePicker.replaceChildren();
    }
    checkTeamRoster();
    filename.textContent = "";
    if (files.length !== 1) {
      filename.textContent = uiText("CSVを1ファイルずつ選んでください。");
      return;
    }
    const file = files[0];
    filename.textContent = uiText("読み込み中…");
    try {
      const bytes = await file.arrayBuffer();
      if (version !== request) return;
      const csv = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
      if (kind === "map") restorationRoster = readRestorationRoster(csv);
      else {
        teamCandidates = readTeamResults(csv);
        const choices = [...teamCandidates.keys()].map(key => new Option(uiText("候補 {{0}}", key), key));
        candidatePicker.replaceChildren(...(choices.length > 1 ? [new Option(uiText("選択してください"), ""), ...choices] : choices));
        candidateField.hidden = choices.length < 2;
      }
      filename.textContent = file.name;
      checkTeamRoster();
    } catch (error) {
      if (version === request) {
        filename.textContent = uiText("読み込めませんでした。 {{0}}", (error as Error).message);
        checkTeamRoster();
      }
    }
  }

  zone.querySelector("button")!.addEventListener("click", () => input.click());
  input.addEventListener("change", () => {
    if (input.files?.length) void load(input.files);
    input.value = "";
  });
  zone.addEventListener("dragover", event => event.preventDefault());
  zone.addEventListener("drop", event => {
    event.preventDefault();
    if (event.dataTransfer?.files.length) void load(event.dataTransfer.files);
  });
}

bindRestoreInput("result");
bindRestoreInput("map");
candidatePicker.addEventListener("change", () => checkTeamRoster());
saveTeamRoster.addEventListener("click", () => checkTeamRoster(true));
