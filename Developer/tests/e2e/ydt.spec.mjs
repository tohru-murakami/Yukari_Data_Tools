import { test, expect } from '@playwright/test';
import { readFile, access } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const app = new URL('../../../Yukari_Data_Tools.html', import.meta.url);
const sample = (folder, file) => new URL('../../../Sample Data/' + folder + '/' + file, import.meta.url);
const payload = (name, content) => ({ name, mimeType: 'text/csv', buffer: Buffer.from(content, 'utf8') });
const lines = text => text.replace(/^\uFEFF/, '').trimEnd().split(/\r?\n/);
const fixture = async (folder, file) => await readFile(sample(folder, file), 'utf8');
const referencePath = process.env.YUKARI3_HTML
  ? resolve(process.env.YUKARI3_HTML)
  : fileURLToPath(new URL('../../../.ci-yukari3/Yukari.html', import.meta.url));

async function download(page, selector) {
  const [file] = await Promise.all([page.waitForEvent('download'), page.locator(selector).click()]);
  return { name: file.suggestedFilename(), text: await readFile(await file.path(), 'utf8') };
}
async function chooseFile(page, selector, file) {
  await page.locator(selector).setInputFiles(payload(file.name, file.text));
}
async function restore(page, coded, result) {
  await page.locator('#tab-restore').click();
  await chooseFile(page, '#restore-result-file', result);
  await chooseFile(page, '#restore-map-file', coded);
  await expect(page.locator('#save-team-roster')).toBeEnabled();
}

let observations;
test.beforeEach(async ({ page, context }) => {
  observations = { requests: [], errors: [] };
  context.on('request', request => { if (/^https?:/i.test(request.url())) observations.requests.push(request.url()); });
  const observe = tab => tab.on('pageerror', error => observations.errors.push(error.message));
  observe(page);
  context.on('page', observe);
  await page.goto(app.href);
  await expect(page.locator('h1')).toHaveText('Yukari Data Tools');
});
test.afterEach(() => {
  expect(observations.requests).toEqual([]);
  expect(observations.errors).toEqual([]);
});

for (const [lang, firstName] of [['ja', '愛甲 悠人'], ['en', 'Adams Arjun'], ['id', 'Abdullah Dian']]) {
  test('sample roster, response conversion and 127-student restoration (' + lang + ')', async ({ page }) => {
    const suffix = lang.toUpperCase();
    await page.locator('#interface-language').selectOption(lang);
    await page.locator('#demo-roster').click();
    await expect(page.locator('#roster-table tbody tr')).toHaveCount(127);
    await expect(page.locator('#roster-table tbody tr').first()).toContainText(firstName);
    const coded = await download(page, '#save-roster');
    expect(lines(coded.text)[0]).toMatch(/^code,studentID,name,userName,/);
    expect(lines(coded.text)).toHaveLength(128);
    await page.locator('#tab-form').click();
    // Exercise the compatibility alias rather than relying on the in-memory roster.
    await chooseFile(page, '#form-roster-file', { name: 'coded-ID.csv', text: coded.text.replace(/^(\uFEFF?)code,/, '$1ID,') });
    await expect(page.locator('#form-roster-status')).toContainText('coded-ID.csv');
    await page.locator('#tab-responses').click();
    const responseName = '3-source_responses_single_class_127_duplicates_' + suffix + '.csv';
    await chooseFile(page, '#response-file', { name: responseName, text: await fixture('Single Class', responseName) });
    await expect(page.locator('#save-yukari-responses')).toBeEnabled();
    const converted = await download(page, '#save-yukari-responses');
    expect(lines(converted.text)[0]).toMatch(/^Questionnaire Data \| AssignmentID=[0-9a-f-]+$/);
    const header = lines(converted.text)[1].split(',');
    expect(header.slice(0, 3)).toEqual(['ID', 'motivation', 'time']);
    const expectedCodes = Array.from({ length: 127 }, (_, i) => 'S' + String(i + 1).padStart(3, '0'));
    expect(header.slice(3).sort()).toEqual(expectedCodes);
    expect(lines(converted.text).slice(2).map(line => line.split(',')[0]).sort()).toEqual(expectedCodes);
    expect(lines(converted.text)).toHaveLength(129);
    expect(converted.text).not.toContain('@');
    expect(converted.text).not.toContain(firstName);
    const resultName = '4-yukari3_output_single_class_127.csv';
    await restore(page, coded, { name: resultName, text: await fixture('Single Class', resultName) });
    await expect(page.locator('#restore-preview-table tbody tr')).toHaveCount(127);
    const final = await download(page, '#save-team-roster');
    expect(lines(final.text)[0]).toBe('team,studentID,name');
    expect(lines(final.text)).toHaveLength(128);
    expect(final.text).toContain(firstName);
    expect(final.text).not.toContain('@');
  });
}

