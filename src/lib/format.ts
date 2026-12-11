import type { Projekt } from './obsah';

const MESICE = ['leden', 'únor', 'březen', 'duben', 'květen', 'červen', 'červenec', 'srpen', 'září', 'říjen', 'listopad', 'prosinec'];

/** "2024-04" → "duben 2024", "2025" → "2025" */
export function datumSlovy(d: string): string {
  const [rok, mesic] = d.split('-');
  return mesic ? `${MESICE[Number(mesic) - 1]} ${rok}` : rok;
}

/** Období realizace v textu bez pomlček: "od dubna 2024 do června 2028", "od roku 2004, průběžně". */
export function obdobiSlovy(p: Projekt): string {
  const o = p.data.obdobi;
  if (!o?.zacatek) return '';
  const od = datumSlovy(o.zacatek);
  if (o.prubezne || !o.konec) return `od ${od.includes(' ') ? od : 'roku ' + od}, průběžně`;
  if (o.zacatek === o.konec) return datumSlovy(o.zacatek);
  return `${datumSlovy(o.zacatek)} až ${datumSlovy(o.konec)}`;
}

export type Stav = 'planovano' | 'probiha' | 'ukonceno';
export const STAV_NAZEV: Record<Stav, string> = { planovano: 'Plánováno', probiha: 'Probíhá', ukonceno: 'Ukončeno' };

/** Barva cílové skupiny, stejná na celém webu (tečka u štítků a filtrů). */
export const CILOVE_SKUPINY_BARVA: Record<string, string> = {
  obcane: '#E39B2D',
  obce: '#8B5E34',
  podnikatele: '#6B4FBB',
  'velke-podniky': '#2F3E8F',
  studenti: '#3C7DD9',
  'verejny-sektor': '#1F7A8C',
  'neziskovy-sektor': '#C2557A',
};

/** Stav se dopočítá z období k datu sestavení webu, pokud není v souboru uveden ručně. */
export function stavProjektu(p: Projekt, dnes = new Date()): Stav | undefined {
  if (p.data.stav) return p.data.stav;
  const o = p.data.obdobi;
  if (!o?.zacatek) return undefined;
  const mesic = dnes.getFullYear() * 12 + dnes.getMonth();
  const naMesic = (d: string, konec: boolean) => {
    const [r, m] = d.split('-').map(Number);
    return r * 12 + (m ? m - 1 : konec ? 11 : 0);
  };
  if (naMesic(o.zacatek, false) > mesic) return 'planovano';
  if (!o.prubezne && o.konec && naMesic(o.konec, true) < mesic) return 'ukonceno';
  return 'probiha';
}

export const CILOVE_SKUPINY_NAZEV: Record<string, string> = {
  obcane: 'Občané',
  obce: 'Obce, města a regiony',
  podnikatele: 'Podnikatelé a MSP',
  'velke-podniky': 'Firmy a společnosti',
  studenti: 'Žáci a studenti',
  'verejny-sektor': 'Veřejný sektor',
  'neziskovy-sektor': 'Neziskový sektor',
};

export const ROLE_NAZEV: Record<string, string> = {
  vedouci: 'Vede',
  'spoluprace-interni': 'Spolupracují krajské organizace',
  'spoluprace-externi': 'Spolupracují partneři',
};

/**
 * Nástroje podle schématu RPB rozdělené do čtyř barevných skupin.
 * Barva se používá u štítků nástrojů na detailu a ve filtru katalogu.
 */
export const NASTROJE_SKUPINY = [
  {
    id: 'podpora',
    nazev: 'Podpora a poradenství',
    barva: '#C8102E',
    nastroje: ['Dotační politika a finanční výpomoc', 'Poradenství a konzultace', 'Stipendia', 'Odměny', 'Soutěže'],
  },
  {
    id: 'znalosti',
    nazev: 'Vzdělávání a sdílení zkušeností',
    barva: '#3862AA',
    nastroje: ['Vzdělávání a rozvoj dovedností', 'Výměna dobré praxe', 'Exkurze a studijní návštěvy', 'Policy learning', 'Akce a události'],
  },
  {
    id: 'spoluprace',
    nazev: 'Spolupráce a propojování',
    barva: '#1E7A46',
    nastroje: ['Networking', 'Platformy a pracovní skupiny', 'Multi-helix spolupráce', 'Marketing'],
  },
  {
    id: 'strategie',
    nazev: 'Strategie, data a pilotní řešení',
    barva: '#6B4FBB',
    nastroje: ['Strategické dokumenty a akční plány', 'Monitoring a analýzy', 'Portály, databáze a katalogy', 'Územní intervence', 'Pilotní ověřování'],
  },
] as const;

export const skupinaNastroje = (n: string) =>
  NASTROJE_SKUPINY.find((s) => (s.nastroje as readonly string[]).includes(n)) ?? NASTROJE_SKUPINY[0];
