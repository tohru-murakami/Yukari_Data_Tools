# Create a Google Form with Yukari Data Tools

[日本語](Google_Forms_Guide_JA.md) · English · [Bahasa Indonesia](Google_Forms_Guide_ID.md)

The questionnaire incorporates principles of behavioral design informed by more than a decade of practical experience. Visual cues, including emojis, are deliberately used to guide respondents intuitively and reduce response errors, rather than as decoration. For more on the design rationale, see the [Yukari 3 Questionnaire Design Guide](https://github.com/tohru-murakami/Yukari_Code_3/blob/main/Manuals/Questionnaire_Guide_EN.md).

## Prepare the survey

1. Open **2. Form setup** in Yukari Data Tools.
2. Load the coded roster you saved in Tab 1.
3. Choose **Form language**. It can differ from **Interface language**.
4. Enter your course and survey settings. Blank fields use the defaults.
5. Click **Open preview**.
6. Check the title, instructions, rating headings, and student labels.
7. For a group-based survey, select a group and check that its rating page opens.
8. Return to Yukari Data Tools.

Keep the coded roster you used to create the form. You will need it to convert responses.

## A. Generate the form from the .gs file

1. Click **Save Google Forms script**.
2. Open the downloaded `.gs` file in a text editor.
3. Copy the entire file.
4. Sign in with the Google account that will manage the form and open [Apps Script](https://script.google.com/).
5. Create a new project.
6. Replace the default editor content with the copied script.
7. Save the project.
8. Select `createYukariForm` in the function selector.
9. Click **Run**.
10. If prompted for authorization, choose the account that will manage the form and review the requested permissions.
11. Open **Execution log**.
12. Open the form edit URL shown in the log.
13. Check the questions and sections, then proceed to Section C.

Each run creates a new unpublished form. To change a form you already generated, open its edit URL. [Apps Script execution log](https://developers.google.com/apps-script/guides/logging)

## B. Build a form from the text draft

### B1. Title and sections

1. Click **Save form draft**.
2. Open the downloaded `.txt` file in a text editor.
3. Sign in with the account that will manage the form and open [Google Forms](https://forms.google.com/).
4. Create a blank form.
5. Paste the title from the top of the draft into the form title field.
6. Paste the first page’s description into the introductory description field.
7. Add a section for each remaining page in the draft.
8. Paste each section’s title and description into the corresponding fields.

### B2. Questions and rating grids

1. For each **[Multiple choice]** item, add a **Multiple choice** question.
2. Paste the question title, description, and choices into their fields.
3. Turn on **Required** for items marked required in the draft.
4. For each rating grid, add a **Multiple choice grid**.
5. Paste the grid title and description.
6. Copy **[Columns]** in order, keeping the numbers and emoji.
7. Copy **[Rows]** with one student label per row.
8. Leave **Require a response in each row** and **Limit to one response per column** off.

Keep rating titles and student labels as supplied so response CSV columns can be matched to the coded roster.

### B3. Section routing

1. Open a multiple-choice item with choices followed by arrows in the draft.
2. In its menu, choose **Go to section based on answer**.
3. Use only the text before the arrow as the choice label.
4. Assign the section named after the arrow as its destination.
5. Where the draft specifies **[After this section]**, set that destination at the bottom of the section.
6. For group-based forms, check that each group selection leads to its own rating section, then to the confirmation section.
7. Set both routes for the final rating check.
8. Proceed to Section C.

[Google Forms section routing](https://support.google.com/docs/answer/141062?hl=en)

## C. Check settings and test before sharing

### C1. Access and response settings

1. Under the form settings, choose **Verified** email collection.
2. Turn off response editing, response copies, results summaries, and response autosave.
3. Leave the one-response limit off to allow new submissions. Yukari Data Tools uses the latest eligible submission.
4. Restrict responder access to the intended institutional accounts or groups.

[Google Forms publishing and responder access](https://support.google.com/docs/answer/2839588?hl=en)

### C2. Test the form

1. Preview the form and check that 5 and 1 appear with the correct emoji and in the intended order.
2. For group-based surveys, test group selection and check the resulting rating page.
3. Test the final review path and check that it returns to the specified section.
4. Publish with access restricted to test accounts.
5. Open the responder link with a test account.
6. Follow the other final-check path and submit a test response.
7. Check that the respondent receives no edit, response copy, or results summary.
8. Download the response CSV and compare the recorded email with `userName` in the coded roster.
9. Exclude the test responses before opening access to students.
10. Share the responder link with the students.

[Download Google Forms responses](https://support.google.com/docs/answer/139706?hl=en)