test('group preview branches, exports and genuine Y3 round trip', async ({ page, context }) => {
  await access(referencePath);  // A missing reference is a test failure, not a skip.
  await page.locator('#interface-language').selectOption('en');
  const folder = 'Groups to Teams';
  const sourceName = '1-source_groups_to_teams_C01_100_EN.csv';
  await chooseFile(page, '#roster-file', { name: sourceName, text: await fixture(folder, sourceName) });
  await expect(page.locator('#roster-table tbody tr')).toHaveCount(100);
  const coded = await download(page, '#save-roster');
  await page.locator('#tab-form').click();
  await page.locator('#form-language').selectOption('en');

  const [preview] = await Promise.all([page.waitForEvent('popup'), page.locator('#open-preview').click()]);
  const next = preview.locator('button.primary');
  await expect(preview.locator('[data-page="group-selection"]')).toBeVisible();
  await next.click();
  await expect(preview.locator('[role="status"]')).not.toBeEmpty();
  await preview.locator('input[name="respondent_group"][value="A"]').check();
  await next.click();
  const group = preview.locator('[data-page="group-A"]');
  await expect(group).toBeVisible();
  await expect(group.locator('tbody tr')).toHaveCount(10);
  await expect(group.locator('thead th').nth(1)).toContainText('5');
  await expect(group.locator('thead th').nth(5)).toContainText('1');
  await expect(preview.locator('[data-page="group-B"]')).toBeHidden();
  // Blank peer ratings must not prevent proceeding.
  await next.click();
  await expect(preview.locator('[data-page="confirmation"]')).toBeVisible();
  await preview.locator('input[name="confirm_scale"][value="review"]').check();
  await next.click();
  await expect(preview.locator('[data-page="group-selection"]')).toBeVisible();
  await next.click();
  await expect(group).toBeVisible();
  await next.click();
  await preview.locator('input[name="confirm_scale"][value="confirmed"]').check();
  await next.click();
  await expect(preview.locator('[data-page="finish"]')).toBeVisible();
  await next.click();
  await expect(preview.locator('[role="status"]')).not.toBeEmpty();
  await preview.close();

  const draft = await download(page, '#save-manual-form');
  expect(draft.name).toMatch(/\.txt$/);
  expect(draft.text).toContain('Group A');
  const script = await download(page, '#save-google-form');
  expect(script.name).toMatch(/\.gs$/);
  expect(script.text).toContain('function createYukariForm()');
  expect(script.text).toContain('FormApp.create(questionnaire.title, false)');
  expect(script.text).toContain('group-A');
  // Compile the generated source without calling Google services.
  expect(() => new Function(script.text)).not.toThrow();

  await page.locator('#tab-responses').click();
  const responseName = '3-source_responses_groups_to_teams_C01_100_EN.csv';
  await chooseFile(page, '#response-file', { name: responseName, text: await fixture(folder, responseName) });
  await expect(page.locator('#response-date-order')).toHaveValue('day-first');
  await page.locator('#response-zone').selectOption('7');
  await page.locator('#response-cutoff').fill('2026/12/17 11:00');
  await expect(page.locator('#response-status')).toContainText('93 accepted');
  await expect(page.locator('#response-group-outputs button')).toHaveCount(10);
  const converted = await download(page, '#response-group-outputs button:first-of-type >> nth=0');
  expect(converted.name).toContain('_A_10.csv');
  expect(lines(converted.text)[1]).toBe('ID,motivation,time,A01,A02,A03,A04,A05,A06,A07,A08,A09,A10');
  expect(lines(converted.text)).toHaveLength(12);

  // Open the separately checked-out, pinned Y3 release in the same offline browser.
  const y3 = await context.newPage();
  await y3.goto(pathToFileURL(referencePath).href);
  await y3.locator('#language').selectOption('en');
  await chooseFile(y3, '#questionnaire-file input', converted);
  await expect(y3.locator('#continue')).toBeEnabled();
  await y3.locator('#continue').click();
  await y3.locator('#run').click();
  await expect(y3.locator('#export-result')).toBeEnabled({ timeout: 30_000 });
  const result = await download(y3, '#export-result');
  expect(lines(result.text)[0]).toContain('Team Size,Members');
  await y3.close();

  const codedAlias = { ...coded, name: 'coded-Code.csv', text: coded.text.replace(/^(\uFEFF?)code,/, '$1Code,') };
  await restore(page, codedAlias, result);
  await expect(page.locator('#restore-preview-table tbody tr')).toHaveCount(10);
  const roster = await download(page, '#save-team-roster');
  expect(lines(roster.text)[0]).toBe('class,group,team,studentID,name');
  expect(lines(roster.text)).toHaveLength(11);
  expect(lines(roster.text).slice(1).every(line => line.startsWith('C01,A,'))).toBe(true);

  // A result with a completely unknown code must not be exportable.
  const invalid = result.text.replace(/\bA01\b/g, 'Z99');
  await chooseFile(page, '#restore-result-file', { name: 'invalid.csv', text: invalid });
  await expect(page.locator('#restore-status')).toContainText('Z99');
  await expect(page.locator('#save-team-roster')).toBeDisabled();
  await expect(page.locator('#restore-preview')).toBeHidden();
});

