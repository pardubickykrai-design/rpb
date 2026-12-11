# Návod pro správu webu Region příležitostí a budoucnosti

Návod pro pracovníky Pardubického kraje, kteří budou upravovat obsah webu. Doplňuje zaškolení v Claude Code (4 hodiny).

## 1. Jak web funguje

- Web je **statický**: sada hotových stránek bez databáze a bez administrace. Proto je rychlý, bezpečný a dá se nahrát na jakýkoli hosting.
- Obsah je v textových souborech ve složce `src/content/`. Úprava obsahu = úprava textového souboru.
- Z těchto souborů se příkazem `npm run build` vytvoří složka `dist/`. To je hotový web, který se nahrává na server.
- Úpravy můžete dělat sami v textovém editoru, nebo je zadat Claude Code běžnou češtinou (např. „U projektu REWARD změň konec na prosinec 2028“).

## 2. Kde je jaký obsah

| Co upravuji | Soubor |
|---|---|
| Projekt nebo další řešená oblast | `src/content/projekty/<název>.md` |
| Instituce (popis, zkratka, web) | `src/content/organizace/<název>.md` |
| Logo instituce | `src/assets/loga/<název instituce>.png` nebo `.svg` |
| Téma (název, barva, úvod) | `src/content/temata/<název>.md` |
| Stránka cílové skupiny | `src/content/cilove-skupiny/<název>.md` |
| Zdroje financování (číselník) | `src/content/financovani.yaml` |
| O iniciativě, Kontakty, Zdroje, Prohlášení o přístupnosti | `src/content/stranky/` |
| Patička | `src/components/Paticka.astro` |
| Barvy a písma | `src/styles/global.css` (proměnné na začátku souboru) |

## 3. Soubor projektu

Každý projekt má dvě části. Nahoře mezi čarami `---` jsou údaje, pod nimi texty v odrážkách.

```markdown
---
nazev: "REWARD"
tema: "rozvoj-regionu"              # jedno ze šesti témat
typ: "projekt"                      # projekt = neinvestiční projekt, oblast = další řešená oblast
perex: "Krátký popis do 200 znaků."
cil: "Cíl projektu jednou větou."
cilove_skupiny: [obce, podnikatele] # obcane, obce, podnikatele, velke-podniky, studenti, verejny-sektor, neziskovy-sektor
organizace:
  - { id: rra-pk, role: vedouci }   # vedouci, spoluprace-interni (krajská organizace), spoluprace-externi (partner)
obdobi:
  zacatek: "2024-04"                # rok, nebo rok-měsíc
  konec: "2028-06"                  # u dlouhodobých oblastí místo konce: prubezne: true
financovani: [interreg-europe]      # kódy ze souboru financovani.yaml
rozpocet_celkem: "2,2 mil. EUR"     # jedno číslo do bočního panelu
rozpocet: "Podrobný rozpis rozpočtu."
nastroje: ["Networking", "Policy learning"]
cisla: [{ hodnota: "9", popis: "partnerů z 8 zemí" }]   # nejvýš 4 dlaždice
odkazy:
  - { nazev: "REWARD na webu Interreg Europe", url: "https://..." }
aktualizovano: "2026-12-11"         # datum poslední kontroly údajů
---

## S čím vám pomůže
- ...

## Aktivity
- Odkaz na instituci se píše takto: [RRA PK](/organizace/rra-pk/)

## Co už se povedlo
- ...

## Jak se zapojit
- ...
```

Pravidla:

- **Stav projektu** (plánováno, probíhá, ukončeno) se počítá sám podle období. Neměňte ho ručně.
- **Interní poznámky** patří do pole `k_overeni`. Na web se nezobrazují.
- **Osobní údaje** (jména, telefony, osobní e-maily) na web nedávejte. Odkazujte na instituci.
- **Odkazy ven** jen na oficiální a schválené stránky.
- **Nový projekt**: zkopírujte podobný soubor, přejmenujte ho (malá písmena, bez diakritiky, slova oddělená pomlčkou) a upravte údaje. Název souboru je zároveň adresa stránky.
- **Logo instituce**: soubor pojmenujte stejně jako soubor instituce (např. `rra-pk.png`) a vložte do `src/assets/loga/`. Bílé logo na tmavý podklad pojmenujte `rra-pk.tmave.svg`. Používejte jen loga se souhlasem organizace.

## 4. Kontrola a zveřejnění

1. Spusťte náhled: `npm run dev` a otevřete http://localhost:4321.
2. Zkontrolujte upravené stránky.
3. Sestavte web: `npm run build`. Když je v datech chyba (např. překlep v kódu tématu), sestavení skončí chybou s popisem, co opravit.
4. Zveřejněte novou verzi podle zvoleného hostingu:
   - **Podstránka webu Parádní kraj**: obsah složky `dist/` předejte agentuře, která ho nahraje místo předchozí verze.
   - **Vercel**: uložte změny do Gitu a odešlete je do větve `main`, web se zveřejní sám.

Claude Code umí všechny kroky udělat za vás. Stačí napsat, co chcete změnit, a nakonec „zkontroluj a sestav web“.

## 5. Doporučený rytmus aktualizací

- Dvakrát ročně obeslat organizace formulářem k aktualizaci údajů (vzory formulářů jsou v předaných podkladech).
- U každého projektu po kontrole změnit datum `aktualizovano`.
- Ukončené projekty na webu nechat: zobrazí se jako ukončené a zůstanou v časové ose.
