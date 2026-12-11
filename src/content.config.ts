// Schéma obsahu webu (MASTER, kapitola 5). Chybné pole v souboru zastaví build.
import { defineCollection, reference } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

export const TEMATA = [
  'udrzitelnost-a-cirkularni-ekonomika',
  'podnikani-a-inovace',
  'vzdelavani',
  'rozvoj-regionu',
  'cestovni-ruch',
  'socialni-veci',
] as const;

export const CILOVE_SKUPINY = [
  'obcane',
  'obce',
  'podnikatele',
  'velke-podniky',
  'studenti',
  'verejny-sektor',
  'neziskovy-sektor',
] as const;

// overeno: potvrdila organizace; podklad: převzato z publikace (finální verze z 22. 10. 2026) nebo jejích dřívějších verzí.
// Oba stavy se zobrazují. k-overeni a nedolozeno se na web nedostanou (MASTER, kapitola 9).
export const stavOvereni = z.enum(['overeno', 'podklad', 'k-overeni', 'nedolozeno']);

const datum = z.string().regex(/^\d{4}(-\d{2})?$/, 'Použijte formát RRRR nebo RRRR-MM');

const temata = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/temata' }),
  schema: z.object({
    nazev: z.string(),
    // Kratší název pro dlaždice a čipy, kde se dlouhý název nevejde.
    kratky_nazev: z.string().optional(),
    cislo: z.number().int().min(1).max(6),
    barva: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
    barva_plocha: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
    text_na_plose: z.enum(['bila', 'nocni-modra']),
    uvod: z.string().default(''),
    // Pojmenované skupiny položek uvnitř tématu (zobrazí se jako samostatný blok na stránce tématu).
    podskupiny: z.array(z.object({ id: z.string(), nazev: z.string(), popis: z.string().default('') })).default([]),
  }),
});

const organizace = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/organizace' }),
  schema: z.object({
    nazev: z.string(),
    zkratka: z.string().optional(),
    // primy-vliv a spolupracujici odpovídají dvěma skupinám v podkladu,
    // partner-projektu je organizace, která v podkladu figuruje jen u konkrétního projektu.
    skupina: z.enum(['primy-vliv', 'spolupracujici', 'partner-projektu']),
    web: z.string().url().optional(),
    poradi: z.number().default(100),
  }),
});

// Číselník zdrojů financování (filtr v katalogu).
const financovani = defineCollection({
  loader: file('./src/content/financovani.yaml'),
  schema: z.object({
    nazev: z.string(),
    zkratka: z.string().optional(),
  }),
});

const projekty = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/projekty' }),
  schema: z.object({
    nazev: z.string(),
    kratky_nazev: z.string().optional(),
    tema: z.enum(TEMATA),
    // Další témata, kde se položka zobrazí také (např. IDZ ve Vzdělávání i v Podnikání a inovacích).
    dalsi_temata: z.array(z.enum(TEMATA)).default([]),
    typ: z.enum(['projekt', 'oblast']),
    // id podskupiny z tématu, pokud položka patří do pojmenovaného bloku
    podskupina: z.string().optional(),
    perex: z.string().max(200).default(''),
    cil: z.string().optional(),
    cilove_skupiny: z.array(z.enum(CILOVE_SKUPINY)).default([]),
    organizace: z
      .array(
        z.object({
          id: reference('organizace'),
          role: z.enum(['vedouci', 'spoluprace-interni', 'spoluprace-externi']),
        }),
      )
      .default([]),
    // Partneři, kteří nemají vlastní stránku organizace (např. firmy a města s finančním podílem).
    dalsi_partneri: z.array(z.string()).default([]),
    obdobi: z
      .object({
        zacatek: datum.optional(),
        konec: datum.optional(),
        prubezne: z.boolean().default(false),
        poznamka: z.string().optional(),
      })
      .optional(),
    // Ruční přepsání stavu; jinak se dopočítá z období (src/lib/format.ts).
    stav: z.enum(['planovano', 'probiha', 'ukonceno']).optional(),
    financovani: z.array(reference('financovani')).default([]),
    rozpocet: z.string().optional(),
    // Jedno souhrnné číslo do bočního panelu, např. "111,8 mil. Kč". Podrobný rozpis je v poli rozpocet.
    rozpocet_celkem: z.string().optional(),
    nastroje: z.array(z.string()).default([]),
    // Nejvýš čtyři výrazná čísla (dlaždice nahoře v detailu), např. { hodnota: "24", popis: "zapojených škol" }.
    cisla: z.array(z.object({ hodnota: z.string(), popis: z.string() })).max(4).default([]),
    // Odkazy na oficiální stránky projektu (jen schválené zdroje).
    odkazy: z.array(z.object({ nazev: z.string(), url: z.string().url() })).default([]),
    overeno: z
      .object({
        popis: stavOvereni.default('podklad'),
        harmonogram: stavOvereni.default('podklad'),
        financovani: stavOvereni.default('podklad'),
        vysledky: stavOvereni.default('podklad'),
      })
      .default({ popis: 'podklad', harmonogram: 'podklad', financovani: 'podklad', vysledky: 'podklad' }),
    // Interní poznámky ke kontrole; na web se nezobrazují.
    k_overeni: z.array(z.string()).default([]),
    aktualizovano: z.string().optional(),
    poradi: z.number().default(100),
  }),
});

// Stránky cílových skupin (MASTER 6.12). Název souboru je slug skupiny z číselníku CILOVE_SKUPINY.
const ciloveSkupiny = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/cilove-skupiny' }),
  schema: z.object({
    nazev: z.string(),
    // text tlačítka na úvodní stránce, např. "Podnikám"
    jsem: z.string(),
    poradi: z.number().default(100),
    // 3 až 5 nejrelevantnějších projektů pro skupinu
    doporucene: z.array(reference('projekty')).max(5).default([]),
    // Krátký návod „Jak se zapojit“: 2 až 4 kroky v řeči skupiny.
    zapojit: z.array(z.string()).max(4).default([]),
  }),
});

// Textové stránky (O iniciativě, Kontakty, Zdroje a citace)
const stranky = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/stranky' }),
  schema: z.object({ titulek: z.string(), popis: z.string(), poradi: z.number().default(100) }),
});

export const collections = { temata, organizace, financovani, projekty, 'cilove-skupiny': ciloveSkupiny, stranky };
