// Přihlášení a ukládání výsledků v Supabase. Bez přihlášení se do aplikace nedá.
(function () {
  const PR = (globalThis.PR = globalThis.PR || {});
  const cfg = globalThis.PRIJIMACKY_CONFIG || {};

  const S = { cloud: false, user: null, sb: null, attempts: [], onAuth: null };
  PR.store = S;

  const loadScript = (src) => new Promise((res, rej) => {
    const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('Nepodařilo se načíst knihovnu.')); document.head.appendChild(s);
  });

  S.init = async () => {
    if (cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY) {
      await loadScript('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2');
      S.sb = globalThis.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
      S.cloud = true;
      const { data } = await S.sb.auth.getSession();
      S.user = (data.session && data.session.user) || null;
      S.sb.auth.onAuthStateChange((ev, sess) => { S.user = (sess && sess.user) || null; if (S.onAuth) S.onAuth(ev); });
    }
    await S.refresh();
  };

  S.refresh = async () => {
    if (S.cloud) {
      if (!S.user) { S.attempts = []; return; }
      const { data, error } = await S.sb.from('attempts').select('day,task_key,subject,topic,ok').order('day');
      if (error) throw error;
      S.attempts = data.map((r) => ({ day: r.day, key: r.task_key, subject: r.subject, topic: r.topic, ok: r.ok }));
    } else {
      S.attempts = [];
    }
  };

  S.saveAttempt = async (a) => {
    S.attempts = S.attempts.filter((x) => !(x.day === a.day && x.key === a.key));
    S.attempts.push(a);
    if (!S.cloud || !S.user) throw new Error('Nejsi přihlášený.');
    const { error } = await S.sb.from('attempts').upsert(
      { day: a.day, task_key: a.key, subject: a.subject, topic: a.topic, ok: a.ok },
      { onConflict: 'user_id,day,task_key' });
    if (error) throw error;
  };

  const msg = (e) => {
    const m = (e && e.message) || '';
    if (/Invalid login/i.test(m)) return 'Špatný e-mail nebo heslo.';
    if (/already registered/i.test(m)) return 'Tenhle e-mail už je zaregistrovaný. Zkus se přihlásit.';
    if (/Password should be/i.test(m)) return 'Heslo musí mít aspoň 6 znaků.';
    if (/rate limit/i.test(m)) return 'Moc pokusů za sebou. Zkus to za chvíli.';
    if (/Email not confirmed/i.test(m)) return 'Nejdřív potvrď e-mail odkazem, který jsme ti poslali.';
    return m || 'Něco se nepovedlo. Zkus to znovu.';
  };

  S.signIn = async (email, password) => { const { error } = await S.sb.auth.signInWithPassword({ email, password }); if (error) throw new Error(msg(error)); };
  S.signUp = async (email, password) => {
    const { data, error } = await S.sb.auth.signUp({ email, password, options: { emailRedirectTo: location.href.split('#')[0] } });
    if (error) throw new Error(msg(error));
    return !!data.session; // false = čeká na potvrzení e-mailu
  };
  S.resetPassword = async (email) => { const { error } = await S.sb.auth.resetPasswordForEmail(email, { redirectTo: location.href.split('#')[0] }); if (error) throw new Error(msg(error)); };
  S.updatePassword = async (password) => { const { error } = await S.sb.auth.updateUser({ password }); if (error) throw new Error(msg(error)); };
  S.signOut = async () => { await S.sb.auth.signOut(); S.attempts = []; };
})();
