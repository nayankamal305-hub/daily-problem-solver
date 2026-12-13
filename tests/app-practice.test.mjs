// Exercises app.js in a tiny DOM stub: practice mode category filter,
// the daily solve flow and the streak bookkeeping.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');

const html = read('app/index.html');
const appJs = read('app/app.js');
const problemsJs = read('app/problems.js');

const checks = [];
const check = (name, cond, detail = '') => checks.push({ name, pass: !!cond, detail });

// --- ids used by app.js must exist in the markup -------------------------
const htmlIds = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]));
const usedIds = [...appJs.matchAll(/document\.getElementById\("([^"]+)"\)/g)].map(m => m[1]);
for (const id of usedIds) {
  check(`markup has #${id}`, htmlIds.has(id));
}

// --- tiny DOM -------------------------------------------------------------
class ClassList {
  constructor(initial = '') { this.set = new Set(initial.split(/\s+/).filter(Boolean)); }
  add(...c) { c.forEach(x => this.set.add(x)); }
  remove(...c) { c.forEach(x => this.set.delete(x)); }
  contains(c) { return this.set.has(c); }
  toggle(c, force) {
    const on = force === undefined ? !this.set.has(c) : !!force;
    if (on) this.set.add(c); else this.set.delete(c);
    return on;
  }
  get value() { return [...this.set].join(' '); }
}

function makeEl(id = '') {
  const handlers = {};
  const el = {
    id,
    tagName: 'DIV',
    textContent: '',
    innerHTML: '',
    value: '',
    disabled: false,
    children: [],
    attrs: {},
    className: '',
    classList: new ClassList(),
    addEventListener(type, fn) { (handlers[type] = handlers[type] || []).push(fn); },
    fire(type, event = {}) {
      for (const fn of handlers[type] || []) fn({ target: el, preventDefault() {}, ...event });
    },
    setAttribute(k, v) { this.attrs[k] = String(v); },
    getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; },
    appendChild(child) { this.children.push(child); return child; },
    focus() {},
    closest(sel) { return sel === '.chip' && el.classList.contains('chip') ? el : null; },
    querySelectorAll() { return []; }
  };
  return el;
}

const ids = {};
for (const id of usedIds) ids[id] = makeEl(id);

const chips = [...html.matchAll(/<button class="([^"]*)" type="button" data-cat="([^"]+)"/g)].map(m => {
  const el = makeEl();
  m[1].split(/\s+/).forEach(c => c && el.classList.add(c));
  el.setAttribute('data-cat', m[2]);
  return el;
});
ids.practiceCats.querySelectorAll = () => chips;

const created = [];
const document = {
  getElementById: id => ids[id] || null,
  createElement: tag => { const el = makeEl(); el.tagName = tag.toUpperCase(); created.push(el); return el; }
};

const store = new Map();
const sandbox = {
  document,
  navigator: {},
  localStorage: {
    getItem: k => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v))
  },
  setTimeout,
  console
};
sandbox.window = sandbox;
vm.createContext(sandbox);
vm.runInContext(problemsJs + '\n' + appJs, sandbox);

// --- what app.js rendered ------------------------------------------------
check('problem title rendered', ids.problemTitle.textContent.length > 0, ids.problemTitle.textContent);
check('chips found in markup', chips.length === 5, `${chips.length} chips`);
check('first chip is Any', chips[0].getAttribute('data-cat') === 'any');
check('Any chip starts selected', chips[0].classList.contains('is-on'));

const todayTitle = ids.problemTitle.textContent;
const todayQuestion = ids.problemQuestion.textContent;

function practiceRounds(cat, rounds) {
  const chip = chips.find(c => c.getAttribute('data-cat') === cat);
  ids.practiceCats.fire('click', { target: chip });
  const seen = [];
  for (let i = 0; i < rounds; i += 1) {
    ids.practiceBtn.fire('click');
    seen.push({ category: ids.categoryPill.textContent, title: ids.problemTitle.textContent, question: ids.problemQuestion.textContent, banner: ids.practiceBannerText.textContent });
  }
  return seen;
}

for (const cat of ['Math', 'Logic', 'Coding', 'Aptitude']) {
  const rounds = practiceRounds(cat, 40);
  check(`${cat}: every round is ${cat}`, rounds.every(r => r.category === cat), [...new Set(rounds.map(r => r.category))].join(','));
  check(`${cat}: never repeats today's problem`, rounds.every(r => r.question !== todayQuestion), rounds.map(r => r.title).filter((t, i) => rounds[i].question === todayQuestion)[0] || 'none');
  check(`${cat}: banner names the category`, rounds.every(r => r.banner.includes(`(${cat})`)), rounds[0].banner);
  check(`${cat}: chip is selected`, chips.find(c => c.getAttribute('data-cat') === cat).classList.contains('is-on'));
  check(`${cat}: other chips are off`, chips.filter(c => c.getAttribute('data-cat') !== cat).every(c => !c.classList.contains('is-on')));
}

const anyRounds = practiceRounds('any', 60);
check('Any: more than one category appears', new Set(anyRounds.map(r => r.category)).size > 1, [...new Set(anyRounds.map(r => r.category))].join(','));
check('Any: banner still names the round category', anyRounds.every(r => r.banner.includes(`(${r.category})`)), anyRounds[0].banner);

// --- practice answers never touch the streak -----------------------------
const practice = anyRounds[anyRounds.length - 1];
const answerOf = (title, question) => {
  const block = problemsJs.split('{').find(b => b.includes(`title: "${title}"`) && b.includes(`question: "${question}"`));
  return (block.match(/answer: "([^"]*)"/) || [])[1];
};
ids.answerInput.value = answerOf(practice.title, practice.question);
ids.checkBtn.fire('click');
check('practice solve keeps streak at 0', ids.streakNum.textContent === '0', ids.streakNum.textContent);
check('practice solve keeps solved count at 0', ids.solvedNum.textContent === '0', ids.solvedNum.textContent);
check('practice solve says streak is safe', /don't affect your streak/i.test(ids.feedback.textContent), ids.feedback.textContent);

// --- daily problem still updates the streak ------------------------------
ids.exitPracticeBtn.fire('click');
check('back to today restores the daily problem', ids.problemQuestion.textContent === todayQuestion, ids.problemTitle.textContent);
ids.answerInput.value = answerOf(todayTitle, todayQuestion);
ids.checkBtn.fire('click');
check('daily solve sets streak to 1', ids.streakNum.textContent === '1', ids.streakNum.textContent);
check('daily solve sets solved to 1', ids.solvedNum.textContent === '1', ids.solvedNum.textContent);
check('daily solve shows the solution', ids.solutionText.textContent.length > 0);

const failed = checks.filter(c => !c.pass);
for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? `  (${c.detail})` : ''}`);
console.log(`\n${checks.length - failed.length}/${checks.length} passed`);
process.exit(failed.length ? 1 : 0);
