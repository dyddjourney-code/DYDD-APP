/** Canonical scoped appearance palettes. Profile is the sole selector. Cosmetic metadata, never authorization. */
export const appearanceKey = 'sandbox2_appearance';
export const appearancePalettes = [
  { id: 'fieldnotes', name: 'Field Notes', detail: 'Pale canvas · forest cloth', surface: '#eee8d9', panel: '#e1dbc9', text: '#2c3c2f', quiet: '#59614f', line: '#a3aa93', accent: '#745524', card: '#294c3e', cardtext: '#fff7e5', cardmuted: '#dfd2ac' },
  { id: 'forest', name: 'Forest night', detail: 'Deep pine · brass', surface: '#142b26', panel: '#1e3830', text: '#f1ecdf', quiet: '#c4caba', line: '#567162', accent: '#d4ad62', card: '#203f34', cardtext: '#fff8e7', cardmuted: '#d6c7a7' },
  { id: 'daylight', name: 'Daylight', detail: 'Ivory · evergreen', surface: '#f4f0e6', panel: '#e9e6d8', text: '#243b2d', quiet: '#53604e', line: '#a4ad96', accent: '#6d5424', card: '#fffcf3', cardtext: '#253f30', cardmuted: '#5d654e' },
  { id: 'campfire', name: 'Campfire', detail: 'Charcoal · warm parchment', surface: '#272c29', panel: '#353d35', text: '#f5edde', quiet: '#d4cfbe', line: '#7c8370', accent: '#deb976', card: '#eee1c3', cardtext: '#333e2e', cardmuted: '#626342' },
] as const;
export type Appearance = typeof appearancePalettes[number]['id'];
export const validAppearance = (value: unknown): value is Appearance => appearancePalettes.some(p => p.id === value);
export const resolveAppearance = (value: unknown): Appearance => validAppearance(value) ? value : 'fieldnotes';

/** Profile is the chooser, not a world/book skin. Keep this route boundary explicit. */
export const appearanceAppliesToPath = (path: string) =>
  path === '/profile' || path === '/hq' || path === '/journey' ||
  /^\/(?:courses|learn)(?:\/|$)/.test(path) ||
  path === '/outfitter/scripture-memory' || path === '/outfitter/gathering-guide';
