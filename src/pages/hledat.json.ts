// Index pro vyhledávání (MASTER 6.7). Vzniká při sestavení webu, hledá se v prohlížeči.
// Zkratky se rozepisují a plné názvy dostávají zkratku, aby šlo najít oboje.
import { getCollection } from 'astro:content';
import { kratkyNazevTematu } from '../lib/obsah';

// Zkratky z podkladu, které nejsou názvy organizací ani zdrojů financování
const SLOVNIK: [string, string][] = [
  ['HSOÚ', 'hospodářsky a sociálně ohrožená území'],
  ['HSOÚ', 'sociálně ohrožen'],
  ['IDZ', 'Implementace dlouhodobého záměru'],
  ['ROC', 'Regionální odpadové centrum'],
  ['RSK', 'Regionální stálá konference'],
  ['OSPOD', 'orgán sociálně-právní ochrany dětí'],
  ['RIS3', 'regionální inovační strategie'],
  ['MSP', 'malé a střední podniky'],
  ['ORP', 'obec s rozšířenou působností'],
  ['EBCB', 'East Bohemia Convention Bureau'],
  ['EBFO', 'East Bohemia Film Office'],
  ['ReSAO', 'regionální strategie adaptačních opatření'],
  ['RUMA', 'regionální aliance pro řízení rozvoje dovedností'],
  ['CE', 'cirkulární ekonomika'],
  ['UPCE', 'Univerzita Pardubice'],
  ['Pk', 'Pardubický kraj'],
];

export async function GET() {
  const [projekty, temata, organizace, financovani] = await Promise.all([
    getCollection('projekty'),
    getCollection('temata'),
    getCollection('organizace'),
    getCollection('financovani'),
  ]);
  const zkratky: [string, string][] = [
    ...SLOVNIK,
    ...organizace.filter((o) => o.data.zkratka).map((o) => [o.data.zkratka!, o.data.nazev] as [string, string]),
    ...financovani.filter((f) => f.data.zkratka).map((f) => [f.data.zkratka!, f.data.nazev] as [string, string]),
  ];
  const obsahuje = (text: string, hledane: string) =>
    new RegExp(`(^|[^\\p{L}\\p{N}])${hledane.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^\\p{L}\\p{N}])`, 'iu').test(text);
  // Ke každému textu přidá rozepsané zkratky a zkratky plných názvů
  const rozsir = (text: string) =>
    zkratky
      .filter(([z, plne]) => obsahuje(text, z) || text.toLowerCase().includes(plne.toLowerCase()))
      .map(([z, plne]) => `${z} ${plne}`)
      .join(' ');
  const tema = (id: string) => temata.find((t) => t.id === id)!;
  const orgNazvy = (p: (typeof projekty)[number]) =>
    p.data.organizace
      .map((o) => organizace.find((x) => x.id === o.id.id))
      .map((o) => `${o?.data.nazev ?? ''} ${o?.data.zkratka ?? ''}`)
      .join(' ');
  const bezMarkdownu = (t?: string) => (t ?? '').replace(/^#+\s.*$/gm, '').replace(/^\s*-\s+/gm, '').replace(/\[([^\]]+)\]\([^)\s]+\)/g, '$1').replace(/\s+/g, ' ').trim();

  const zaznamy = [
    ...projekty.map((p) => {
      const t = tema(p.data.tema);
      const text = [p.data.perex, p.data.cil ?? '', bezMarkdownu(p.body), orgNazvy(p), p.data.dalsi_partneri.join(' ')].join(' ');
      return {
        skupina: 'projekty',
        typ: p.data.typ === 'projekt' ? 'Projekt' : 'Oblast',
        nazev: p.data.nazev,
        url: `/projekty/${p.id}/`,
        tema: `${t.data.cislo} · ${kratkyNazevTematu(t)}`,
        barva: t.data.barva,
        perex: p.data.perex,
        text: `${text} ${rozsir(`${p.data.nazev} ${text}`)}`,
      };
    }),
    ...temata.map((t) => ({
      skupina: 'temata',
      typ: 'Téma',
      nazev: t.data.nazev,
      url: `/tema/${t.id}/`,
      tema: `${t.data.cislo} · ${kratkyNazevTematu(t)}`,
      barva: t.data.barva,
      perex: t.data.uvod,
      text: `${t.data.uvod} ${rozsir(t.data.uvod)}`,
    })),
    ...organizace.map((o) => ({
      skupina: 'instituce',
      typ: 'Instituce',
      nazev: o.data.zkratka && o.data.zkratka !== o.data.nazev ? `${o.data.nazev} (${o.data.zkratka})` : o.data.nazev,
      url: `/organizace/${o.id}/`,
      tema: '',
      barva: '',
      perex: bezMarkdownu(o.body).split(/(?<=\.)\s/)[0] ?? '',
      text: `${bezMarkdownu(o.body)} ${rozsir(`${o.data.nazev} ${o.data.zkratka ?? ''} ${o.body ?? ''}`)}`,
    })),
  ];
  return new Response(JSON.stringify(zaznamy), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
