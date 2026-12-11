// Loga institucí ze složky src/assets/loga, pojmenovaná podle identifikátoru organizace (např. rra-pk.svg).
// Když logo chybí, stránky ukážou zkratku organizace.
const soubory = import.meta.glob<string>('../assets/loga/*.{svg,png,webp,jpg,jpeg}', {
  eager: true,
  query: '?url',
  import: 'default',
});

const podleId = new Map(
  Object.entries(soubory).map(([cesta, url]) => [cesta.split('/').pop()!.replace(/\.[^.]+$/, ''), url]),
);

export const logoOrganizace = (id: string): string | undefined => podleId.get(id);
