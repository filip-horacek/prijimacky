// Kontrola úloh: node test/validate.js
const assert = require('node:assert/strict');
const path = require('node:path');
for (const f of ['tasks-math', 'tasks-cs', 'daily']) require(path.join('..', 'js', f + '.js'));
const PR = globalThis.PR;

function checkTask(t, where) {
  assert.ok(t.q && t.explain && t.topic, `${where}: chybí q/explain/topic`);
  assert.ok(t.options.length >= 2 && t.options.length <= 4, `${where}: špatný počet možností`);
  assert.equal(new Set(t.options).size, t.options.length, `${where}: duplicitní možnosti ${t.options}`);
  assert.ok(Number.isInteger(t.correct) && t.correct >= 0 && t.correct < t.options.length, `${where}: správná odpověď mimo rozsah`);
  for (const o of t.options) assert.ok(!/NaN|undefined|Infinity/.test(o), `${where}: divná možnost ${o}`);
  assert.ok(!/NaN|undefined/.test(t.q + t.explain), `${where}: NaN v textu`);
}

// banka češtiny
for (const [i, t] of PR.csBank.entries()) checkTask(t, 'cs#' + i);
const kinds = {};
PR.csBank.forEach((t) => (kinds[t.kind] = (kinds[t.kind] || 0) + 1));
console.log('čeština:', kinds);
assert.ok(kinds.doplnit >= 8 && kinds.chyba >= 5 && kinds.gram >= 5);

// matematika: 3000 náhodných semínek na generátor + věcná kontrola rovnic
const { rng } = PR._util;
let n = 0;
PR.mathGens.forEach((g, gi) => {
  for (let s = 1; s <= 3000; s++) {
    const t = g(rng(s * 7919 + gi));
    checkTask(t, `${g.name}#${s}`);
    n++;
    if (g.name === 'linear' || g.name === 'bothSides') {
      const norm = (x) => x.replace(/−/g, '-').replace(',', '.');
      const m = norm(t.q).match(/(\d+)x ([+-]) (\d+) = (?:(\d+)x ([+-]) (\d+)|(-?\d+))$/);
      assert.ok(m, 'nelze přečíst rovnici ' + t.q);
      const x = Number(norm(t.options[t.correct]));
      const a = Number(m[1]), b = (m[2] === '-' ? -1 : 1) * Number(m[3]);
      const left = a * x + b;
      let right;
      if (m[4] !== undefined) right = Number(m[4]) * x + (m[5] === '-' ? -1 : 1) * Number(m[6]);
      else right = Number(m[7]);
      assert.equal(left, right, `rovnice nesedí: ${t.q} → x=${x}`);
    }
  }
});
console.log('matematika: zkontrolováno', n, 'úloh');

// denní sady na 800 dní
const keys = new Set();
let d = '2026-01-01';
for (let i = 0; i < 800; i++, d = PR.dateAdd(d, 1)) {
  const day = PR.buildDaily(d);
  assert.equal(day.length, PR.TOTAL);
  assert.equal(new Set(day.map((t) => t.key)).size, PR.TOTAL);
  assert.equal(day.filter((t) => t.subject === 'math').length, 5);
  assert.equal(new Set(day.filter((t) => t.subject === 'math').map((t) => t.topic + t.q)).size, 5);
  day.forEach((t) => checkTask(t, d + ' ' + t.key));
  assert.deepEqual(PR.buildDaily(d).map((t) => t.q), day.map((t) => t.q), 'sada musí být stejná při opakování');
  day.filter((t) => t.subject === 'cs').forEach((t) => keys.add(t.q + t.options.join()));
}
console.log('denní sady OK, různých českých úloh za 800 dní:', keys.size);
console.log('VŠE V POŘÁDKU');
