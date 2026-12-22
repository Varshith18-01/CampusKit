# CampusKit

A local-first workspace for college students: organize deadlines, weekly classes and study sessions without an account.

**[Open CampusKit](https://varshith18-01.github.io/CampusKit/)**

## Features
- Dashboard with open tasks, upcoming exams and completed focus minutes
- Planner with categories, due dates and completion tracking
- Weekly timetable
- Weighted GPA and attendance forecasting
- Focus timer with pause and resume
- Light/dark themes and JSON backup/restore

## Run locally
Clone the repository and serve it with `python -m http.server 8000`, then visit `http://localhost:8000`. No build step or dependencies.

## Architecture
`index.html` provides semantic page structure, `style.css` handles responsive layout and themes, and `app.js` manages navigation, calculations and local storage.

## Privacy and limitations
Data stays in browser local storage; there is no account, server, analytics or synchronization. Export backups before clearing browser data. The focus timer does not survive page reloads. GPA uses a 10-point scale; check your university rules. This is an early release, not a university service. Adoption has not been independently measured.

## Contributing
Report reproducible bugs or suggest improvements in GitHub Issues. See CONTRIBUTING.md. Browser and mobile testing contributions are welcome.

## License
MIT.
