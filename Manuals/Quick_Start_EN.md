# Yukari Data Tools Quick Start

[日本語](Quick_Start_JA.md) · English · [Bahasa Indonesia](Quick_Start_ID.md)

## What you need for a real survey

### A student roster CSV

1. Open **1. Student roster**.
2. Click **Download roster template**.
3. Enter one student per row below the header. Keep student IDs with leading zeros as text in your spreadsheet.
4. Save the file as a UTF-8 CSV.

| Column | Required | Value |
|---|---|---|
| `studentID` | Yes | Unique student ID. |
| `name` | Yes | Student name. |
| `userName` | Yes | Unique authenticated account identifier as recorded in the response CSV. For Google Forms, use the verified account email. |
| `class` | No | Class identifier, for example `C01`. Use one class identifier per file. |
| `group` | No | One uppercase letter other than I or O. For grouping within existing groups, assign every student to a group of 10. For class-wide assignment, omit the column or leave it blank. |
| `plus`, `minus` | No | Enter `1` for students included in the corresponding compatibility adjustment, otherwise `0` or blank. |
| `shortDisplay` | No | A unique student label for the rating grid. Provide one for every student if the column is present. Otherwise the app generates labels. |

```csv
studentID,name,userName
001,Ana Sari,student001@example.edu
002,Rafi Putra,student002@example.edu
```

YDT assigns a calculation identifier in the `code` column. When importing a coded roster or code mapping file, `ID` and `Code` (case-insensitive) are also accepted as aliases of `code`. Include only one such column. This identifier corresponds to `ID` in Yukari 3, not the institutional `studentID`.

### An authenticated web form

Use a service that can restrict access to eligible accounts, record the authenticated respondent identifier in the CSV, and disable response copies, response editing, and results summaries. For group-based surveys, the service must support routing by the selected group. If you use Google Forms, see the [Google Forms guide](Google_Forms_Guide_EN.md).

## Practice with the sample files

1. Open `Yukari_Data_Tools.html` in a browser.
2. Under **Interface language**, select **English**.
3. Create a folder for your practice outputs.

Use the original roster in Tab 1 and the newly downloaded coded roster in later tabs. For practice, use the provided response and Yukari 3 result CSVs. The _EN rosters and response files use fictional Anglophone names. The response samples use English form labels. Selecting another **Form language** changes the preview and exports, and the existing sample CSVs can still be imported.

Use the roster and response CSV with the same language suffix (`_EN` here). All three languages share the same Yukari 3 result CSV, which identifies students by code.

## A. One class of 127 students

Use the files in `Sample Data/Single Class/`.

### Tab 1 · Student roster

1. Click **1. Student roster**.
2. Drop `1-source_single_class_127_EN.csv` into the roster area.
3. Check that **Student code assignment** is set to **By student ID**.
4. Check that 127 students were loaded.
5. Click **Save coded roster**. Save `1-coded_single_class_127.csv` in your practice folder.

### Tab 2 · Form setup

1. Click **2. Form setup**.
2. Drop the coded roster you just saved into the coded roster area.
3. Select **English** under **Form language**.
4. Click **Open preview**.
5. Check the instructions and rating pages in the new tab.
6. Return to Yukari Data Tools.
7. Click **Save form draft** or **Save Google Forms script**.

### Tab 3 · Convert responses

1. Click **3. Convert responses**.
2. Check that **Roster in use** shows your coded roster.
3. Drop `3-source_responses_single_class_127_duplicates_EN.csv` into the response area.
4. Check that the date format is **Year/month/day**.
5. Select **Japan time (UTC+9)**.
6. Leave the deadline blank.
7. Check that 121 responses were accepted, six students have no eligible response, and 27 duplicates were excluded.
8. Click **Save Yukari 3 CSV**. The default name is `3-yukari3_input_single_class_127.csv`.

### Tab 4 · Restore results

1. Click **4. Restore results**.
2. Drop the provided `4-yukari3_output_single_class_127.csv` into the results area.
3. Drop the coded roster you saved in Tab 1 into the coded roster area.
4. Check the preview for all 127 students, including those who did not respond.
5. Click **Save team roster CSV**. The default name is `4-yukari3_teams_single_class_127.csv`.

## B. Class C01 with existing groups

Use the files in `Sample Data/Groups to Teams/`. This exercise restores the team roster for Group A.

### Tab 1 · Student roster

1. Click **1. Student roster**.
2. Drop `1-source_groups_to_teams_C01_100_EN.csv` into the roster area.
3. Check that **Student code assignment** is set to **By student ID**.
4. Check that 100 students were loaded for class C01.
5. Click **Save coded roster**. Save `1-coded_groups_to_teams_C01_100.csv` in your practice folder.

### Tab 2 · Form setup

1. Click **2. Form setup**.
2. Drop the C01 coded roster you just saved into the coded roster area.
3. Select the survey language under **Form language**.
4. Click **Open preview**.
5. Select **Group A** and click **Next** if previewing in English.
6. Check that the rating page lists the 10 members of Group A.
7. Return to Yukari Data Tools.
8. Click **Save form draft** or **Save Google Forms script**.

### Tab 3 · Convert responses

1. Click **3. Convert responses**.
2. Check that **Roster in use** shows your C01 coded roster.
3. Drop `3-source_responses_groups_to_teams_C01_100_EN.csv` into the response area.
4. Check that the date format is **Day/month/year (also accepts year/month/day)**.
5. Select **Western Indonesian Time (WIB, UTC+7)**.
6. Enter `2026/12/17 11:00` as the response deadline.
7. Check that 93 responses were accepted and seven students have no eligible response.
8. Click **Save CSV for A**. The default name is `3-yukari3_input_groups_to_teams_C01_A_10.csv`.

### Tab 4 · Restore results

1. Click **4. Restore results**.
2. Drop the provided `4-yukari3_output_groups_to_teams_C01_A_10.csv` into the results area.
3. Drop your coded roster for all of C01 into the coded roster area.
4. Check that the 10 members of Group A appear in four teams.
5. Click **Save team roster CSV**. The default name is `4-yukari3_teams_groups_to_teams_C01_A_10.csv`.

## Using your own data

1. Save the coded roster in Tab 1. Use the same file throughout the survey and team assignment.
2. Create and test the survey using the [Google Forms guide](Google_Forms_Guide_EN.md).
3. Download the actual responses as a CSV.
4. Convert the responses and save the Yukari 3 input in Tab 3.
5. Run the assignment in [Yukari 3](https://github.com/tohru-murakami/Yukari_Code_3) and export the results CSV. For a group-based survey, run one group at a time.
6. Load your results CSV and the coded roster in Tab 4. Save the restored team roster.

The practice files use **By student ID** so your codes match the provided results. You can use **Random** for your own data. CSV field names and filenames are independent of the interface language.

## Preventing roster mix-ups with AssignmentID

When Yukari Data Tools (YDT) assigns anonymous codes, it generates a random assignment identifier (`AssignmentID`) that is not derived from names or student numbers. The identifier is carried from the finalized roster to the Yukari 3 input CSV, compatibility matrix, and assignment results CSV. For name restoration, use the same finalized roster saved at the time of code assignment. If the identifiers differ, YDT blocks preview and export. If either file uses an older format without the identifier, YDT warns that the match has not been verified. AssignmentID detects accidental mismatches; it is not a digital signature. Use compatible versions of both applications and do not edit the identifier manually.
