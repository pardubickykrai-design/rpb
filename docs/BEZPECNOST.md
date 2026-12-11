# Bezpečnost a soulad webu s pravidly veřejné správy

Podklad pro bezpečnostního manažera a IT Pardubického kraje. Stav k 3. 12. 2026.

Web Region příležitostí a budoucnosti je **statický web**: při sestavení vznikne složka obyčejných souborů HTML, CSS, JavaScriptu a písem. Nemá server s aplikací, databázi, administraci, přihlašování ani formuláře, které by odesílaly data. Tím odpadá většina obvyklých rizik webových aplikací (únik databáze, prolomení administrace, napadení formulářů).

## 1. Co bylo ověřeno

| Oblast | Stav | Jak ověřeno |
|---|---|---|
| Zdroje třetích stran (CDN, fonty, analytika, sledování) | žádné, vše se načítá z vlastní domény | kontrola sestaveného webu |
| Cookies a ukládání dat v prohlížeči | žádné; cookie lišta není potřeba | kontrola zdrojového kódu |
| Osobní údaje návštěvníků | web je nesbírá; hledání probíhá jen v prohlížeči návštěvníka | kontrola kódu |
| Osobní údaje v obsahu | kontaktní osoby z formulářů organizací se na web nepřebírají | kontrola obsahu |
| Odkazy na jiné weby | žádné | automatická kontrola všech stránek |
| Hesla a klíče v repozitáři | žádné | kontrola repozitáře |
| Zranitelnosti knihoven | 0 známých zranitelností (npm audit), Astro aktualizováno na 7.4.14 | `npm audit` |
| Bezpečnostní hlavičky | nastaveny v `vercel.json` (viz kapitola 3) | test v Chrome a Edge s hlavičkami: web funguje, podvržený skript i styl prohlížeč zablokuje |
| Vložené skripty a styly | žádné, vše jako samostatné soubory | kontrola sestaveného webu |
| Přístupnost (zákon č. 99/2019 Sb.) | automatická kontrola WCAG 2.1 AA bez nálezů, prohlášení o přístupnosti připraveno | axe-core, viz `docs/ZMENY-A-DOPLNENI.md` |
| Funkčnost v prohlížečích | Chrome 158 a Edge 158 na počítači i mobilu bez chyb; Safari zatím neotestováno | `npm run test:prohlizece` |

## 2. Co musí posoudit nebo rozhodnout kraj

Tyto body nejde vyřešit v kódu, závisí na pravidlech a smlouvách kraje.

1. **Kybernetická bezpečnost.** Kraj je povinnou osobou podle nového zákona o kybernetické bezpečnosti, který od listopadu 2025 provádí směrnici NIS2 (přesné zařazení a povinnosti ověří bezpečnostní manažer kraje). Z toho obvykle plyne posouzení dodavatelů a služeb, evidence aktiv a pravidla pro správu přístupů. Týká se to hlavně hostingu (Vercel), GitHubu a domény.
2. **Hosting.** Web teď běží na Vercelu (společnost se sídlem v USA, globální síť serverů). Pokud pravidla kraje vyžadují hosting v EU, v ČR nebo na vlastních serverech kraje, je to snadné: složku `dist/` lze nahrát na jakýkoli webový server (nginx, Apache, IIS). Hlavičky z kapitoly 3 je pak potřeba nastavit na tom serveru.
3. **GDPR a záznamy o přístupech.** I statický hosting ukládá technické záznamy (IP adresy návštěvníků). U Vercelu je potřeba posoudit smlouvu o zpracování osobních údajů (DPA) a předávání dat mimo EU. Při hostingu u kraje se to řídí pravidly kraje.
4. **Tarif Vercelu.** Bezplatný tarif Hobby je podle podmínek Vercelu jen pro nekomerční osobní použití. Pro web kraje je potřeba tarif Pro, nebo jiný hosting.
5. **Veřejný repozitář.** Kód je na GitHubu veřejně (důvod: omezení tarifu Hobby). Neobsahuje tajné údaje ani podklady, ale pravidla kraje mohou vyžadovat soukromý repozitář. Na tarifu Pro to jde.
6. **Účty a přístupy.** Zapnout dvoufázové ověření na GitHubu i Vercelu u všech, kdo mají přístup. Při předání převést repozitář a projekt na účty kraje a odebrat přístupy dodavatele.
7. **Náhledy na Vercelu.** Každá větev má veřejnou náhledovou adresu (včetně interní stránky `/kontrola-dat/`). Na tarifu Pro lze náhledy chránit heslem nebo přihlášením (Deployment Protection). Všechny adresy na Vercelu posílají hlavičku `X-Robots-Tag: noindex, nofollow`, takže je vyhledávače neindexují. Nastavení je jen v `vercel.json` a na ostrý web (podstránka paradnikraj.cz) se nepřenáší.
8. **Doména a HTTPS.** Doménu, certifikát a případně DNSSEC zajišťuje kraj. Hlavička HSTS je nastavena konzervativně (1 rok, bez subdomén a bez preload), aby neovlivnila jiné weby na doméně kraje.
9. **Kontakt pro hlášení bezpečnostních chyb.** Až kraj určí kontakt, přidá se soubor `/.well-known/security.txt`.

