# Contributing to CampusKit

Start with a student task that is confusing or broken. Check [existing issues](https://github.com/Varshith18-01/CampusKit/issues) and describe what you tried, what happened and what you expected. Use invented data and include the browser and screen size. Keep names, grades, timetables and backup files private. Follow [SECURITY.md](SECURITY.md) for sensitive reports.

## Find the right file

| File | Responsibility |
| --- | --- |
| `core.js` | Pure attendance, GPA, timetable and local date calculations |
| `app.js` | Forms, navigation, local records and JSON backups |
| `index.html` and `style.css` | Labels, keyboard access, responsive layout and themes |
| `sw.js` | Offline shell. Update its cache version when changing cached assets. |
| `tests/core.test.js` | Dependency-free Node tests |
| `tests/browser-smoke.cjs` | End-to-end browser checks |

## Try a first change

Fork the project, clone your fork and create a branch. Run the [local checks and server](README.md#run-and-test-locally). For a calculation fix, write a small failing test first. For example, with 18 of 25 classes attended and 7 left, a 75% target requires 6 more. Change the target to 80% and check that the forecast explains why even 25 of 32 falls short.

Keep the app usable on a slow connection. Use real labels, visible focus and text that conveys the result without color. Do not send student data to external services. Preserve existing records when extending the backup format.

## Browser checks

With the local server running, open a second terminal in the repository. These development tools are optional for unit tests.

```sh
npm install --no-save --no-package-lock playwright
npx playwright install chromium
node tests/browser-smoke.cjs
```

Set `CHROMIUM_PATH` to use an existing compatible browser or `BASE_URL` to test a different local server. The default is `http://127.0.0.1:8000`. Run the tests with synthetic records. Check the changed flow using a keyboard and a narrow screen as well.

## Manual regression checklist

Use a fresh browser profile and invented records. Export a backup before testing with any existing records.

- Attendance: enter 18 attended of 25, target 75%, and 7 classes left. Confirm that six more attendances are required. Mark Present, then Undo; confirm all counts and the forecast return to their original values.
- Backup: export synthetic records, change one record, then restore the export and confirm the original values return. Cancel a second restore and verify nothing changes.
- Offline: wait for the offline cache to be ready, disconnect, reload the same URL and verify that saved records remain accessible. Reconnect afterward.
- Mobile and keyboard: at a 360px viewport, check that forms and controls remain usable; navigate with Tab and verify visible focus.

Record the browser version, commit SHA and pass/fail result for each check in the pull request. Do not report a check as passed unless it was actually performed.

## Pull requests

Keep each change focused. Explain the student problem, steps to reproduce it and checks you ran. Mention any checks you could not run. Include a screenshot with synthetic data for a visible change when useful. Be respectful and constructive in reviews.
