// Integrity of the problem bank: every entry complete, no duplicate
// questions, sane categories and answers.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const context = { console };
vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(root, 'app/problems.js'), 'utf8') + '\n;globalThis.__bank = PROBLEMS;', context);
const bank = context.__bank;

const problems = [];
const check = (name, cond, detail = '') => problems.push({ name, pass: !!cond, detail });
const CATEGORIES = ['Math', 'Logic', 'Coding', 'Aptitude'];

check('bank loads', Array.isArray(bank) && bank.length > 0, `${bank.length} problems`);
check('bank has at least 40 problems', bank.length >= 40, String(bank.length));

const seenQuestion = new Map();
const seenTitleAnswer = new Map();
bank.forEach((p, i) => {
  const at = `#${i + 1} ${p && p.title ? p.title : '(no title)'}`;
  for (const field of ['category', 'title', 'question', 'hint', 'answer', 'solution']) {
    check(`${at}: has ${field}`, typeof p[field] === 'string' && p[field].trim().length > 0);
  }
  check(`${at}: category is known`, CATEGORIES.includes(p.category), String(p.category));
  const q = (p.question || '').trim().toLowerCase();
  if (seenQuestion.has(q)) {
    check(`${at}: question is unique`, false, `same as #${seenQuestion.get(q) + 1}`);
  } else {
    seenQuestion.set(q, i);
  }
  const ta = `${(p.title || '').trim().toLowerCase()} | ${(p.answer || '').trim().toLowerCase()}`;
  if (seenTitleAnswer.has(ta)) {
    check(`${at}: title+answer is unique`, false, `same as #${seenTitleAnswer.get(ta) + 1}`);
  } else {
    seenTitleAnswer.set(ta, i);
  }
});

for (const cat of CATEGORIES) {
  const count = bank.filter(p => p.category === cat).length;
  check(`${cat}: has at least 8 problems`, count >= 8, String(count));
}

const failed = problems.filter(p => !p.pass);
for (const p of problems) {
  if (!p.pass) console.log(`FAIL  ${p.name}${p.detail ? `  (${p.detail})` : ''}`);
}
console.log(`${problems.length - failed.length}/${problems.length} checks passed across ${bank.length} problems`);
process.exit(failed.length ? 1 : 0);
