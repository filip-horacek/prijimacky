// Čeština: vlastní úlohy ve stylu jednotných přijímaček (nejde o kopie testů CERMAT).
(function () {
  const PR = (globalThis.PR = globalThis.PR || {});
  const IY = ['i/í', 'y/ý'];

  const doplnit = (word, ans, topic, explain) => ({
    kind: 'doplnit', topic, fixed: true,
    q: 'Doplň správné písmeno: ' + word,
    options: IY, correct: ans === 'y' ? 1 : 0, explain,
  });
  const chyba = (q, options, correct, topic, explain) => ({ kind: 'chyba', topic, q, options, correct, explain });
  const gram = (q, options, correct, topic, explain, fixed) => ({ kind: 'gram', topic, q, options, correct, explain, fixed: !!fixed });

  const ERR = 'Ve které větě je pravopisná chyba?';

  const list = [
    // --- doplň i/y ---
    doplnit('b_k (zvíře s rohy)', 'y', 'Vyjmenovaná slova', 'Býk patří mezi vyjmenovaná slova po B (být, bydlet, býk, bystrý, obyvatel…), proto píšeme ý.'),
    doplnit('k_selé zelí', 'y', 'Tvrdé a měkké souhlásky', 'Po k píšeme vždy y/ý (kyselý, kytka, kyvadlo). Výjimky jsou jen cizí slova jako kino nebo kilo.'),
    doplnit('ch_ba', 'y', 'Tvrdé a měkké souhlásky', 'Po ch píšeme vždy y/ý (chyba, chytrý, chybět).'),
    doplnit('ob_vatel', 'y', 'Vyjmenovaná slova', 'Obyvatel je příbuzné slovo ke slovu bydlet – vyjmenovaná slova po B. Píšeme y.'),
    doplnit('sl_šet', 'y', 'Vyjmenovaná slova', 'Slyšet je vyjmenované slovo po L (slyšet, lyže, plynout, mlýn, blýskat…). Píšeme y.'),
    doplnit('m_dlo', 'y', 'Vyjmenovaná slova', 'Mýdlo je vyjmenované slovo po M (my, myš, mýt, mýdlo, hmyz…). Píšeme ý.'),
    doplnit('p_tel (na brambory)', 'y', 'Vyjmenovaná slova', 'Pytel je vyjmenované slovo po P (pyl, pytel, pysk, kopyto, netopýr…). Píšeme y.'),
    doplnit('zv_k', 'y', 'Vyjmenovaná slova', 'Zvyk (a zvykat si) je vyjmenované slovo po V. Píšeme y.'),
    doplnit('l_že', 'y', 'Vyjmenovaná slova', 'Lyže jsou vyjmenované slovo po L. Píšeme y.'),
    doplnit('b_lý kůň', 'i', 'Pozor na pasti', 'Bílý není vyjmenované slovo (po B jsou jen být, bydlet, byt, býk, bystrý, kobyla…). Píšeme měkké í: bílý, bělost.'),
    doplnit('kob_la', 'y', 'Vyjmenovaná slova', 'Kobyla je vyjmenované slovo po B. Píšeme y.'),
    doplnit('s_r (mléčný výrobek)', 'y', 'Vyjmenovaná slova', 'Sýr je vyjmenované slovo po S (syn, sýr, sypat, sýkora, sysel…). Píšeme ý.'),
    doplnit('ž_vot', 'i', 'Tvrdé a měkké souhlásky', 'Po ž, š, č, ř, c, j píšeme vždy i/í (život, číslo, šití).'),
    doplnit('č_slo', 'i', 'Tvrdé a měkké souhlásky', 'Po č píšeme vždy i/í (číslo, čistý, číst).'),
    doplnit('ukl_zela', 'i', 'Pozor na pasti', 'Uklízela souvisí se slovem úklid, není to vyjmenované slovo. Píšeme í.'),
    doplnit('na hřišt_', 'i', 'Koncovky', 'Hřiště se skloňuje podle vzoru moře. V 6. pádě je „na hřišti“.'),
    doplnit('Žáci psal_ test.', 'i', 'Shoda podmětu s přísudkem', 'Žáci jsou rod mužský životný, číslo množné → koncovka -i (psali).'),
    doplnit('Ženy šl_ domů.', 'y', 'Shoda podmětu s přísudkem', 'Ženy jsou rod ženský, číslo množné → koncovka -y (šly).'),

    // --- najdi chybu ---
    chyba(ERR, ['Včera jsme byli v kině.', 'Kamarád mi poradil, abych se učil každý den.', 'Babička upekla výborný koláč s tvarohem.', 'Na stole ležely tři knížky a sešyt.'], 3, 'Tvrdé a měkké souhlásky', 'Správně je „sešit“. Po š píšeme vždy i/í.'),
    chyba(ERR, ['Děti se těšily na prázdniny.', 'Mě se ten film moc líbil.', 'Pojedeme k babičce na venkov.', 'Zítra budeme psát test z češtiny.'], 1, 'Mě / mně', 'Líbí se mi → komu? → 3. pád → „Mně se ten film moc líbil.“ Tvar „mě“ je 4. nebo 2. pád (vidí mě, bez mě).'),
    chyba(ERR, ['S kamarády jsme šli do kina.', 'Zkoušku jsem zvládl bez problémů.', 'Z nádraží jedeme autobusem.', 'Přijel jsem s Prahy.'], 3, 'Předložky s / z', 'Odkud? → z Prahy. Předložka „s“ znamená „společně s někým“ nebo „shora dolů“ (s kamarády, sjet s kopce).'),
    chyba('Ve které větě chybí čárka?', ['Vím, že ti to půjde.', 'Nevím, kdy se vrátí.', 'Když přijdeš domů zavolej mi.', 'Chci, abys přišel včas.'], 2, 'Čárka ve větě', 'Vedlejší větu oddělujeme čárkou: „Když přijdeš domů, zavolej mi.“'),
    chyba(ERR, ['Letos pojedeme na hory do Krkonoš.', 'Moje sestra studuje na Univerzitě Karlově.', 'V Brně žije mnoho studentů.', 'Můj nejlepší kamarád je ze slovenska.'], 3, 'Velká písmena', 'Názvy států píšeme s velkým písmenem: ze Slovenska.'),
    chyba(ERR, ['Žáci napsali test velmi dobře.', 'Maminky z naší ulice vařili polévku.', 'Holky tancovaly na pódiu.', 'Chlapci hráli fotbal.'], 1, 'Shoda podmětu s přísudkem', 'Maminky jsou rod ženský → „vařily“ (koncovka -y), ne „vařili“.'),
    chyba(ERR, ['Kdybych měl čas, šel bych s vámi.', 'Chtěl bych se tě na něco zeptat.', 'Kdyby jsem to věděl, nepřišel bych.', 'Rád bych ti pomohl.'], 2, 'Podmiňovací způsob', 'Správně je „kdybych to věděl“. Spojka se píše dohromady: kdybych, kdybys, kdyby, kdybychom.'),
    chyba(ERR, ['Mohli bychom jít ven.', 'Šli bysme do kina.', 'Chtěli bychom vám poděkovat.', 'Zeptali bychom se vás.'], 1, 'Podmiňovací způsob', 'V 1. osobě množného čísla je spisovně „bychom“, ne „bysme“.'),
    chyba(ERR, ['Zelený stromy rostou v parku.', 'Naši rodiče odjeli na dovolenou.', 'Mladí lidé rádi cestují.', 'Velcí psi štěkali na kolemjdoucí.'], 0, 'Koncovky přídavných jmen', 'Stromy jsou rod mužský neživotný, množné číslo → „zelené stromy“.'),
    chyba(ERR, ['Dej to Petrovi a Anně.', 'Čtvrtek je den před pátkem.', 'Přečetl jsem zajímavou knihu o Kolumbovi.', 'Vezmi si sebou deštník, bude pršet.'], 3, 'Psaní dohromady a zvlášť', 'Správně je „s sebou“ zvlášť: předložka s + zájmeno sebou.'),

    // --- jazyk a slovní druhy ---
    gram('Které slovo je sloveso ve větě „Malý pes rychle běžel domů.“?', ['malý', 'pes', 'rychle', 'běžel'], 3, 'Slovní druhy', 'Sloveso říká, co kdo dělá: běžel.'),
    gram('Které slovo je přídavné jméno ve větě „Velký strom stál u cesty.“?', ['velký', 'strom', 'stál', 'u'], 0, 'Slovní druhy', 'Přídavné jméno odpovídá na otázku jaký? → jaký strom? → velký.'),
    gram('Podle jakého vzoru se skloňuje slovo „kniha“?', ['žena', 'růže', 'předseda', 'město'], 0, 'Vzory podstatných jmen', 'Kniha je rod ženský, v 1. pádě končí na -a → vzor žena.'),
    gram('Slovo „dítě“ je rodu:', ['mužského', 'ženského', 'středního'], 2, 'Rod', 'Dítě je rodu středního (to dítě), skloňuje se podle vzoru moře.', true),
    gram('Určete čas slovesa: „Zítra půjdeme na výlet.“', ['minulý', 'přítomný', 'budoucí'], 2, 'Slovesa', 'Půjdeme = děj, který teprve bude → budoucí čas.', true),
    gram('Ve větě „Dám dárek mamince.“ je slovo „mamince“ v:', ['2. pádě', '3. pádě', '4. pádě', '6. pádě'], 1, 'Pády', 'Dám (komu?) mamince → 3. pád.', true),
    gram('Která dvojice slov jsou protiklady (antonyma)?', ['dobrý – hodný', 'štědrý – skoupý', 'velký – obrovský', 'rychlý – hbitý'], 1, 'Slovní zásoba', 'Štědrý je opak skoupého. Ostatní dvojice mají podobný význam.'),
    gram('Které slovo je spojka ve větě „Pes a kočka spolu žijí.“?', ['pes', 'a', 'spolu', 'žijí'], 1, 'Slovní druhy', 'Spojka spojuje slova nebo věty: pes A kočka.'),
    gram('Které slovo je ve větě „Pes hlasitě štěká.“ podmět?', ['pes', 'hlasitě', 'štěká'], 0, 'Větné členy', 'Podmět je ten, kdo něco dělá (kdo štěká? pes).', true),
    gram('Které slovo je příslovce ve větě „Včera jsme šli na procházku.“?', ['včera', 'jsme', 'šli', 'procházku'], 0, 'Slovní druhy', 'Příslovce se neskloňuje ani nečasuje a říká kdy, kde nebo jak. Včera = kdy.'),
  ];

  PR.csBank = list;
})();
