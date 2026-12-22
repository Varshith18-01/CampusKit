# CampusKit

A lightweight, open-source student workspace for colleges with limited connectivity and students who prefer to keep their academic records on their own devices.

[Use CampusKit](https://varshith18-01.github.io/CampusKit/) · [Report a bug or suggest a feature](https://github.com/Varshith18-01/CampusKit/issues/new/choose) · [Changelog](CHANGELOG.md)

## What you can do

- Calculate credit-weighted GPA on a 10-point scale.
- Track attendance by subject, log present/absent classes and forecast recovery or safe absences.
- Organize deadlines, exams and placement preparation in one planner.
- Create a weekly timetable; overlapping classes are rejected.
- Use a study focus timer, light/dark theme and JSON backup/restore.
- Open the application offline after the first successful load and cache setup.

## Run locally

Clone this repository and run `python -m http.server 8000`. Open `http://localhost:8000`. No build step, runtime dependencies or server database.

## Testing and maintenance

Run `node --test tests/core.test.js` using Node 22 or later. These twelve checks cover weighted GPA, invalid inputs, attendance forecasting, timetable overlaps and local dates. Run syntax checks with `node --check app.js` and `node --check sw.js`.

An optional browser smoke test is available in `tests/browser-smoke.cjs`. With the local server running, install Playwright locally (`npm install --no-save playwright` and `npx playwright install chromium`) and run `node tests/browser-smoke.cjs`. This covers key workflows, offline access and narrow-screen layout. Browser results should be verified before a release.

## Privacy and limitations

Planner data, attendance and preferences stay in browser storage. No account, backend, analytics or synchronization. The browser cache keeps the static app shell, not third-party content. Export backups before clearing storage. A running focus timer does not survive reloads. GPA calculations use a 10-point scale; check your institution's rules.

CampusKit is an early independent project, not a university service. Adoption has not been independently measured. Feedback from students and educators is welcome.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md). Please report bugs with reproducible steps and synthetic test data. The codebase is deliberately small so students learning JavaScript can contribute.

## License

[MIT](LICENSE).
