import { getCollection, type CollectionEntry } from 'astro:content';

export type Tema = CollectionEntry<'temata'>;
export type Projekt = CollectionEntry<'projekty'>;

export interface TemaSPolozkami {
  tema: Tema;
  projekty: Projekt[];
  oblasti: Projekt[];
}

const podlePoradi = (a: Projekt, b: Projekt) =>
  a.data.poradi - b.data.poradi || a.data.nazev.localeCompare(b.data.nazev, 'cs');

/** Všech šest témat v pořadí podle čísla, každé s projekty a oblastmi (včetně položek, které sem patří jako další téma). Počty se vždy počítají z dat. */
export async function nactiTemata(): Promise<TemaSPolozkami[]> {
  const temata = (await getCollection('temata')).sort((a, b) => a.data.cislo - b.data.cislo);
  const polozky = (await getCollection('projekty')).sort(podlePoradi);
  return temata.map((tema) => {
    const vTematu = polozky.filter((p) => p.data.tema === tema.id || p.data.dalsi_temata.includes(tema.id));
    return {
      tema,
      projekty: vTematu.filter((p) => p.data.typ === 'projekt'),
      oblasti: vTematu.filter((p) => p.data.typ === 'oblast'),
    };
  });
}

/** České skloňování podle počtu: sklonuj(3, ['projekt', 'projekty', 'projektů']). */
export function sklonuj(pocet: number, tvary: [string, string, string]): string {
  if (pocet === 1) return `${pocet} ${tvary[0]}`;
  if (pocet >= 2 && pocet <= 4) return `${pocet} ${tvary[1]}`;
  return `${pocet} ${tvary[2]}`;
}

export const kratkyNazevTematu = (t: Tema) => t.data.kratky_nazev ?? t.data.nazev;

export const zobrazovanyNazev = (p: Projekt) => p.data.kratky_nazev ?? p.data.nazev;

/** Barva textu na tematické ploše. */
export const textNaPlose = (t: Tema) =>
  t.data.text_na_plose === 'bila' ? 'var(--bila)' : 'var(--nocni-modra)';

/** Odrážky z jedné sekce těla projektu, např. sekce(p, 'S čím vám pomůže'). */
export function sekce(p: Projekt, nadpis: string): string[] {
  const radky = (p.body ?? '').split('\n');
  const start = radky.findIndex((r) => r.trim() === `## ${nadpis}`);
  if (start === -1) return [];
  const vysledek: string[] = [];
  for (const r of radky.slice(start + 1)) {
    if (r.startsWith('## ')) break;
    const m = r.match(/^\s*-\s+(.*)$/);
    if (m) vysledek.push(m[1].trim());
  }
  return vysledek;
}

/** Na web jdou jen údaje ověřené organizací nebo převzaté z podkladu (MASTER, kapitola 9). */
export const zobrazit = (stav: string) => stav === 'overeno' || stav === 'podklad';

export type Organizace = CollectionEntry<'organizace'>;

export async function nactiOrganizace(): Promise<Map<string, Organizace>> {
  const vse = await getCollection('organizace');
  return new Map(vse.map((o) => [o.id, o]));
}

export async function nactiFinancovani(): Promise<Map<string, CollectionEntry<'financovani'>>> {
  const vse = await getCollection('financovani');
  return new Map(vse.map((f) => [f.id, f]));
}

export const zkratkaOrg = (o?: Organizace) => (o ? (o.data.zkratka ?? o.data.nazev) : '');

/** Podobné položky: stejné téma, pak shoda cílových skupin. */
export function podobne(p: Projekt, vse: Projekt[], pocet = 3): Projekt[] {
  const skore = (q: Projekt) =>
    (q.data.tema === p.data.tema ? 10 : 0) + q.data.cilove_skupiny.filter((c) => p.data.cilove_skupiny.includes(c)).length;
  return vse
    .filter((q) => q.id !== p.id)
    .map((q) => ({ q, s: skore(q) }))
    .filter(({ s }) => s > 0)
    .sort((a, b) => b.s - a.s || a.q.data.poradi - b.q.data.poradi)
    .slice(0, pocet)
    .map(({ q }) => q);
}

/**
 * Název ve tvaru „ZKRATKA (celý název)“ rozdělí na dva řádky: zkratka jako hlavní titulek, celý název pod ním.
 * Ostatní názvy vrací beze změny. Např. „IDZ (Implementace dlouhodobého záměru)“.
 */
export function rozdelNazev(nazev: string): { hlavni: string; podnazev?: string } {
  const m = nazev.match(/^(\S{2,10})\s+\((.+)\)$/);
  if (!m) return { hlavni: nazev };
  const pod = m[2].charAt(0).toUpperCase() + m[2].slice(1);
  return { hlavni: m[1], podnazev: pod };
}

const escapuj = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * Text odrážky s odkazy ve tvaru Markdownu [text](/adresa/) převede na bezpečné HTML.
 * Povolené jsou jen vnitřní adresy začínající lomítkem a adresy https.
 */
export function textSOdkazy(text: string): string {
  let html = '';
  let posledni = 0;
  for (const m of text.matchAll(/\[([^\]]+)\]\(([^)\s]+)\)/g)) {
    const [cely, popis, url] = m;
    html += escapuj(text.slice(posledni, m.index));
    html += /^(\/|https:\/\/)/.test(url) ? `<a href="${escapuj(url)}">${escapuj(popis)}</a>` : escapuj(popis);
    posledni = (m.index ?? 0) + cely.length;
  }
  return html + escapuj(text.slice(posledni));
}

/** Text bez odkazů (pro karty a hledání). */
export const textBezOdkazu = (text: string) => text.replace(/\[([^\]]+)\]\([^)\s]+\)/g, '$1');

/** Identifikátor nástroje do adresy filtru, např. „Policy learning“ → „policy-learning“. */
export const nastrojId = (n: string) =>
  n.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
