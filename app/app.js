// Daily Problem Solver - no backend, progress lives in localStorage.
(function () {
  "use strict";

  var MS_PER_DAY = 24 * 60 * 60 * 1000;
  var STORE_KEY = "dps.progress.v1";

  var els = {
    streakNum: document.getElementById("streakNum"),
    solvedNum: document.getElementById("solvedNum"),
    categoryPill: document.getElementById("categoryPill"),
    problemDate: document.getElementById("problemDate"),
    problemTitle: document.getElementById("problemTitle"),
    problemQuestion: document.getElementById("problemQuestion"),
    answerInput: document.getElementById("answerInput"),
    checkBtn: document.getElementById("checkBtn"),
    feedback: document.getElementById("feedback"),
    hintBtn: document.getElementById("hintBtn"),
    solutionBtn: document.getElementById("solutionBtn"),
    shareBtn: document.getElementById("shareBtn"),
    hintBox: document.getElementById("hintBox"),
    solutionBox: document.getElementById("solutionBox"),
    solutionText: document.getElementById("solutionText"),
    archiveList: document.getElementById("archiveList"),
    bestStreak: document.getElementById("bestStreak"),
    totalSolved: document.getElementById("totalSolved"),
    weekSolved: document.getElementById("weekSolved"),
    weekDots: document.getElementById("weekDots"),
    categoryStats: document.getElementById("categoryStats"),
    practiceBtn: document.getElementById("practiceBtn"),
    practiceBanner: document.getElementById("practiceBanner"),
    practiceBannerText: document.getElementById("practiceBannerText"),
    practiceCats: document.getElementById("practiceCats"),
    exitPracticeBtn: document.getElementById("exitPracticeBtn")
  };

  // --- date helpers -------------------------------------------------------

  function dayIndex(date) {
    // Local midnight, so the problem flips at midnight in the user's timezone.
    var d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    return Math.floor(d.getTime() / MS_PER_DAY);
  }

  function dateForIndex(idx) {
    return new Date(idx * MS_PER_DAY);
  }

  function problemForDay(idx) {
    var n = PROBLEMS.length;
    return PROBLEMS[((idx % n) + n) % n];
  }

  function formatDate(date) {
    return date.toLocaleDateString(undefined, {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  }

  // --- stored progress ----------------------------------------------------

  function loadProgress() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return { solved: {}, gaveUp: {}, streak: 0, lastSolvedDay: null };
      var data = JSON.parse(raw);
      data.solved = data.solved || {};
      data.gaveUp = data.gaveUp || {};
      data.streak = data.streak || 0;
      if (data.lastSolvedDay === undefined) data.lastSolvedDay = null;
      return data;
    } catch (e) {
      return { solved: {}, gaveUp: {}, streak: 0, lastSolvedDay: null };
    }
  }

  function saveProgress(data) {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(data));
    } catch (e) {
      // Private mode or quota: the app still works, it just won't persist.
    }
  }

  function recomputeStreak(data, todayIdx) {
    // Streak counts consecutive solved days ending today or yesterday.
    var end = data.solved[todayIdx] ? todayIdx : todayIdx - 1;
    var streak = 0;
    while (data.solved[end]) {
      streak += 1;
      end -= 1;
    }
    data.streak = streak;
  }

  // --- progress ------------------------------------------------------------

  function solvedDays(data) {
    return Object.keys(data.solved || {})
      .map(Number)
      .filter(function (n) { return !isNaN(n); })
      .sort(function (a, b) { return a - b; });
  }

  function longestStreak(days) {
    var best = 0;
    var run = 0;
    var previous = null;
    for (var i = 0; i < days.length; i += 1) {
      run = previous !== null && days[i] === previous + 1 ? run + 1 : 1;
      if (run > best) best = run;
      previous = days[i];
    }
    return best;
  }

  function categoryCounts(days) {
    var counts = {};
    days.forEach(function (day) {
      var category = problemForDay(day).category;
      counts[category] = (counts[category] || 0) + 1;
    });
    return counts;
  }

  function weekDays(data) {
    var out = [];
    for (var i = 6; i >= 0; i -= 1) {
      out.push({ day: currentDay - i, solved: Boolean(data.solved[currentDay - i]) });
    }
    return out;
  }

  function renderProgress() {
    var days = solvedDays(progress);
    if (els.bestStreak) els.bestStreak.textContent = String(longestStreak(days));
    if (els.totalSolved) els.totalSolved.textContent = String(days.length);

    var week = weekDays(progress);
    var solvedThisWeek = week.filter(function (d) { return d.solved; }).length;
    if (els.weekSolved) els.weekSolved.textContent = String(solvedThisWeek);

    if (els.weekDots) {
      els.weekDots.innerHTML = "";
      week.forEach(function (entry) {
        var dot = document.createElement("span");
        dot.className = "dot" + (entry.solved ? " on" : "");
        dot.title = formatDate(dateForIndex(entry.day)) + (entry.solved ? " - solved" : " - not solved");
        dot.setAttribute("aria-label", dot.title);
        els.weekDots.appendChild(dot);
      });
    }

    if (els.categoryStats) {
      var counts = categoryCounts(days);
      var totals = {};
      PROBLEMS.forEach(function (p) {
        totals[p.category] = (totals[p.category] || 0) + 1;
      });
      els.categoryStats.innerHTML = "";
      Object.keys(totals).forEach(function (category) {
        var item = document.createElement("li");
        var got = counts[category] || 0;
        item.innerHTML = '<span class="cat">' + category + '</span>' +
          '<span class="cat-count">' + got + " / " + totals[category] + "</span>";
        els.categoryStats.appendChild(item);
      });
    }
  }

  // --- answer checking ----------------------------------------------------

  function normalize(text) {
    return String(text)
      .toLowerCase()
      .trim()
      .replace(/[.,!?\u20B9$]/g, "") // punctuation, rupee and dollar signs
      .replace(/,/g, "")
      .replace(/\s+/g, " ");
  }

  function isCorrect(given, expected) {
    var g = normalize(given);
    var e = normalize(expected);
    if (g === e) return true;
    var gn = parseFloat(g);
    var en = parseFloat(e);
    return !isNaN(gn) && !isNaN(en) && Math.abs(gn - en) < 1e-9;
  }

  // --- rendering ----------------------------------------------------------

  var currentDay = dayIndex(new Date());
  var viewingDay = currentDay;
  var progress = loadProgress();
  var practiceProblem = null;
  var practiceCat = "any";

  function currentProblem() {
    return practiceProblem || problemForDay(viewingDay);
  }

  function renderStreak() {
    recomputeStreak(progress, currentDay);
    saveProgress(progress);
    els.streakNum.textContent = String(progress.streak);
    els.solvedNum.textContent = String(Object.keys(progress.solved).length);
    renderProgress();
  }

  function renderProblem(idx) {
    var p = problemForDay(idx);
    viewingDay = idx;
    practiceProblem = null;
    els.practiceBanner.classList.add("hidden");

    els.categoryPill.textContent = p.category;
    els.problemDate.textContent = formatDate(dateForIndex(idx)) +
      (idx === currentDay ? " - today" : "");
    els.problemTitle.textContent = p.title;
    els.problemQuestion.textContent = p.question;

    els.answerInput.value = "";
    els.feedback.textContent = "";
    els.feedback.className = "feedback";
    els.hintBox.classList.add("hidden");
    els.solutionBox.classList.add("hidden");
    els.shareBtn.classList.add("hidden");
    els.hintBtn.classList.remove("hidden");
    els.solutionBtn.classList.remove("hidden");
    els.answerInput.disabled = false;
    els.checkBtn.disabled = false;

    if (progress.solved[idx]) {
      markSolved(false);
    } else if (progress.gaveUp[idx]) {
      showSolution(true);
    }
    renderArchive();
  }

  function markSolved(fresh) {
    els.feedback.textContent = fresh ? "Correct. Streak updated - see you tomorrow." : "Already solved.";
    els.feedback.classList.add("good");
    els.answerInput.disabled = true;
    els.checkBtn.disabled = true;
    els.solutionBox.classList.remove("hidden");
    els.solutionText.textContent = problemForDay(viewingDay).solution;
    if (viewingDay === currentDay) els.shareBtn.classList.remove("hidden");
  }

  function showSolution(gaveUpNow) {
    var p = currentProblem();
    els.solutionBox.classList.remove("hidden");
    els.solutionText.textContent = p.solution;
    els.solutionBtn.classList.add("hidden");
    els.answerInput.disabled = true;
    els.checkBtn.disabled = true;
    if (gaveUpNow && !practiceProblem && viewingDay === currentDay) {
      progress.gaveUp[viewingDay] = true;
      saveProgress(progress);
      els.feedback.textContent = "Solution shown - today's problem won't count toward the streak.";
      els.feedback.classList.add("muted");
    }
  }

  function renderArchive() {
    els.archiveList.innerHTML = "";
    for (var i = 1; i <= 14; i += 1) {
      var idx = currentDay - i;
      var p = problemForDay(idx);
      var li = document.createElement("li");
      var btn = document.createElement("button");
      btn.className = "archive-item";
      var state = progress.solved[idx] ? "solved" : (progress.gaveUp[idx] ? "seen" : "missed");
      btn.innerHTML =
        '<span class="archive-date">' + formatDate(dateForIndex(idx)) + "</span>" +
        '<span class="archive-title">' + p.title + "</span>" +
        '<span class="archive-state ' + state + '">' + state + "</span>";
      btn.addEventListener("click", function (dayIdx) {
        return function () { renderProblem(dayIdx); };
      }(idx));
      li.appendChild(btn);
      els.archiveList.appendChild(li);
    }
  }

  // --- events -------------------------------------------------------------

  function practicePool() {
    if (practiceCat === "any") return PROBLEMS.slice();
    var pool = PROBLEMS.filter(function (p) { return p.category === practiceCat; });
    return pool.length ? pool : PROBLEMS.slice();
  }

  function pickPractice(pool) {
    // Prefer something other than today's problem and the last practice round,
    // but never loop forever when a category is small.
    var todays = problemForDay(currentDay);
    var fresh = pool.filter(function (p) { return p !== todays && p !== practiceProblem; });
    if (!fresh.length) fresh = pool.filter(function (p) { return p !== todays; });
    if (!fresh.length) fresh = pool;
    return fresh[Math.floor(Math.random() * fresh.length)];
  }

  function setPracticeCat(cat) {
    practiceCat = cat;
    var chips = els.practiceCats ? els.practiceCats.querySelectorAll(".chip") : [];
    for (var i = 0; i < chips.length; i += 1) {
      var on = chips[i].getAttribute("data-cat") === cat;
      chips[i].classList.toggle("is-on", on);
      chips[i].setAttribute("aria-pressed", on ? "true" : "false");
    }
  }

  function startPractice() {
    var pick = pickPractice(practicePool());
    practiceProblem = pick;

    els.categoryPill.textContent = pick.category;
    els.problemDate.textContent = "Practice round";
    els.problemTitle.textContent = pick.title;
    els.problemQuestion.textContent = pick.question;
    els.answerInput.value = "";
    els.answerInput.disabled = false;
    els.checkBtn.disabled = false;
    els.feedback.textContent = "";
    els.feedback.className = "feedback";
    els.hintBox.classList.add("hidden");
    els.solutionBox.classList.add("hidden");
    els.shareBtn.classList.add("hidden");
    els.hintBtn.classList.remove("hidden");
    els.solutionBtn.classList.remove("hidden");
    els.practiceBannerText.textContent = "Practice mode (" + pick.category +
      ") - answers here don't change your streak or solved count.";
    els.practiceBanner.classList.remove("hidden");
    els.answerInput.focus();
  }

  function checkAnswer() {
    var given = els.answerInput.value;
    if (!given.trim()) {
      els.feedback.textContent = "Type an answer first.";
      els.feedback.className = "feedback muted";
      return;
    }
    var p = currentProblem();
    if (isCorrect(given, p.answer)) {
      if (practiceProblem) {
        els.feedback.textContent = "Correct. Practice rounds don't affect your streak.";
        els.feedback.className = "feedback good";
        els.answerInput.disabled = true;
        els.checkBtn.disabled = true;
        els.solutionBox.classList.remove("hidden");
        els.solutionText.textContent = p.solution;
        return;
      }
      if (viewingDay === currentDay && !progress.solved[viewingDay]) {
        progress.solved[viewingDay] = true;
        delete progress.gaveUp[viewingDay];
        saveProgress(progress);
        renderStreak();
      }
      markSolved(true);
    } else {
      els.feedback.textContent = "Not quite. Try again or take the hint.";
      els.feedback.className = "feedback bad";
    }
  }

  els.checkBtn.addEventListener("click", checkAnswer);
  els.answerInput.addEventListener("keydown", function (e) {
    if (e.key === "Enter") checkAnswer();
  });

  els.hintBtn.addEventListener("click", function () {
    els.hintBox.textContent = currentProblem().hint;
    els.hintBox.classList.remove("hidden");
  });

  els.solutionBtn.addEventListener("click", function () {
    showSolution(true);
  });

  els.shareBtn.addEventListener("click", function () {
    var text = "Daily Problem Solver - " + formatDate(dateForIndex(currentDay)) +
      ": solved. Streak: " + progress.streak + " day" + (progress.streak === 1 ? "" : "s") + ".";
    function done() {
      els.shareBtn.textContent = "Copied";
      setTimeout(function () { els.shareBtn.textContent = "Copy result"; }, 1500);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, done);
    } else {
      done();
    }
  });

  if (els.practiceCats) {
    els.practiceCats.addEventListener("click", function (e) {
      var chip = e.target && e.target.closest ? e.target.closest(".chip") : null;
      if (!chip) return;
      var cat = chip.getAttribute("data-cat");
      if (!cat) return;
      setPracticeCat(cat);
      if (practiceProblem) startPractice();
    });
  }

  els.practiceBtn.addEventListener("click", startPractice);
  els.exitPracticeBtn.addEventListener("click", function () {
    renderProblem(viewingDay);
  });

  // --- init ---------------------------------------------------------------

  renderStreak();
  renderProblem(currentDay);
})();