## 3. Bezpečnostní hlavičky

Nastavené ve `vercel.json`. Při hostingu jinde je potřeba je přenést do konfigurace serveru.

| Hlavička | Hodnota | Účel |
|---|---|---|
| Content-Security-Policy | `default-src 'self'; script-src 'self'; style-src 'self'; style-src-elem 'self'; style-src-attr 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests` | Prohlížeč smí načítat jen soubory z vlastní domény; podvržený skript nebo styl nespustí. |
| Strict-Transport-Security | `max-age=31536000` | Vynucuje HTTPS. |
| X-Content-Type-Options | `nosniff` | Prohlížeč nehádá typ souborů. |
| X-Frame-Options | `DENY` | Web nejde vložit do cizí stránky (ochrana proti clickjackingu). |
| Referrer-Policy | `strict-origin-when-cross-origin` | Neposílá cizím webům celou adresu stránky. |
| Permissions-Policy | `camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()` | Zakazuje přístup ke kameře, mikrofonu, poloze a podobně. |
| Cross-Origin-Opener-Policy | `same-origin` | Izolace okna od cizích stránek. |
| Cross-Origin-Resource-Policy | `same-origin` | Soubory webu nejde vkládat do cizích stránek. |

Jediná výjimka v CSP je `style-src-attr 'unsafe-inline'`: povoluje atributy `style="…"`, kterými web nastavuje barvy témat a pozice pruhů na časové ose. Bloky stylů ani skripty povolené nejsou. Riziko je minimální, protože obsah webu nepochází od návštěvníků.

### Příklad pro nginx

```nginx
add_header Content-Security-Policy "default-src 'self'; script-src 'self'; style-src 'self'; style-src-elem 'self'; style-src-attr 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests" always;
add_header Strict-Transport-Security "max-age=31536000" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-Frame-Options "DENY" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()" always;
add_header Cross-Origin-Opener-Policy "same-origin" always;
add_header Cross-Origin-Resource-Policy "same-origin" always;
```

## 4. Jak to ověřit po nasazení

Na finální adrese (s doménou kraje) lze web zkontrolovat veřejnými nástroji, které ukážou hodnocení hlaviček a HTTPS:

- Mozilla HTTP Observatory (hodnocení bezpečnostních hlaviček),
- SSL Labs od Qualys (nastavení HTTPS a certifikátu),
- případně interní skener zranitelností nebo penetrační test kraje.

Před každou větší změnou stačí spustit `npm audit` (zranitelnosti knihoven) a `npm run test:prohlizece` (funkčnost v prohlížečích).
