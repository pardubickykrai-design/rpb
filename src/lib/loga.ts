// Loga institucí ze složky src/assets/loga, pojmenovaná podle identifikátoru organizace (např. rra-pk.png).
// Bílé logo určené na tmavý podklad má v názvu „.tmave“ (např. ieva.tmave.svg).
// Když logo chybí, stránky ukážou zkratku organizace.
const soubory = import.meta.glob<string>('../assets/loga/*.{svg,png,webp,jpg,jpeg}', {
  eager: true,
  query: '?url',
  import: 'default',
});

export interface Logo {
  url: string;
  tmave: boolean;
}

const podleId = new Map<string, Logo>(
  Object.entries(soubory).map(([cesta, url]) => {
    const nazev = cesta.split('/').pop()!.replace(/\.[^.]+$/, '');
    const tmave = nazev.endsWith('.tmave');
    return [nazev.replace(/\.tmave$/, ''), { url, tmave }];
  }),
);

export const logoOrganizace = (id: string): Logo | undefined => podleId.get(id);
