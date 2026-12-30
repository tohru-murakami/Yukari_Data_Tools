![Yukari Data Tools](../Developer/Images/yukari-data-tools-banner.png)

*Tohru Murakami was responsible for the banner concept, revision instructions, and final image selection. [Image production record (Japanese)](../Developer/Images/README.md)*

# Yukari Data Tools

[日本語](../README.md) · [English](README_EN.md) · [Bahasa Indonesia](README_ID.md)

**Version: 3.1.0+261230.0** — [Changelog](../CHANGELOG.md). Use matching versions of Yukari 3 and Yukari Data Tools for AssignmentID-based roster mix-up prevention.

Yukari Data Tools is a browser application for preparing student team preference surveys and converting their responses. It assigns student codes and exports survey data for [Yukari 3](https://github.com/tohru-murakami/Yukari_Code_3), which computes team assignments. You can then use the coded roster to restore student IDs and names to the results.

## Try the sample roster

1. On GitHub, choose **Code → Download ZIP** and extract the archive.
2. Open **Yukari_Data_Tools.html** from the extracted folder in a desktop browser. No installation is required.
3. Select English as the interface language. Choose **Student roster → Try the sample roster** and check that 127 students are displayed.
4. Follow the [Quick Start guide](Quick_Start_EN.md) to practise form setup, response conversion, and result restoration. The sample files contain synthetic rosters, responses, and team assignments.

## Use your own data

You can choose the interface language and the survey language independently.

1. **Student roster** — Generate a coded roster from a student roster CSV.
2. **Form setup** — Preview the survey and save a draft or a Google Forms script.
3. **Convert responses** — Match the responses to the roster and save Yukari 3 CSV files. You can form teams across a class or within each existing group.
4. **Restore results** — Match the optimized Yukari 3 results to the coded roster, preview them, and save the team roster.

**Quick Start guides** · [日本語](Quick_Start_JA.md) · [English](Quick_Start_EN.md) · [Bahasa Indonesia](Quick_Start_ID.md)

[Google Forms Guide](Google_Forms_Guide_EN.md) — Instructions for Apps Script and manual form creation.

- [Sample data](<../Sample Data/>) — A single class of 127 students and a class of 100 students divided into existing groups.
- [Developer documentation and source code](../Developer/)

## Privacy and system requirements

Open the local HTML file in a desktop browser. Roster loading, form preparation, response conversion, and result restoration are processed on your device. Creating and distributing a Google Form and collecting responses require an internet connection. Test the browser and form you intend to use before collecting real responses.

Keep original rosters, code mappings, and response CSV files private. Restrict access to authorized staff and provide the team-assignment operator with calculation CSV files that do not contain names, student IDs, or email addresses. If you use Google Forms, check responder access restrictions and settings that prevent respondents from viewing submitted answers. Share only the selected team roster with students.

## Background, citation and license

The Yukari method was studied in anatomy dissection teams. Yukari Data Tools supports questionnaire processing and roster preparation for Yukari 3. Cite the paper for the method and record the versions or commits of both Yukari Data Tools and Yukari 3, together with the settings used.

Archived software (version 3.1.0+261230.0): [DOI: 10.5281/zenodo.25783334](https://doi.org/10.5281/zenodo.25783334).

Murakami T, Araki T, Tajika Y, Ueno H, Ichinose S, Iwasaki H, Yorifuji H. [Optimizing anatomy dissection teams using the Yukari method: A peer compatibility-based approach](https://doi.org/10.1002/ase.70124). *Anatomical Sciences Education*. 2025;18(11):1262–1277.

Yukari Data Tools is distributed under the [MIT License](../LICENSE).

Copyright (c) 2026 Tohru Murakami
