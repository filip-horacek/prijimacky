// Matematika: generátory úloh. Správná odpověď se vždy počítá, takže nemůže být špatně.
(function () {
  const PR = (globalThis.PR = globalThis.PR || {});
  const MINUS = '−';

  const hash = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rng = (seed) => () => {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
  const shuffle = (r, arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const fmt = (n) => String(n).replace('-', MINUS).replace('.', ',');
  const sg = (n) => (n < 0 ? MINUS : '+');

  // číselné možnosti: správná + 3 špatné (z kandidátů, doplněné posuny)
  function numChoices(r, ans, cands, f = fmt) {
    const wrong = [];
    const add = (v) => { if (v !== ans && Number.isFinite(v) && !wrong.includes(v)) wrong.push(v); };
    cands.forEach(add);
    for (const d of [1, -1, 2, -2, 10, -10, 3, -3, 5, -5]) { if (wrong.length >= 3) break; add(ans + d); }
    const all = shuffle(r, [ans, ...wrong.slice(0, 3)]);
    return { options: all.map(f), correct: all.indexOf(ans) };
  }

  const gens = [];

  gens.push(function linear(r) {
    const a = ri(r, 2, 9); let x = ri(r, -6, 12); if (x === 0) x = 4;
    let b = ri(r, -12, 15); if (b === 0) b = 5;
    const c = a * x + b;
    const how = b > 0 ? `Odečteme ${b} od obou stran` : `Přičteme ${-b} k oběma stranám`;
    return {
      topic: 'Rovnice',
      q: `Řeš rovnici: ${a}x ${sg(b)} ${Math.abs(b)} = ${fmt(c)}`,
      ...numChoices(r, x, [-x, x + 1, x - 1, x + 2]),
      explain: `${how}: ${a}x = ${fmt(c - b)}. Pak dělíme ${a}: x = ${fmt(x)}.`,
    };
  });

  gens.push(function bothSides(r) {
    let c, a, x, b, d;
    do { c = ri(r, 1, 4); a = c + ri(r, 1, 5); x = ri(r, -5, 10); b = ri(r, -10, 10); d = (a - c) * x + b; } while (b === 0 || d === 0 || x === 0);
    return {
      topic: 'Rovnice',
      q: `Řeš rovnici: ${a}x ${sg(b)} ${Math.abs(b)} = ${c}x ${sg(d)} ${Math.abs(d)}`,
      ...numChoices(r, x, [-x, x + 1, x - 1, x + 2]),
      explain: `Členy s x dáme na jednu stranu: ${a - c}x = ${fmt(d - b)}. Pak dělíme ${a - c}: x = ${fmt(x)}.`,
    };
  });

  gens.push(function percent(r) {
    const p = [10, 20, 25, 30, 40, 50, 60, 75][ri(r, 0, 7)];
    const N = 20 * ri(r, 3, 20);
    const ans = (p * N) / 100;
    return {
      topic: 'Procenta',
      q: `Kolik je ${p} % z čísla ${N}?`,
      ...numChoices(r, ans, [N - ans, ans * 2, ans * 10]),
      explain: `${p} % z ${N} = ${N} · ${p} / 100 = ${fmt(ans)}.`,
    };
  });

  gens.push(function discount(r) {
    const price = 40 * ri(r, 3, 25);
    const d = [10, 20, 25, 50][ri(r, 0, 3)];
    const cut = (price * d) / 100;
    const ans = price - cut;
    return {
      topic: 'Slovní úlohy',
      q: `Mikina stála ${price} Kč a zlevnila o ${d} %. Kolik stojí po slevě?`,
      ...numChoices(r, ans, [cut, price + cut, price - d], (v) => `${fmt(v)} Kč`),
      explain: `Sleva je ${d} % z ${price} = ${fmt(cut)} Kč. Nová cena: ${price} − ${fmt(cut)} = ${fmt(ans)} Kč.`,
    };
  });

  gens.push(function fractions(r) {
    const dens = [2, 3, 4, 5, 6, 8];
    const b = dens[ri(r, 0, 5)], d = dens[ri(r, 0, 5)];
    const a = ri(r, 1, b - 1 || 1), c = ri(r, 1, d - 1 || 1);
    const n = a * d + c * b, den = b * d;
    const red = (nn, dd) => { const g = gcd(nn, dd); return [nn / g, dd / g]; };
    const show = ([nn, dd]) => (dd === 1 ? String(nn) : `${nn}/${dd}`);
    const [cn, cd] = red(n, den);
    const correct = show([cn, cd]);
    const seen = new Set([correct]);
    const wrong = [];
    for (const [wn, wd] of [[a + c, b + d], [n, b + d], [n + 1, den], [n - 1, den], [a * c, b * d], [n, den + b]]) {
      if (wn <= 0) continue;
      const [rn, rd] = red(wn, wd);
      if (rn * cd === rd * cn) continue; // stejná hodnota jako správná
      const s = show([rn, rd]);
      if (!seen.has(s)) { seen.add(s); wrong.push(s); }
    }
    const all = shuffle(r, [correct, ...wrong.slice(0, 3)]);
    return {
      topic: 'Zlomky',
      q: `Vypočítej: ${a}/${b} + ${c}/${d}`,
      options: all, correct: all.indexOf(correct),
      explain: `Společný jmenovatel je ${den}: ${a * d}/${den} + ${c * b}/${den} = ${n}/${den}${n / den !== 1 && gcd(n, den) > 1 ? ', po zkrácení ' + correct : ''}.`,
    };
  });

  gens.push(function speed(r) {
    const v = [30, 40, 50, 60, 70, 80, 90][ri(r, 0, 6)], t = ri(r, 2, 5);
    const kind = ri(r, 0, 2);
    if (kind === 0) {
      return { topic: 'Pohyb (v · t = s)', q: `Auto jede stálou rychlostí ${v} km/h. Kolik kilometrů ujede za ${t} hodiny?`.replace('hodiny', t >= 5 ? 'hodin' : 'hodiny'),
        ...numChoices(r, v * t, [v + t, v * t + v, v * t - v], (x) => `${fmt(x)} km`), explain: `s = v · t = ${v} · ${t} = ${v * t} km.` };
    }
    if (kind === 1) {
      return { topic: 'Pohyb (v · t = s)', q: `Cyklista jede ${v / 5 * 2} km/h. Jak dlouho mu potrvá cesta dlouhá ${(v / 5 * 2) * t} km?`,
        ...numChoices(r, t, [t + 1, t - 1, t + 2], (x) => `${x} h`), explain: `t = s / v = ${(v / 5 * 2) * t} / ${v / 5 * 2} = ${t} h.` };
    }
    const vv = [12, 15, 18, 20, 24, 30][ri(r, 0, 5)];
    return { topic: 'Pohyb (v · t = s)', q: `Vlak ujel ${vv * t} km za ${t} hodiny. Jaká byla jeho průměrná rychlost?`.replace('hodiny', t >= 5 ? 'hodin' : 'hodiny'),
      ...numChoices(r, vv, [vv + t, vv * t, vv - 2], (x) => `${x} km/h`), explain: `v = s / t = ${vv * t} / ${t} = ${vv} km/h.` };
  });

  gens.push(function order(r) {
    const a = ri(r, 2, 9), b = ri(r, 2, 9), c = ri(r, 2, 9), d = ri(r, 1, 9);
    if (ri(r, 0, 1)) {
      const ans = a + b * c - d, wrong = (a + b) * c - d;
      return { topic: 'Pořadí operací', q: `Vypočítej: ${a} + ${b} · ${c} − ${d}`, ...numChoices(r, ans, [wrong, ans + c, ans - b]),
        explain: `Nejdřív násobení: ${b} · ${c} = ${b * c}. Pak zleva: ${a} + ${b * c} − ${d} = ${ans}.` };
    }
    const ans = (a + b) * c - d, wrong = a + b * c - d;
    return { topic: 'Pořadí operací', q: `Vypočítej: (${a} + ${b}) · ${c} − ${d}`, ...numChoices(r, ans, [wrong, ans + c, ans - b]),
      explain: `Nejdřív závorka: ${a} + ${b} = ${a + b}. Pak násobení: ${a + b} · ${c} = ${(a + b) * c}. Nakonec − ${d} = ${ans}.` };
  });

  gens.push(function rectangle(r) {
    const a = ri(r, 3, 15); let b = ri(r, 3, 15); if (b === a) b += 2;
    if (ri(r, 0, 1)) {
      const ans = 2 * (a + b);
      return { topic: 'Geometrie', q: `Obdélník má strany ${a} cm a ${b} cm. Jaký je jeho obvod?`, ...numChoices(r, ans, [a * b, a + b, 2 * a * b], (x) => `${x} cm`),
        explain: `Obvod = 2 · (a + b) = 2 · (${a} + ${b}) = ${ans} cm.` };
    }
    const ans = a * b;
    return { topic: 'Geometrie', q: `Obdélník má strany ${a} cm a ${b} cm. Jaký je jeho obsah?`, ...numChoices(r, ans, [2 * (a + b), a + b, ans + a], (x) => `${x} cm²`),
      explain: `Obsah = a · b = ${a} · ${b} = ${ans} cm².` };
  });

  gens.push(function ratio(r) {
    const [a, b] = [[1, 2], [2, 3], [1, 3], [3, 4], [2, 5], [1, 4]][ri(r, 0, 5)];
    const N = (a + b) * ri(r, 2, 12) * 10;
    const part = N / (a + b), ans = b * part;
    return { topic: 'Poměr', q: `Dva sourozenci si rozdělí ${N} Kč v poměru ${a} : ${b}. Kolik dostane ten, kdo má větší díl?`,
      ...numChoices(r, ans, [a * part, N / 2, N - a], (x) => `${fmt(x)} Kč`),
      explain: `Dílů je celkem ${a} + ${b} = ${a + b}. Jeden díl: ${N} / ${a + b} = ${part} Kč. Větší díl: ${b} · ${part} = ${ans} Kč.` };
  });

  gens.push(function units(r) {
    const k = ri(r, 0, 2);
    if (k === 0) {
      const h = ri(r, 1, 4), m = [10, 15, 20, 30, 40, 45][ri(r, 0, 5)], ans = 60 * h + m;
      return { topic: 'Jednotky', q: `Kolik minut je ${h} h ${m} min?`, ...numChoices(r, ans, [100 * h + m, 60 * h, h + m], (x) => `${x} min`),
        explain: `${h} h = ${60 * h} min, přičteme ${m} min: ${ans} min.` };
    }
    const x = [0.5, 1.5, 2.5, 0.25, 3.2, 4.8, 0.75][ri(r, 0, 6)], ans = Math.round(x * 1000);
    const [big, small] = k === 1 ? ['km', 'm'] : ['kg', 'g'];
    return { topic: 'Jednotky', q: `Kolik ${small === 'm' ? 'metrů' : 'gramů'} je ${fmt(x)} ${big}?`, ...numChoices(r, ans, [ans / 10, ans * 10, ans / 100], (v) => `${fmt(v)} ${small}`),
      explain: `1 ${big} = 1 000 ${small}, takže ${fmt(x)} · 1 000 = ${fmt(ans)} ${small}.` };
  });

  gens.push(function negatives(r) {
    if (ri(r, 0, 1)) {
      const p = ri(r, 2, 9), q = ri(r, 2, 9), s = ri(r, 1, 20), ans = -p * q + s;
      return { topic: 'Záporná čísla', q: `Vypočítej: (${MINUS}${p}) · ${q} + ${s}`, ...numChoices(r, ans, [p * q + s, -p * q - s, p * q - s]),
        explain: `Záporné krát kladné je záporné: (${MINUS}${p}) · ${q} = ${MINUS}${p * q}. Pak ${MINUS}${p * q} + ${s} = ${fmt(ans)}.` };
    }
    const a = ri(r, 2, 12), b = ri(r, 2, 12), ans = -a + b;
    return { topic: 'Záporná čísla', q: `Vypočítej: ${MINUS}${a} − (${MINUS}${b})`, ...numChoices(r, ans, [-a - b, a + b, a - b]),
      explain: `Odečíst záporné číslo je jako přičíst kladné: ${MINUS}${a} + ${b} = ${fmt(ans)}.` };
  });

  gens.push(function average(r) {
    const m = ri(r, 25, 60);
    const xs = [ri(r, m - 8, m + 8), ri(r, m - 8, m + 8), ri(r, m - 8, m + 8)];
    xs.push(4 * m - xs.reduce((s, v) => s + v, 0));
    const sum = 4 * m;
    return { topic: 'Průměr', q: `Jaký je aritmetický průměr čísel ${xs.join(', ')}?`, ...numChoices(r, m, [sum, m + 1, m - 1, m + 2]),
      explain: `Součet je ${xs.join(' + ')} = ${sum}. Průměr = ${sum} / 4 = ${m}.` };
  });

  PR.mathGens = gens;
  PR._util = { hash, rng, ri, shuffle };
})();
