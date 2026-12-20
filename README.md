# Daily Problem Solver

One problem a day - math, logic, coding and aptitude. Answer it, build a
streak, and browse the past two weeks from the archive. No account, no
tracking; progress stays on your device.

**Live web app:** https://daily-problem-solver.pages.dev

**Android APK:** [Download daily-problem-solver.apk](https://github.com/nayankamal305-hub/daily-problem-solver/releases/download/android-latest/daily-problem-solver.apk)
([all releases](https://github.com/nayankamal305-hub/daily-problem-solver/releases))

To install the APK: download it on your phone, open it, and allow "install
from unknown sources" when Android asks. It is a debug-signed build made by
the GitHub Actions workflow - fine for personal use and testing. It cannot be
uploaded to the Play Store; that needs a release-signed app bundle and a Play
Console developer account.

## What it does

- A new problem every day, picked by date, so everyone gets the same problem
  on the same day.
- Four categories: Math, Logic, Coding and Aptitude (50 problems in the bank,
  rotating on a 50-day cycle).
- One hint per problem, plus a full worked solution.
- Streak tracking: consecutive solved days, ending today or yesterday.
- Progress card: best streak, days solved, this week, and how many problems
  you have solved in each category.
- Archive of the past 14 days with solved / seen / missed status.
- Practice mode: warm up on a random problem from any category, without
  touching your streak.
- Copy-result button to share your streak.
- Works fully offline once loaded (service worker cache).

## Tech

- **Web:** plain HTML, CSS and JavaScript in `app/`. No build step, no
  dependencies, no backend. Progress is stored in `localStorage`.
- **PWA:** `app/manifest.webmanifest` + `app/sw.js` make it installable and
  offline-first.
- **Android:** Capacitor wraps the same `app/` folder into a native Android
  WebView app (`android/` project, `capacitor.config.json`).
- **CI:** `.github/workflows/android.yml` builds the debug APK on every push
  to `main` and attaches it to the
  [`android-latest` release](https://github.com/nayankamal305-hub/daily-problem-solver/releases/tag/android-latest).
- **Hosting:** the `app/` folder is deployed to Cloudflare Pages (`wrangler pages deploy app`).

## Run locally

Open `app/index.html` in a browser, or serve the folder:

```bash
cd app
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Build the Android app locally

Requires Node 20, JDK 21 and the Android SDK:

```bash
npm ci
npx cap sync android
cd android && ./gradlew assembleDebug
# APK: android/app/build/outputs/apk/debug/app-debug.apk
```

## Files

| Path | Purpose |
| --- | --- |
| `app/index.html` | Page structure |
| `app/style.css` | Theme and layout |
| `app/problems.js` | Problem bank (40 problems, 10 per category) |
| `app/app.js` | Date picking, answer checking, streaks, archive |
| `app/sw.js` | Offline cache service worker |
| `app/manifest.webmanifest` | PWA manifest |
| `android/` | Capacitor Android project |
| `.github/workflows/android.yml` | APK build + release workflow |
