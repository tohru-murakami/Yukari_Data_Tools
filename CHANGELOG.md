# Changelog — Yukari Data Tools

## 3.1.0+261230.0 — 2026-12-30

### Added

- Generate a random AssignmentID when anonymous student codes are assigned and preserve it in coded rosters and Yukari 3 input CSVs.
- Block restoration, clear the preview and disable export if AssignmentID values mismatch. Reject malformed identifiers and unknown codes. Warn clearly when legacy files cannot be verified.

### Compatibility

- Existing files without AssignmentID remain usable; YDT warns that the roster/result pairing is unverified.
- Use matching updated versions of both applications. Older Y3 versions may discard the identifier or reject the additional matrix metadata.
- AssignmentID detects accidental mix-ups; it is not an authentication mechanism or a digital signature.

### Verification

- Coordinated release tested against synthetic rosters and CSVs in Chromium, Firefox, WebKit, Chrome, Edge and a simulated tablet configuration.
- Runs locally in the browser without installation or external transmission of application data.
- This release adopts Semantic Versioning with the JST date in build metadata.

