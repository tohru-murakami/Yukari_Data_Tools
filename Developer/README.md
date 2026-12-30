# Yukari Data Tools development

Developer documentation is maintained in English. The application, user guides, and questionnaires retain three-language support.

## Release numbering

Both Yukari 3 and Yukari Data Tools use [Semantic Versioning 2.0.0](https://semver.org/) with a Japanese Standard Time release-date build identifier: `MAJOR.MINOR.PATCH+YYMMDD.R`. Increase MAJOR for incompatible public-interface changes, MINOR for backward-compatible features, and PATCH for backward-compatible fixes. Change the core version when the released functionality changes; the date and same-day build counter are metadata, not SemVer precedence. The counter starts at zero on each release date.

The legacy Yukari 3 release `3.261216.0` is the generation-3 baseline under the previous date-based scheme; it is not retroactively renamed or compared numerically to the new scheme. The first release under this policy is `3.1.0+261230.0`. Keep the two applications' versions aligned for coordinated releases. Use the same version in `CITATION.cff`, Git tags (with a leading `v`), and distribution ZIP filenames.

## Prerequisites and local development

Use **Node.js 24**. From the `Developer/` directory, run:

```sh
npm ci
npm run typecheck
npm test
npm run build
```

For automated browser tests, the GitHub Actions configuration, and the release checks, see [Quality assurance](QUALITY.md).

After building, open **`Yukari_Data_Tools.html` at the repository root** in a browser. Select **Student roster → Try the sample roster** and check that 127 students are displayed. Repeat with Japanese, English, and Indonesian as the interface language to check that the appropriate sample roster is loaded.

The build strips TypeScript-only syntax and embeds the JavaScript, CSS, translations, questionnaire template, and sample rosters into the standalone HTML file. The browser does not require Node.js. Edit `src/ui/index.html` for the HTML template, `src/ui/style.css` for styles, and the TypeScript files in `src/ui/` for interface behavior. Data processing and validation are implemented in `src/core/`. Rebuild the HTML after making changes.

## Questionnaire preview

In **Form setup**, drop the coded roster CSV into the coded roster area or choose the file. You can also use the roster loaded in **Student roster**.

For a roster of 127 students without groups, the default setting of 25 students per rating page produces six rating pages. The settings JSON contains only form settings.

## Exporting materials for form creation

In **Form setup**, save either a text draft for manual form creation (TXT) or a Google Forms script (GS). The draft filename begins with `Yukari_Form_Draft`. If a class ID is specified, it is included in both filenames.

1. For manual form creation, create a section for each page of the draft. Enter the introductory text, questions, grid rows and columns, and the final branching logic.
2. To create a Google Form with a script, paste the GS file into a new Google Apps Script project and run `createYukariForm`. Each execution creates one unpublished form. Open the edit URL in the execution log.
3. Before publishing, restrict responder access to the intended institutional accounts, enable verified email collection, and confirm that response editing, response copies, result summaries, and response autosave are disabled. Use a test responder account to verify the post-submission screen and the final branching logic. Close responses at the deadline.

The draft and script contain the short display names from the roster. Files generated from real rosters must be kept under the control of the questionnaire administrator.

## Converting Google Forms responses

1. In **Student roster**, open the same coded roster CSV that was used to prepare the form, with the original student code assignments.
2. In **Convert responses**, load the UTF-8 response CSV from Google Forms. Check the timestamp, user name, motivation, and available-time columns. Rating columns are matched to the roster using the short display name in the trailing square brackets of each column heading.
3. Specify the time zone (Japan Standard Time or Western Indonesia Time) and deadline if necessary. The latest response at or before the deadline is retained. The number and line numbers of unmatched responses are displayed. Timestamps without a time zone are interpreted using the selected time zone. For a CSV using day/month/year dates, change the date format setting.
4. Save the Yukari 3 CSV and open it in the questionnaire input in Yukari 3. The file contains student codes and ratings. Missing motivation and time values, including those of nonrespondents, are set to 3. Missing peer ratings use the value specified in the form settings (default: 3). Self-rating cells are left blank.

## Restoring student IDs and names to team assignments

In **Restore results**, open the team assignment CSV exported by Yukari 3 and the coded roster CSV used for that assignment. A legacy code mapping CSV is also accepted. If the results contain multiple candidates, select the one to adopt. When validation succeeds, choose **Save team roster CSV** to export one row per student with the team, student ID, and name.

When teams are formed within existing groups, open the coded roster for the entire class and the assignment result for one group. The group is identified from the student codes in the result, and all students in that group are checked. The output includes `group` and `team`, and, if a class identifier is available, `class`.

Missing or duplicated student codes prevent export. If codes have been reassigned, use the corresponding coded roster. A different assignment of the same set of student codes cannot be identified from the result CSV alone.

## Source rosters and coded rosters

In **Student roster**, download and fill in the source roster template. The required columns are `studentID`, `name`, and `userName`. Set `userName` to the identifier recorded by the form when the responder authenticates. The optional columns are `class`, `group`, `plus`, and `minus`. Omit unused columns or leave them blank.

Assign student codes by student ID or at random, then save the coded roster with the additional `code` and `shortDisplay` columns. These values are retained when a coded roster is reopened. In incoming coded rosters and code mapping files, `ID` and `Code` (case-insensitive) are accepted as aliases of `code`. Use only one of these columns; duplicates are rejected. This is the calculation identifier that Yukari 3 calls `ID`, not the institutional `studentID`. YDT still exports coded rosters with `code` and Yukari 3 questionnaire CSVs with `ID`. The short display name normally combines a shortened student ID and a surname. Japanese names with identical surnames use full names; alphabetic names such as John Smith are displayed in the form SmithJ.

For `plus` and `minus`, the student codes corresponding to a value of 1 in each column can be exported to individual Markdown files. If two or more students are flagged, the file also includes a regular expression for use in Yukari 3.

`class` identifies the class. If present, it is included in the output. For rosters with assigned groups, each specified `group` must contain ten students. The letters I and O are not used as group identifiers. Students whose group is blank are treated as unassigned.

In the **Form setup** preview, selecting a group opens that group's rating pages. Responders confirm the rating direction before submission; if a correction is needed, they return to group selection. Both the manual draft and the Google Forms script preserve this branching structure. Responses to a group-specific questionnaire are checked against roster membership, and Yukari 3 CSV files can be saved separately for each group.

For older rosters, the `team` column is read as `group`, and coded rosters are exported with `group`. In this project, a Group is an existing group of students; a Team is a unit formed by optimization in Yukari 3.

## Sample data and verification

`Sample Data/Single Class/` contains an example of team assignment across an entire class. `Sample Data/Groups to Teams/` contains an example of forming teams within existing groups. The leading filename digits correspond to the four tabs: 1 for Student roster, 2 for Form setup, 3 for Convert responses, and 4 for Restore results. At build time, the embedded rosters are loaded from `Sample Data/Single Class/1-source_single_class_127_JA.csv`, `_EN.csv`, and `_ID.csv` (the same filename stem with language-specific suffixes).

Before publishing a group-specific form, test that selecting a group leads to its own rating pages and then to the confirmation page without passing through other groups' pages. Confirm that the correction option returns to group selection and the acceptance option proceeds to submission. When the responder returns to the beginning in Google Forms, previously entered responses are retained.

Follow the [English Quick Start guide](../Manuals/Quick_Start_EN.md) for the 127-student single-class example and the grouped C01 example. [日本語](../Manuals/Quick_Start_JA.md) and [Bahasa Indonesia](../Manuals/Quick_Start_ID.md) are also available. The distributed rosters, responses, and optimization results are all synthetic. Use synthetic data for repository fixtures and verification; keep real student rosters, responses, code mappings, and results outside the repository.

## Multilingual support

The interface and questionnaire languages can be selected independently. Interface text is managed in `src/templates/interface-translations.json`; questionnaire text is managed in `src/templates/form-translations.json`. Question identifiers, matching of existing Japanese responses, and numeric rating mappings are shared.

The restored roster CSV uses `team,studentID,name`, with `class` and `group` prepended when applicable. CSV field names do not change with the display language.

## Assignment identity (Yukari 3 interoperability)

New code assignments generate a random UUID v4 (AssignmentID) using the browser's cryptographic random generator. It contains no name, student number, class identifier, or other input data. The same ID is written to every row of the saved coded roster and preserved when that roster is reopened. Reassigning the codes generates a new ID. Retain the actual saved coded roster; regenerating it from the original roster generates a new identity, even if its student codes happen to be the same.

Response conversion adds the ID to the existing single-cell questionnaire title: `Questionnaire Data | AssignmentID=<uuid>`. All group files for the same coded roster carry the same ID. Yukari 3 passes this ID through its compatibility matrix and result CSV. In result restoration, if both IDs exist but differ, the preview and export are blocked. A present ID column must be valid and consistent on every row; invalid, blank, or mixed IDs are rejected. A missing ID on either side indicates a legacy, unverified combination; the interface explicitly warns before permitting restoration. The existing code membership, duplicate and completeness checks still apply.

The ID authenticates neither file contents nor users; it detects accidental mixing of independent assignments, not deliberate modifications. Keep the coded roster with personal information separate from the anonymous calculation data. Do not remove the metadata from calculation files. Use corresponding updated versions of both applications; older software may discard metadata.
