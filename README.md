# Daily Problem Solver

One problem a day - math, logic, coding (JavaScript) and aptitude. Answer it,
build a streak, and browse the past two weeks from the archive.

**Live demo:** _link coming shortly (deploying now)_

## What it does

- A new problem every day, picked by date, so everyone gets the same problem on
  the same day.
- Four categories: Math, Logic, Coding and Aptitude (40 problems in the bank,
  rotating on a 40-day cycle).
- One hint per problem, plus a full worked solution.
- Streak tracking: consecutive solved days, ending today or yesterday.
- Archive of the past 14 days with solved / seen / missed status.
- Copy-result button to share your streak.

## Tech

Plain HTML, CSS and JavaScript. No build step, no dependencies, no backend.
Progress is stored in `localStorage`, so nothing leaves the browser.

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page structure |
| `style.css` | Theme and layout |
| `problems.js` | Problem bank (40 problems, 10 per category) |
| `app.js` | Date picking, answer checking, streaks, archive |
