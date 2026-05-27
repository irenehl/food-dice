export interface Mood {
  id: string;
  glyph: string;
  i18nKey: string;
  cuisines: string[];
  priceMax?: 1 | 2 | 3 | 4;
  requireOpenNow?: boolean;
  /** Tint used on the mood card edge. */
  accent: 'cherry' | 'mustard' | 'mint' | 'bone';
}

/**
 * Curated moods that bypass the "type a cuisine" friction. Each mood maps to a
 * set of cuisine queries used for the Places search, plus optional filters.
 * Keep glyphs to single emojis for clean rendering across iOS/Android.
 */
export const MOODS: Mood[] = [
  {
    id: 'hangover',
    glyph: '🍳',
    i18nKey: 'moods.hangover',
    cuisines: ['Breakfast', 'Burger', 'Diner', 'Pho'],
    requireOpenNow: true,
    accent: 'mustard',
  },
  {
    id: 'date_night',
    glyph: '🍷',
    i18nKey: 'moods.dateNight',
    cuisines: ['Italian', 'Steakhouse', 'Wine bar', 'Tapas'],
    accent: 'cherry',
  },
  {
    id: 'quick_lunch',
    glyph: '⚡',
    i18nKey: 'moods.quickLunch',
    cuisines: ['Sandwich', 'Salad', 'Bowl', 'Sushi'],
    requireOpenNow: true,
    priceMax: 2,
    accent: 'mint',
  },
  {
    id: 'treat',
    glyph: '✨',
    i18nKey: 'moods.treatYourself',
    cuisines: ['Steakhouse', 'Omakase', 'Tasting menu', 'French'],
    priceMax: 4,
    accent: 'mustard',
  },
  {
    id: 'comfort',
    glyph: '🍜',
    i18nKey: 'moods.comfortFood',
    cuisines: ['Ramen', 'Pizza', 'Mac and cheese', 'Pho', 'Curry'],
    accent: 'cherry',
  },
  {
    id: 'adventurous',
    glyph: '🌶️',
    i18nKey: 'moods.adventurous',
    cuisines: ['Ethiopian', 'Peruvian', 'Korean', 'Lebanese', 'Indonesian'],
    accent: 'cherry',
  },
  {
    id: 'healthy',
    glyph: '🥗',
    i18nKey: 'moods.healthyIsh',
    cuisines: ['Poke', 'Mediterranean', 'Salad', 'Vegan'],
    accent: 'mint',
  },
  {
    id: 'late_night',
    glyph: '🌙',
    i18nKey: 'moods.lateNight',
    cuisines: ['Pizza', 'Tacos', 'Burger', 'Late night'],
    requireOpenNow: true,
    accent: 'mustard',
  },
];

/** Default cuisine glyphs used by the die when the user has no mood picked. */
export const DEFAULT_DICE_GLYPHS = ['🍕', '🍣', '🌮', '🍔', '🍜', '🥗'];

/** Glyph for a custom craving slot. */
export const CUSTOM_GLYPH = '✏️';

export function dicedGlyphsForMoods(moodIds: string[], customCravings: string[]): string[] {
  const glyphs: string[] = [];
  for (const id of moodIds) {
    const mood = MOODS.find((m) => m.id === id);
    if (mood) glyphs.push(mood.glyph);
  }
  if (customCravings.length > 0) {
    glyphs.push(CUSTOM_GLYPH);
  }
  return glyphs.length > 0 ? glyphs : DEFAULT_DICE_GLYPHS;
}

export function cuisinesForSelection(
  moodIds: string[],
  customCravings: string[]
): string[] {
  const cuisines = new Set<string>();
  for (const id of moodIds) {
    const mood = MOODS.find((m) => m.id === id);
    if (mood) mood.cuisines.forEach((c) => cuisines.add(c));
  }
  for (const c of customCravings) {
    if (c.trim()) cuisines.add(c.trim());
  }
  return Array.from(cuisines);
}

export function requiresOpenNow(moodIds: string[]): boolean {
  return moodIds.some((id) => MOODS.find((m) => m.id === id)?.requireOpenNow);
}

export function priceCapForMoods(moodIds: string[]): 1 | 2 | 3 | 4 | undefined {
  let cap: 1 | 2 | 3 | 4 | undefined;
  for (const id of moodIds) {
    const m = MOODS.find((x) => x.id === id);
    if (m?.priceMax && (cap === undefined || m.priceMax < cap)) {
      cap = m.priceMax;
    }
  }
  return cap;
}
