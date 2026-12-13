// Denní sada: 5 úloh z matiky + 5 z češtiny, stejná pro každého v daný den.
(function () {
  const PR = (globalThis.PR = globalThis.PR || {});
  const { hash, rng, shuffle } = PR._util;
  PR.TOTAL = 10;

  PR.todayStr = (d = new Date()) =>
    d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');

  PR.dateAdd = (str, n) => {
    const [y, m, d] = str.split('-').map(Number);
    return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
  };
  const dayNum = (str) => { const [y, m, d] = str.split('-').map(Number); return Math.floor(Date.UTC(y, m - 1, d) / 86400000); };

  function withShuffledOptions(r, t) {
    if (t.fixed) return t;
    const idx = shuffle(r, t.options.map((_, i) => i));
    return { ...t, options: idx.map((i) => t.options[i]), correct: idx.indexOf(t.correct) };
  }

  PR.buildDaily = function (dateStr) {
    const dn = dayNum(dateStr);
    const gens = PR.mathGens;
    const pick = shuffle(rng(hash('m' + dateStr)), gens.map((_, i) => i)).slice(0, 5);
    const math = pick.map((gi, k) => ({ key: 'm' + k, subject: 'math', ...gens[gi](rng(hash(dateStr + ':' + k + ':' + gi))) }));

    const byKind = (kind) => shuffle(rng(hash('cs-' + kind)), PR.csBank.filter((t) => t.kind === kind));
    const take = (kind, count, slot) => { const l = byKind(kind); return Array.from({ length: count }, (_, j) => l[(dn * count + j) % l.length]); };
    const dop = take('doplnit', 2), chy = take('chyba', 2), gra = take('gram', 1);
    const csRaw = [dop[0], chy[0], gra[0], dop[1], chy[1]];
    const cs = csRaw.map((t, k) => ({ key: 'c' + k, subject: 'cs', ...withShuffledOptions(rng(hash(dateStr + ':c' + k)), t) }));

    const out = [];
    for (let i = 0; i < 5; i++) { out.push(math[i]); out.push(cs[i]); }
    return out;
  };
})();
