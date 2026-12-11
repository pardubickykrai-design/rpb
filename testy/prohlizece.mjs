// Test webu v nainstalovaných prohlížečích (Chrome, Edge) a ve WebKitu (jádro Safari).
// Spuštění: nejdřív `npm run build` a `npx astro preview`, pak
//   node testy/prohlizece.mjs chrome
//   node testy/prohlizece.mjs msedge
//   node testy/prohlizece.mjs webkit   (vyžaduje `npx playwright install webkit`)
// Volitelně druhý argument: složka pro snímky obrazovky.
import { chromium, webkit } from 'playwright';
import { mkdirSync } from 'node:fs';

const prohlizec = process.argv[2] ?? 'chrome';
const snimky = process.argv[3];
const ZAKLAD = process.env.ADRESA ?? 'http://127.0.0.1:4321';
if (snimky) mkdirSync(snimky, { recursive: true });

const browser =
  prohlizec === 'webkit' ? await webkit.launch() : await chromium.launch({ channel: prohlizec });
const verze = browser.version();

const index = await (await fetch(`${ZAKLAD}/hledat.json`)).json();
const stranky = [
  '/', '/temata/', '/projekty/', '/casova-osa/', '/organizace/', '/cilove-skupiny/', '/mapa-vazeb/',
  '/o-iniciative/', '/zdroje/', '/kontakty/', '/pristupnost/', '/hledat/?q=kraj',
  ...index.map((z) => z.url),
  ...['obcane', 'obce', 'podnikatele', 'velke-podniky', 'studenti', 'verejny-sektor', 'neziskovy-sektor'].map((c) => `/cilova-skupina/${c}/`),
];

const nalezy = [];
const zaznam = (typ, kde, co) => nalezy.push(`${typ} | ${kde} | ${co}`);

const zarizeni = [
  { nazev: 'pocitac', viewport: { width: 1280, height: 900 } },
  { nazev: 'mobil', viewport: { width: 390, height: 844 }, isMobile: prohlizec !== 'webkit' ? true : undefined, hasTouch: true },
];

for (const z of zarizeni) {
  const kontext = await browser.newContext({ viewport: z.viewport, isMobile: z.isMobile, hasTouch: z.hasTouch, locale: 'cs-CZ' });
  const page = await kontext.newPage();
  let aktualni = '';
  page.on('console', (m) => m.type() === 'error' && zaznam('konzole', `${z.nazev} ${aktualni}`, m.text()));
  page.on('pageerror', (e) => zaznam('chyba JS', `${z.nazev} ${aktualni}`, e.message));

  for (const u of stranky) {
    aktualni = u;
    const odpoved = await page.goto(ZAKLAD + u, { waitUntil: 'networkidle' });
    if (!odpoved || odpoved.status() !== 200) zaznam('stav', `${z.nazev} ${u}`, String(odpoved?.status()));
    const sirka = await page.evaluate(() => document.documentElement.scrollWidth);
    if (sirka > z.viewport.width) zaznam('přetéká', `${z.nazev} ${u}`, `${sirka} px`);
    const pisma = await page.evaluate(() => document.fonts.check('800 40px "Archivo Variable"') && document.fonts.check('400 16px "Public Sans Variable"'));
    if (!pisma) zaznam('písma', `${z.nazev} ${u}`, 'písma identity se nenačetla');
  }

  // Funkce: filtr cílové skupiny v katalogu
  aktualni = '/projekty/ filtr';
  await page.goto(`${ZAKLAD}/projekty/`, { waitUntil: 'networkidle' });
  const pred = await page.locator('.seznam .karta:not([hidden])').count();
  await page.locator('.cs-radek .cip[data-hodnota="studenti"]').click();
  const po = await page.locator('.seznam .karta:not([hidden])').count();
  if (!(po > 0 && po < pred)) zaznam('funkce', `${z.nazev} katalog`, `filtr Studenti: ${pred} → ${po}`);
  if (!page.url().includes('cil=studenti')) zaznam('funkce', `${z.nazev} katalog`, 'filtr se nezapsal do adresy');

  // Funkce: časová osa začíná rokem 2022 a filtr podle nástroje zúží výběr
  aktualni = '/casova-osa/';
  await page.goto(`${ZAKLAD}/casova-osa/`, { waitUntil: 'networkidle' });
  const prvniRok = await page.locator('.osa__roky span').first().textContent();
  if (prvniRok?.trim() !== '2022') zaznam('funkce', `${z.nazev} časová osa`, `osa začíná rokem ${prvniRok}`);
  aktualni = '/projekty/?nas=policy-learning';
  await page.goto(`${ZAKLAD}/projekty/?nas=policy-learning`, { waitUntil: 'networkidle' });
  const sNastrojem = await page.locator('.seznam .karta:not([hidden])').count();
  if (!(sNastrojem > 0 && sNastrojem < pred)) zaznam('funkce', `${z.nazev} katalog`, `filtr nástroje: ${sNastrojem} položek`);

  // Funkce: hledání bez diakritiky a se zkratkou
  for (const dotaz of ['dusevni zdravi', 'hsou', 'rra pk']) {
    aktualni = `/hledat/?q=${dotaz}`;
    await page.goto(`${ZAKLAD}/hledat/?q=${encodeURIComponent(dotaz)}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(300);
    const pocet = await page.locator('.vysledek__nazev').count();
    if (pocet === 0) zaznam('funkce', `${z.nazev} hledání`, `„${dotaz}“ nic nenašlo`);
  }

  // Funkce: mobilní menu
  if (z.nazev === 'mobil') {
    aktualni = '/ menu';
    await page.goto(`${ZAKLAD}/`, { waitUntil: 'networkidle' });
    await page.locator('.menu-tlacitko').click();
    if (!(await page.locator('#hlavni-menu').isVisible())) zaznam('funkce', 'mobil menu', 'menu se neotevřelo');
    await page.keyboard.press('Escape');
    if (await page.locator('#hlavni-menu').isVisible()) zaznam('funkce', 'mobil menu', 'Esc menu nezavřel');
  }

  if (snimky) {
    for (const [nazev, u] of [['uvod', '/'], ['tema', '/tema/socialni-veci/'], ['detail', '/projekty/hsou/'], ['katalog', '/projekty/'], ['osa', '/casova-osa/']]) {
      await page.goto(ZAKLAD + u, { waitUntil: 'networkidle' });
      await page.screenshot({ path: `${snimky}/${prohlizec}-${z.nazev}-${nazev}.png`, fullPage: false });
    }
  }
  await kontext.close();
}
await browser.close();

console.log(`${prohlizec} ${verze}: ${stranky.length} stránek × 2 zařízení, ${nalezy.length} nálezů`);
nalezy.forEach((n) => console.log('  ' + n));
process.exit(nalezy.length ? 1 : 0);