test('AssignmentID survives C02 round trip, rejects C01 and unknown codes, and warns for legacy', async ({ page, context }) => {
  await access(referencePath);
  await page.locator('#interface-language').selectOption('en');
  const folder = 'Groups to Teams';
  const source = await fixture(folder, '1-source_groups_to_teams_C01_100_EN.csv');
  // Entirely synthetic. The C01 roster has different identities but the same anonymous codes.
  const c02source = source.replace(/\bC01\b/g, 'C02');
  const c01source = source.replace(/m9900/g, 'm8800');
  const codedRoster = async (name, text) => {
    await page.locator('#tab-roster').click();
    await chooseFile(page, '#roster-file', { name, text });
    await expect(page.locator('#roster-table tbody tr')).toHaveCount(100);
    await expect(page.locator('#app-status')).toContainText(name);
    return await download(page, '#save-roster');
  };
  const c01 = await codedRoster('C01.csv', c01source);
  const c02 = await codedRoster('C02.csv', c02source);
  const assignmentID = file => {
    expect(lines(file.text)[0]).toMatch(/,AssignmentID$/);
    const ids = new Set(lines(file.text).slice(1).map(line => line.split(',').at(-1)));
    expect(ids.size).toBe(1);
    return [...ids][0];
  };
  const id = assignmentID(c02);
  expect(id).not.toBe(assignmentID(c01));
  expect(lines(c01.text).slice(1).map(line => line.split(',')[0])).toEqual(lines(c02.text).slice(1).map(line => line.split(',')[0]));
  // Reload from the saved coded roster so the test checks persistence, not in-memory state.
  await page.locator('#tab-form').click();
  await chooseFile(page, '#form-roster-file', c02);
  await expect(page.locator('#form-roster-status')).toContainText(c02.name);
  await page.locator('#tab-responses').click();
  const name = '3-source_responses_groups_to_teams_C01_100_EN.csv';
  await chooseFile(page, '#response-file', { name, text: await fixture(folder, name) });
  await expect(page.locator('#response-group-outputs button')).toHaveCount(10);
  const converted = await download(page, '#response-group-outputs button >> nth=0');
  expect(lines(converted.text)[0]).toBe('Questionnaire Data | AssignmentID=' + id);
  expect(converted.text).not.toContain('sample.edu');
  const y3 = await context.newPage();
  await y3.goto(pathToFileURL(referencePath).href);
  await y3.locator('#language').selectOption('en');
  await chooseFile(y3, '#questionnaire-file input', converted);
  await expect(y3.locator('#continue')).toBeEnabled();
  const matrix = await download(y3, '#download-matrix');
  expect(lines(matrix.text)[0]).toBe('AssignmentID=' + id);
  await y3.locator('#continue').click();
  await y3.locator('#run').click();
  await expect(y3.locator('#export-result')).toBeEnabled({ timeout: 30_000 });
  const result = await download(y3, '#export-result');
  expect(assignmentID(result)).toBe(id);
  // Also verify the exported matrix re-import route.
  await y3.locator('#source').selectOption('upload');
  await chooseFile(y3, '#matrix-file input', matrix);
  await y3.locator('#run').click();
  await expect(y3.locator('#export-result')).toBeEnabled({ timeout: 30_000 });
  expect(assignmentID(await download(y3, '#export-result'))).toBe(id);
  await y3.close();
  await restore(page, c02, result);
  await expect(page.locator('#restore-status')).toContainText('AssignmentID matches');
  await expect(page.locator('#restore-preview-table tbody tr')).toHaveCount(10);
  const restored = await download(page, '#save-team-roster');
  expect(lines(restored.text).slice(1).every(line => line.startsWith('C02,A,'))).toBe(true);
  await chooseFile(page, '#restore-map-file', c01);
  await expect(page.locator('#restore-status')).toContainText('AssignmentID mismatch');
  await expect(page.locator('#restore-preview')).toBeHidden();
  await expect(page.locator('#restore-preview-table tbody tr')).toHaveCount(0);
  await expect(page.locator('#save-team-roster')).toBeDisabled();
  await chooseFile(page, '#restore-map-file', c02);
  await chooseFile(page, '#restore-result-file', { name:'unknown.csv', text:result.text.replace(/\bA01\b/g,'Z99') });
  await expect(page.locator('#restore-status')).toContainText('Z99');
  await expect(page.locator('#restore-preview')).toBeHidden();
  await expect(page.locator('#save-team-roster')).toBeDisabled();
  const legacyResult = { name:'legacy.csv', text:lines(result.text).map(line => line.replace(/,[^,]+$/, '')).join('\n') };
  await chooseFile(page, '#restore-result-file', legacyResult);
  await expect(page.locator('#restore-status')).toContainText('legacy format, unverified');
  await expect(page.locator('#save-team-roster')).toBeEnabled();
  await expect(page.locator('#restore-preview')).toBeVisible();
});
