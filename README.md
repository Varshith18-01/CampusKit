# CampusKit

[![Checks](https://github.com/Varshith18-01/CampusKit/actions/workflows/checks.yml/badge.svg)](https://github.com/Varshith18-01/CampusKit/actions/workflows/checks.yml)

Plan attendance, track deadlines and calculate GPA in a small, offline-friendly student workspace. Your records stay in your browser. No account or installation required.

**[Open CampusKit](https://varshith18-01.github.io/CampusKit/)** · [Grades and attendance](https://varshith18-01.github.io/CampusKit/#grades) · [Report a bug or suggest a feature](https://github.com/Varshith18-01/CampusKit/issues/new/choose) · [Changelog](CHANGELOG.md)

## Can I finish the semester with 75% attendance?

Suppose you have attended **18 of 25** classes. Your attendance is 72%. Attending the next three gets you to 75% for now. If seven classes remain, you need **six of those seven** to finish at 75%.

| Classes left | Best possible result | What it takes to finish at 75% |
| ---: | ---: | --- |
| 7 | 25/32 (78.13%) | Attend at least 6 |
| 3 | 21/28 (75%) | Attend all 3 |
| 2 | 20/27 (74.07%) | The target is out of reach |

Try the editable example on **Overview** before adding your first subject. The preview does not save anything. Select **Track a subject**, enter a name and choose **Add subject** to keep the counts.

Under **Grades & attendance**, leave **Classes left** blank for a rolling forecast or enter a whole number for a semester plan. Zero means the schedule has ended. Both **Present** and **Absent** count one class and reduce the number left until it reaches zero. Use **Undo** for the latest mark per subject before reloading. Use **Edit** to correct older counts, change a target or adjust the number of scheduled classes.

Every class counts equally. The planner rounds required classes up and uses exact counts to check the target. Verify your college's rules for labs, exemptions, rounding and attendance checkpoints.

## Other tools

- Calculate a credit-weighted GPA using course points or semester GPAs on a 10-point scale.
- Organize assignments, exams, placement preparation and personal tasks.
- Build a weekly timetable that checks for overlapping classes.
- Start, pause or reset the study timer and track completed minutes.
- Choose a light or dark theme and export or restore a JSON backup.

## Privacy and offline use

Wait for **Offline cache ready** in Settings while connected. Reopen the same site in the same browser profile to use it offline. No analytics, backend database or cross-device sync. A running timer and undo history end on reload.

Use **Settings → Export JSON backup** before clearing browser storage or moving devices. Backups are plain text and can contain private academic details. Keep them private. Restoring a backup replaces your current records after confirmation. Existing backups without a semester plan still work.

CampusKit is an independent project. Student adoption has not been measured. If you try it, [share feedback](https://github.com/Varshith18-01/CampusKit/issues/new/choose) on a specific task using made-up numbers.

## Run and test locally

Use Python 3 to serve the repository and Node.js 22 or newer to run the tests. The app has no build step or runtime dependencies.

```sh
git clone https://github.com/Varshith18-01/CampusKit.git
cd CampusKit
node --test tests/core.test.js
node --check app.js
node --check sw.js
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the local workspace](http://127.0.0.1:8000/). See [Contributing](CONTRIBUTING.md) for browser tests, the code map and a first contribution. See [Security](SECURITY.md) to report a concern privately.

## License

[MIT](LICENSE)
