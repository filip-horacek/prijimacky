# Přijímačky na 10 minut

Mobilní webová aplikace na denní opakování přijímaček z matematiky a češtiny.
Každý den 10 lehkých úloh (5 matika + 5 čeština), série dnů v řadě, statistiky,
přihlášení a vysvětlení u každé úlohy.

Úlohy jsou vlastní a mají styl jednotných přijímaček. Nejsou to kopie testů CERMAT.

## Spuštění

Je to čistý HTML/JS bez buildu. Stačí otevřít `index.html` nebo spustit
`python3 -m http.server` a jít na `http://localhost:8000`.

Do aplikace se vstupuje jen po přihlášení. Bez nastavení Supabase (viz níže) ukáže jen
upozornění, že přihlášení není nastavené.

## Nastavení přihlášení (Supabase)

1. Na supabase.com vytvoř nový projekt.
2. V **SQL Editor** spusť obsah souboru `supabase/schema.sql`.
3. V **Project Settings → API** zkopíruj `Project URL` a veřejný klíč `anon` (publishable)
   do `config.js`. Ten klíč je veřejný, smí být na GitHubu. Nikdy sem nedávej `service_role`.
4. V **Authentication → URL Configuration** nastav `Site URL` na adresu, kde web poběží
   (např. `https://filip-horacek.github.io/prijimacky/`). Bez toho nebude fungovat
   odkaz pro obnovení hesla ani potvrzovací e-mail.

## Publikování na GitHub Pages

Nahraj složku do repozitáře, v **Settings → Pages** zvol větev `main` a složku `/ (root)`.

## Testy

```
node test/validate.js
```

Zkontroluje všechny úlohy (počet a unikátnost možností, rozsah správné odpovědi,
u rovnic dosazením i správnost výsledku) a sestaví denní sady na 800 dní dopředu.

## Struktura

- `js/tasks-math.js` – generátory matematických úloh (správná odpověď se vždy počítá)
- `js/tasks-cs.js` – banka českých úloh s vysvětlením
- `js/daily.js` – výběr denní sady (stejná pro všechny v daný den)
- `js/store.js` – ukládání (prohlížeč nebo Supabase) a přihlášení
- `js/app.js` – obrazovky
- `supabase/schema.sql` – tabulka `attempts` s pravidly, že každý vidí jen svá data
