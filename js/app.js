(function () {
  'use strict';
  const PR = globalThis.PR, S = PR.store, TOTAL = PR.TOTAL;
  const root = document.getElementById('app');
  const nav = document.getElementById('nav');
  const toastEl = document.getElementById('toast');

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const today = () => PR.todayStr();
  const st = { view: 'loading', authMode: 'in', msg: null, tasks: [], qi: 0, picked: null, busy: false };

  function toast(text) {
    toastEl.textContent = text; toastEl.classList.add('show');
    clearTimeout(toast.t); toast.t = setTimeout(() => toastEl.classList.remove('show'), 2800);
  }

  // ---------- výpočty ----------
  const answeredToday = () => {
    const m = new Map();
    S.attempts.filter((a) => a.day === today()).forEach((a) => m.set(a.key, a));
    return m;
  };
  const completeDays = () => {
    const c = {};
    S.attempts.forEach((a) => (c[a.day] = (c[a.day] || 0) + 1));
    return new Set(Object.keys(c).filter((d) => c[d] >= TOTAL));
  };
  function streaks() {
    const set = completeDays();
    let d = today(); if (!set.has(d)) d = PR.dateAdd(d, -1);
    let current = 0; while (set.has(d)) { current++; d = PR.dateAdd(d, -1); }
    let best = 0, run = 0, prev = null;
    [...set].sort().forEach((x) => { run = prev && PR.dateAdd(prev, 1) === x ? run + 1 : 1; best = Math.max(best, run); prev = x; });
    return { current, best, set };
  }
  const pct = (ok, n) => (n ? Math.round((100 * ok) / n) : 0);
  const sum = (arr) => ({ n: arr.length, ok: arr.filter((a) => a.ok).length });
  const weekStart = (d) => { const [y, m, dd] = d.split('-').map(Number); const dow = (new Date(Date.UTC(y, m - 1, dd)).getUTCDay() + 6) % 7; return PR.dateAdd(d, -dow); };
  const dayLabel = (d) => ['ne', 'po', 'út', 'st', 'čt', 'pá', 'so'][new Date(d + 'T12:00:00').getDay()];
  const shortDate = (d) => { const [, m, dd] = d.split('-'); return `${+dd}. ${+m}.`; };
  const barClass = (p) => (p >= 80 ? 'good' : p < 50 ? 'weak' : '');

  // ---------- obrazovky ----------
  function vAuth() {
    const mode = st.authMode;
    const title = mode === 'up' ? 'Vytvoř si účet' : mode === 'reset' ? 'Zapomenuté heslo' : 'Přihlášení';
    return `
      <div class="brand">Přijímačky na 10 minut</div>
      <h1>${title}</h1>
      <p class="muted">${mode === 'reset' ? 'Napiš e-mail a pošleme ti odkaz na nové heslo.' : 'Každý den pár minut. Série, statistiky a výsledky se ti ukládají na účet.'}</p>
      ${st.msg ? `<div class="${st.msg.kind === 'ok' ? 'info' : 'err'}">${esc(st.msg.text)}</div>` : ''}
      <form data-form="auth" novalidate>
        <label for="email">E-mail</label>
        <input id="email" type="email" autocomplete="email" inputmode="email" required>
        ${mode !== 'reset' ? `<label for="pw">Heslo</label><input id="pw" type="password" autocomplete="${mode === 'up' ? 'new-password' : 'current-password'}" minlength="6" required>` : ''}
        <div style="height:18px"></div>
        <button class="btn" type="submit" ${st.busy ? 'disabled' : ''}>${mode === 'up' ? 'Registrovat' : mode === 'reset' ? 'Poslat odkaz' : 'Přihlásit se'}</button>
      </form>
      <p style="margin-top:14px;text-align:center">
        ${mode === 'in' ? `<button class="link" data-act="authmode" data-to="up">Nemám účet</button> · <button class="link" data-act="authmode" data-to="reset">Zapomněl jsem heslo</button>` : `<button class="link" data-act="authmode" data-to="in">Zpět na přihlášení</button>`}
      </p>
      <div class="foot">Vytvořil Filip Horáček</div>`;
  }

  function vRecovery() {
    return `
      <div class="brand">Přijímačky na 10 minut</div>
      <h1>Nové heslo</h1>
      <p class="muted">Vymysli si nové heslo (aspoň 6 znaků).</p>
      ${st.msg ? `<div class="${st.msg.kind === 'ok' ? 'info' : 'err'}">${esc(st.msg.text)}</div>` : ''}
      <form data-form="recovery" novalidate>
        <label for="pw">Nové heslo</label>
        <input id="pw" type="password" autocomplete="new-password" minlength="6" required>
        <div style="height:18px"></div>
        <button class="btn" type="submit" ${st.busy ? 'disabled' : ''}>Uložit heslo</button>
      </form>`;
  }

  function vSetup() {
    return `
      <div class="brand">Přijímačky na 10 minut</div>
      <h1>Přihlášení není nastavené</h1>
      <p class="muted">Do aplikace se vstupuje jen po přihlášení, ale ještě není připojená databáze. Doplň <b>SUPABASE_URL</b> a <b>SUPABASE_ANON_KEY</b> do souboru <b>config.js</b> (postup je v README).</p>`;
  }

  function vHome() {
    const a = answeredToday(), n = a.size, s = streaks();
    const days = Array.from({ length: 7 }, (_, i) => PR.dateAdd(today(), i - 6));
    const all = sum(S.attempts);
    const label = n === 0 ? 'Začít dnešní trénink' : n < TOTAL ? `Pokračovat (${n}/${TOTAL})` : 'Dnes hotovo – zobrazit výsledek';
    const flame = s.current > 0 ? '🔥' : '🌱';
    return `
      <div class="brand">Přijímačky na 10 minut</div>
      <h1>${n >= TOTAL ? 'Dnešek máš hotový 👏' : 'Dnešní trénink'}</h1>
      <p class="muted">${TOTAL} lehkých úloh: 5 z matiky a 5 z češtiny. Zabere to asi 10 minut.</p>
      <div class="card">
        <div class="streak">
          <div class="flame">${flame}</div>
          <div class="grow"><b>${s.current}</b> <span class="muted">${s.current === 1 ? 'den v řadě' : s.current >= 2 && s.current <= 4 ? 'dny v řadě' : 'dní v řadě'}</span>
          <div class="small muted">${s.set.has(today()) ? 'Dnešek ti do série už započítaný je.' : s.current > 0 ? 'Dnes ještě dokonči sadu, ať série nepraskne.' : 'Dokonči dnešní sadu a začni sérii.'}</div></div>
        </div>
        <div class="dots">${days.map((d) => `<div class="dot ${s.set.has(d) ? 'done' : ''} ${d === today() ? 'today' : ''}"><i></i>${dayLabel(d)}</div>`).join('')}</div>
      </div>
      <div class="card">
        <div class="row" style="margin-bottom:10px"><b class="grow">Dnešní postup</b><span class="muted">${n}/${TOTAL}</span></div>
        <div class="bar ${n >= TOTAL ? 'good' : ''}"><div style="width:${(100 * n) / TOTAL}%"></div></div>
        <div style="height:16px"></div>
        <button class="btn" data-act="start">${label}</button>
      </div>
      ${all.n ? `<div class="grid3">
        <div class="stat"><b>${all.n}</b><span>odpovědí</span></div>
        <div class="stat"><b>${pct(all.ok, all.n)} %</b><span>úspěšnost</span></div>
        <div class="stat"><b>${s.best}</b><span>nejdelší série</span></div></div>` : ''}
      <div class="foot">Vytvořil Filip Horáček</div>`;
  }

  const LET = ['A', 'B', 'C', 'D'];
  function vQuiz() {
    const t = st.tasks[st.qi], picked = st.picked, done = picked !== null;
    const ok = done && picked === t.correct;
    const answered = answeredToday().size;
    return `
      <div class="top"><button class="link" data-act="nav" data-to="home" aria-label="Zpět">‹ Domů</button>
        <div class="bar"><div style="width:${(100 * (done ? st.qi + 1 : st.qi)) / TOTAL}%"></div></div>
        <span class="muted small">${st.qi + 1}/${TOTAL}</span></div>
      <span class="chip ${t.subject}">${t.subject === 'math' ? 'Matematika' : 'Čeština'} · ${esc(t.topic)}</span>
      <div class="q">${esc(t.q)}</div>
      ${t.options.map((o, i) => `<button class="opt ${done ? (i === t.correct ? 'right' : i === picked ? 'wrong' : 'dim') : ''}" data-act="pick" data-i="${i}" ${done ? 'disabled' : ''}><span class="l">${LET[i]}</span><span>${esc(o)}</span></button>`).join('')}
      ${done ? `
        <div class="feedback ${ok ? 'ok' : 'no'}"><b>${ok ? 'Správně!' : 'Tentokrát ne. Správně je ' + LET[t.correct] + ': ' + esc(t.options[t.correct])}</b>${esc(t.explain)}</div>
        <button class="btn" data-act="next">${st.qi + 1 >= TOTAL ? 'Zobrazit výsledek' : 'Další úloha'}</button>` : ''}`;
  }

  function vResult() {
    const a = [...answeredToday().values()];
    const t = sum(a), m = sum(a.filter((x) => x.subject === 'math')), c = sum(a.filter((x) => x.subject === 'cs'));
    const s = streaks();
    const wrong = [...new Set(a.filter((x) => !x.ok).map((x) => x.topic))];
    const praise = t.ok === TOTAL ? 'Bez chyby, skvělé!' : t.ok >= 8 ? 'Výborně, takhle to má vypadat.' : t.ok >= 5 ? 'Dobré, co jsi netrefil, si zopakuj zítra.' : 'Nevadí, od toho trénink je. Zítra to půjde líp.';
    return `
      <div class="score"><div class="brand">Dnešní výsledek</div><div class="big">${t.ok}<span class="muted" style="font-size:1.8rem">/${TOTAL}</span></div><p>${praise}</p></div>
      <div class="grid3">
        <div class="stat"><b>${m.ok}/${m.n}</b><span>matematika</span></div>
        <div class="stat"><b>${c.ok}/${c.n}</b><span>čeština</span></div>
        <div class="stat"><b>🔥 ${s.current}</b><span>série</span></div></div>
      ${wrong.length ? `<div class="card"><b>Na tohle si dej pozor:</b><p class="muted" style="margin:6px 0 0">${wrong.map(esc).join(', ')}</p></div>` : ''}
      <button class="btn" data-act="nav" data-to="stats">Moje statistiky</button>
      <div style="height:10px"></div>
      <button class="btn ghost" data-act="nav" data-to="home">Hotovo</button>`;
  }

  function vStats() {
    const all = sum(S.attempts), s = streaks();
    if (!all.n) return `<h1>Statistiky</h1><p class="muted">Zatím tu nic není. Dokonči první trénink a tady se ukážou tvoje výsledky.</p>`;
    const m = sum(S.attempts.filter((a) => a.subject === 'math')), c = sum(S.attempts.filter((a) => a.subject === 'cs'));
    const wk = {};
    S.attempts.forEach((a) => { const k = weekStart(a.day); (wk[k] = wk[k] || []).push(a); });
    const thisWeek = weekStart(today());
    const weeks = Array.from({ length: 8 }, (_, i) => PR.dateAdd(thisWeek, -7 * (7 - i)));
    const topics = {};
    S.attempts.forEach((a) => { (topics[a.topic] = topics[a.topic] || []).push(a); });
    const topicRows = Object.entries(topics).map(([k, v]) => ({ k, ...sum(v) })).sort((x, y) => pct(x.ok, x.n) - pct(y.ok, y.n) || y.n - x.n);
    return `
      <h1>Statistiky</h1>
      <div class="grid3" style="margin-top:14px">
        <div class="stat"><b>${all.n}</b><span>odpovědí</span></div>
        <div class="stat"><b>${pct(all.ok, all.n)} %</b><span>úspěšnost</span></div>
        <div class="stat"><b>${s.best}</b><span>nejdelší série</span></div></div>
      <h2>Předměty</h2>
      <div class="card">
        ${[['Matematika', m], ['Čeština', c]].map(([nm, v]) => `<div class="rowbar"><div class="name"><span>${nm}</span><span class="muted">${v.ok}/${v.n}</span></div><div class="bar ${barClass(pct(v.ok, v.n))}"><div style="width:${pct(v.ok, v.n)}%"></div></div><div class="pct">${v.n ? pct(v.ok, v.n) + ' %' : '–'}</div></div>`).join('')}
      </div>
      <h2>Posledních 8 týdnů</h2>
      <div class="card">
        ${weeks.map((w) => { const v = sum(wk[w] || []); return `<div class="rowbar"><div class="name"><span>týden od ${shortDate(w)}${w === thisWeek ? ' (tento)' : ''}</span><span class="muted">${v.n ? v.ok + '/' + v.n : 'bez cvičení'}</span></div><div class="bar ${v.n ? barClass(pct(v.ok, v.n)) : ''}"><div style="width:${pct(v.ok, v.n)}%"></div></div><div class="pct">${v.n ? pct(v.ok, v.n) + ' %' : '–'}</div></div>`; }).join('')}
      </div>
      <h2>Podle témat <span class="muted small">(od nejslabšího)</span></h2>
      <div class="card">
        ${topicRows.map((v) => `<div class="rowbar"><div class="name"><span>${esc(v.k)}</span><span class="muted">${v.ok}/${v.n}</span></div><div class="bar ${barClass(pct(v.ok, v.n))}"><div style="width:${pct(v.ok, v.n)}%"></div></div><div class="pct">${pct(v.ok, v.n)} %</div></div>`).join('')}
      </div>`;
  }

  function vProfile() {
    return `
      <h1>Profil</h1>
      <div class="card">
        <p><b>${esc((S.user && S.user.email) || '')}</b></p>
        <p class="muted small">Výsledky se ti ukládají na účet, takže je máš na každém zařízení.</p>
        <button class="btn ghost" data-act="logout">Odhlásit se</button>
      </div>
      <div class="foot">Vytvořil Filip Horáček</div>`;
  }

  // ---------- vykreslení ----------
  function render() {
    const v = st.view;
    root.innerHTML = { setup: vSetup, auth: vAuth, recovery: vRecovery, home: vHome, quiz: vQuiz, result: vResult, stats: vStats, profile: vProfile }[v]();
    const showNav = ['home', 'stats', 'profile', 'result'].includes(v);
    nav.hidden = !showNav;
    nav.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.to === (v === 'result' ? 'home' : v)));
    window.scrollTo(0, 0);
  }
  const go = (view) => {
    // bez přihlášení se nedá nikam jinam než na přihlášení
    if (!['setup', 'auth', 'recovery'].includes(view) && !(S.cloud && S.user)) view = S.cloud ? 'auth' : 'setup';
    st.view = view; st.msg = null; render();
  };

  function startQuiz() {
    st.tasks = PR.buildDaily(today());
    const a = answeredToday();
    const i = st.tasks.findIndex((t) => !a.has(t.key));
    if (i === -1) return go('result');
    st.qi = i; st.picked = null; go('quiz');
  }

  async function pick(i) {
    if (st.picked !== null) return;
    const t = st.tasks[st.qi];
    st.picked = i; render();
    try { await S.saveAttempt({ day: today(), key: t.key, subject: t.subject, topic: t.topic, ok: i === t.correct }); }
    catch (e) { toast('Odpověď se nepodařilo uložit na účet. Zkontroluj připojení.'); }
  }

  function next() {
    st.picked = null; st.qi++;
    if (st.qi >= TOTAL) return go('result');
    const a = answeredToday();
    while (st.qi < TOTAL && a.has(st.tasks[st.qi].key)) st.qi++;
    st.qi >= TOTAL ? go('result') : render();
  }

  async function submitAuth(form) {
    const email = form.querySelector('#email').value.trim();
    const pw = form.querySelector('#pw') ? form.querySelector('#pw').value : '';
    if (!email || (st.authMode !== 'reset' && pw.length < 6)) { st.msg = { kind: 'err', text: st.authMode === 'reset' ? 'Napiš e-mail.' : 'Vyplň e-mail a heslo (aspoň 6 znaků).' }; return render(); }
    st.busy = true; st.msg = null; render();
    try {
      if (st.authMode === 'in') { await S.signIn(email, pw); await S.refresh(); st.busy = false; return go('home'); }
      if (st.authMode === 'up') {
        const loggedIn = await S.signUp(email, pw);
        st.busy = false;
        if (loggedIn) { await S.refresh(); return go('home'); }
        st.authMode = 'in'; st.msg = { kind: 'ok', text: 'Hotovo! Poslali jsme ti e-mail, potvrď ho odkazem a pak se přihlas.' }; return render();
      }
      await S.resetPassword(email);
      st.busy = false; st.authMode = 'in'; st.msg = { kind: 'ok', text: 'Pokud je e-mail zaregistrovaný, poslali jsme na něj odkaz pro nové heslo.' }; render();
    } catch (e) { st.busy = false; st.msg = { kind: 'err', text: e.message }; render(); }
  }

  async function submitRecovery(form) {
    const pw = form.querySelector('#pw').value;
    if (pw.length < 6) { st.msg = { kind: 'err', text: 'Heslo musí mít aspoň 6 znaků.' }; return render(); }
    st.busy = true; render();
    try { await S.updatePassword(pw); await S.refresh(); st.busy = false; history.replaceState(null, '', location.pathname); toast('Heslo změněno.'); go('home'); }
    catch (e) { st.busy = false; st.msg = { kind: 'err', text: e.message }; render(); }
  }

  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const act = b.dataset.act;
    if (act === 'nav') { if (st.view === 'quiz' && st.picked === null) { /* rozdělaná otázka se uloží až po odpovědi */ } go(b.dataset.to); }
    else if (act === 'start') startQuiz();
    else if (act === 'pick') pick(+b.dataset.i);
    else if (act === 'next') next();
    else if (act === 'authmode') { st.authMode = b.dataset.to; st.msg = null; render(); }
    else if (act === 'logout') S.signOut().then(() => { st.authMode = 'in'; go('auth'); });
  });
  document.addEventListener('submit', (e) => {
    e.preventDefault();
    if (e.target.dataset.form === 'auth') submitAuth(e.target);
    if (e.target.dataset.form === 'recovery') submitRecovery(e.target);
  });

  // ---------- start ----------
  (async function boot() {
    try {
      S.onAuth = async (ev) => {
        if (ev === 'PASSWORD_RECOVERY') return go('recovery');
        if (ev === 'SIGNED_OUT') { st.authMode = 'in'; return go('auth'); }
        if (ev === 'SIGNED_IN' && st.view !== 'recovery' && st.view !== 'auth') { await S.refresh(); }
      };
      await S.init();
      if (st.view === 'recovery') return;
      go(!S.cloud ? 'setup' : !S.user ? 'auth' : 'home');
    } catch (e) {
      root.innerHTML = `<h1>Něco se pokazilo</h1><p class="muted">${esc(e.message || 'Aplikaci se nepodařilo načíst.')}</p><button class="btn" onclick="location.reload()">Zkusit znovu</button>`;
    }
  })();
})();
