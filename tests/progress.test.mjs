// The progress card: best streak, days solved, this week and per-category
// counts, all derived from the stored solved days.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const appJs = read('app/app.js');
const problemsJs = read('app/problems.js');
const html = read('app/index.html');

const checks = [];
const check = (name, cond, detail = '') => checks.push({ name, pass: !!cond, detail });

class ClassList {
  constructor(initial = '') { this.set = new Set(initial.split(/\s+/).filter(Boolean)); }
  add(...c) { c.forEach((x) => this.set.add(x)); }
  remove(...c) { c.forEach((x) => this.set.delete(x)); }
  contains(c) { return this.set.has(c); }
  toggle(c, force) { const on = force === undefined ? !this.set.has(c) : !!force; if (on) this.set.add(c); else this.set.delete(c); return on; }
}

function makeEl(id = '') {
  const handlers = {};
  const el = {
    id, textContent: '', value: '', disabled: false, children: [], attrs: {}, className: '',
    classList: new ClassList(),
    addEventListener(type, fn) { (handlers[type] = handlers[type] || []).push(fn); },
    fire(type, event = {}) { for (const fn of handlers[type] || []) fn({ target: el, preventDefault() {}, ...event }); },
    setAttribute(k, v) { this.attrs[k] = String(v); },
    getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; },
    appendChild(child) { this.children.push(child); return child; },
    focus() {},
    closest(sel) { return sel === '.chip' && el.classList.contains('chip') ? el : null; },
    querySelectorAll() { return []; }
  };
  // Like the real DOM: setting innerHTML wipes the children.
  let markup = '';
  Object.defineProperty(el, 'innerHTML', {
    get() { return markup; },
    set(value) { markup = String(value); el.children.length = 0; }
  });
  return el;
}

const usedIds = [...appJs.matchAll(/document\.getElementById\("([^"]+)"\)/g)].map((m) => m[1]);
const ids = {};
for (const id of usedIds) ids[id] = makeEl(id);

const chips = [...html.matchAll(/<button class="([^"]*)" type="button" data-cat="([^"]+)"/g)].map((m) => {
  const el = makeEl();
  m[1].split(/\s+/).forEach((c) => c && el.classList.add(c));
  el.setAttribute('data-cat', m[2]);
  return el;
});
ids.practiceCats.querySelectorAll = () => chips;

const document = {
  getElementById: (id) => ids[id] || null,
  createElement: (tag) => { const el = makeEl(); el.tagName = tag.toUpperCase(); return el; }
};

const today = (() => {
  const d = new Date();
  return Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / 86400000);
})();

function boot(solved) {
  const store = new Map();
  store.set('dps.progress.v1', JSON.stringify({ solved, gaveUp: {}, streak: 0, lastSolvedDay: null }));
  const sandbox = {
    document,
    navigator: {},
    localStorage: {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v))
    },
    setTimeout,
    console
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(problemsJs + '\n' + appJs, sandbox);
  return sandbox;
}

// Three days in a row (yesterday back), plus an older run of three.
const seed = {};
[today - 1, today - 2, today - 3, today - 10, today - 11, today - 12].forEach((d) => { seed[d] = true; });
boot(seed);

check('best streak is 3', ids.bestStreak.textContent === '3', ids.bestStreak.textContent);
check('days solved is 6', ids.totalSolved.textContent === '6', ids.totalSolved.textContent);
check('this week counts 3', ids.weekSolved.textContent === '3', ids.weekSolved.textContent);
check('seven day dots rendered', ids.weekDots.children.length === 7, String(ids.weekDots.children.length));
check('three dots are on', ids.weekDots.children.filter((d) => d.className.includes('on')).length === 3, ids.weekDots.children.map((d) => d.className).join(','));
check('category list has four rows', ids.categoryStats.children.length === 4, String(ids.categoryStats.children.length));
check('category rows show got / total', ids.categoryStats.children.every((li) => /\d+ \/ \d+/.test(li.innerHTML)), ids.categoryStats.children.map((li) => li.innerHTML).join(' | '));

// Solving today extends the run to four.
const block = problemsJs.split('{').find((b) => b.includes(`question: "${ids.problemQuestion.textContent}"`));
const answer = (block.match(/answer: "([^"]*)"/) || [])[1];
ids.answerInput.value = answer;
ids.checkBtn.fire('click');

check('solving today makes the best streak 4', ids.bestStreak.textContent === '4', ids.bestStreak.textContent);
check('solving today makes it 7 days solved', ids.totalSolved.textContent === '7', ids.totalSolved.textContent);
check('solving today makes this week 4', ids.weekSolved.textContent === '4', ids.weekSolved.textContent);
check('four dots are on now', ids.weekDots.children.filter((d) => d.className.includes('on')).length === 4, ids.weekDots.children.map((d) => d.className).join(','));

// An empty history must not crash or invent numbers.
const fresh = { document, navigator: {}, localStorage: { getItem: () => null, setItem: () => {} }, setTimeout, console };
fresh.window = fresh;
const idsBefore = { ...ids };
vm.createContext(fresh);
vm.runInContext(problemsJs + '\n' + appJs, fresh);
check('empty history shows 0 best streak', ids.bestStreak.textContent === '0', ids.bestStreak.textContent);
check('empty history shows 0 days', ids.totalSolved.textContent === '0', ids.totalSolved.textContent);

const failed = checks.filter((c) => !c.pass);
for (const c of checks) {
  if (!c.pass) console.log(`FAIL  ${c.name}${c.detail ? `  (${c.detail})` : ''}`);
}
console.log(`${checks.length - failed.length}/${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
