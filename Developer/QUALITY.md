# Quality assurance

Yukari Data Tools (YDT) follows the two-level automated testing policy of Yukari 3 (Y3). Tests use only the distributed synthetic data, not real student records.

## Automated checks

| Check | Every push and pull request | Release suite |
| --- | --- | --- |
| TypeScript strict type checking | Yes | Yes |
| Core data-processing tests | Yes | Yes |
| Rebuild and compare the distributed HTML | Yes | Yes |
| Offline browser workflow | Linux Chromium | Expanded matrix below |

The browser tests open the distributed HTML directly using `file://`, without a web server. They check:

- Japanese, English and Indonesian sample rosters, response conversion, and restoration for 127 students.
- The `ID` and `Code` input aliases for coded rosters, and the stable CSV export headers.
- The 100-student grouped example: group-specific questionnaire preview, required selection, optional peer ratings, confirmation/review branching, draft and Apps Script exports.
- Response date interpretation, deadline filtering, group extraction and anonymized Y3 input.
- A round trip with the actual published Y3 HTML: import the 10-student group, optimize, export the team assignment and restore student IDs/names in YDT; reject an unknown code.
- No HTTP(S) requests or uncaught page errors during these workflows.

The release suite runs the same browser tests on:

| Runner | Browser projects |
| --- | --- |
| Ubuntu 24.04 | Chromium, Firefox, WebKit |
| macOS 15 (Intel) | Chromium, Firefox, WebKit, iPad Mini emulation |
| Windows Server 2025 | Chromium, Firefox, WebKit, Google Chrome, Microsoft Edge |

The standard Intel macOS 15 runner is used to avoid ARM64 runner capacity delays; the AssignmentID review candidate also passed the macOS ARM64 browser suite. WebKit and tablet emulation do not replace testing on actual Safari or iPadOS devices.

## GitHub Actions

Open the repository’s **Actions → Yukari Data Tools quality**. Core and Chromium smoke checks run on each push and pull request. Select **Run workflow → release** for the expanded matrix before publishing; pushing a version tag beginning with `v` or a `review/*` branch also triggers it. The workflow checks quality and packages the distribution as a ZIP artifact after all required tests pass; it does not publish a release. Obtain the owner’s final approval before publishing. Logs and browser reports are retained for seven days.

The integration reference is the coordinated Y3 version `3.1.0+261230.0`, commit `8f13002b067a1833d7afe8c87b1ed3b2f090f1f0`. It is checked out separately from its public repository. Pinning prevents unrelated future Y3 changes from altering the test baseline. Review and update the reference when supporting a new Y3 release.

## Run locally

From the repository root:

```sh
git clone --no-checkout https://github.com/tohru-murakami/Yukari_Code_3.git .ci-yukari3
git -C .ci-yukari3 checkout --detach 8f13002b067a1833d7afe8c87b1ed3b2f090f1f0
git -C .ci-yukari3 rev-parse HEAD
cd Developer
npm ci
npm run typecheck
npm test
npm run build
git diff --exit-code -- ../Yukari_Data_Tools.html
npx playwright install chromium
npm run test:e2e -- --project=chromium
```

Use Node.js 24. Ensure the reference commit matches the pinned SHA above, or set `YUKARI3_HTML` to an absolute path to the corresponding released HTML. A missing reference fails the integration test. On Linux, install browser system dependencies if needed with `npx playwright install --with-deps chromium`. Browser reports are in `Developer/test-output/`.

## Manual release checks

- Test the distributed HTML on actual Safari for macOS and iPadOS, including file selection, downloads, and scrolling/touch controls.
- Create an unpublished Google Form from the exported script using synthetic data. Check the form language, branching, institutional authentication, verified email collection, response visibility and editing settings, and submission behavior with a test account. The automated suite checks generation and syntax but never calls Google Forms services.
- Review the release files for student information, local intermediate files, and test artifacts. Keep real student data outside the repository; ignore rules are not a substitute for inspecting staged changes.
