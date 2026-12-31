import type { RollContext } from '../context';
import type { Language } from '../languages';
import { encode } from '../letters';
import { defineBadges, tilesFrom } from './definition';
import { textAt } from './words';

/** For each length, where a word could start, left to right. */
const STARTS = { 4: [0, 1], 5: [0] } as const;

/** A word in another language, read left to right. The leftmost one is named. */
function wordIn(language: Language, length: keyof typeof STARTS) {
  const findStart = ({ letters, dictionary }: RollContext) =>
    STARTS[length].find((start) =>
      dictionary.languages.has(language, encode(letters, start, length), length),
    );
  return {
    test: (roll: RollContext) => findStart(roll) !== undefined,
    tiles: (roll: RollContext) => tilesFrom(findStart(roll)!, length),
    word: (roll: RollContext) => textAt(roll, findStart(roll)!, length),
  };
}

export const LANGUAGE_BADGES = defineBadges('languages', [
  {
    name: 'Por Favor',
    emoji: '🌮',
    rule: 'Four letters in a row spell a Spanish word.',
    poem: 'por favor siesta salsa tortilla',
    ...wordIn('es', 4),
  },
  {
    name: 'Fiesta',
    emoji: '🪅',
    rule: 'All five letters spell a Spanish word.',
    poem: 'fiesta confetti maracas dance',
    ...wordIn('es', 5),
  },
  {
    name: 'Ooh La La',
    emoji: '🥐',
    rule: 'Four letters in a row spell a French word.',
    poem: 'ooh la croissant beret chic',
    ...wordIn('fr', 4),
  },
  {
    name: 'Magnifique',
    emoji: '🧀',
    rule: 'All five letters spell a French word.',
    poem: 'magnifique fromage baguette encore',
    ...wordIn('fr', 5),
  },
  {
    name: 'Bom Dia',
    emoji: '🏖️',
    rule: 'Four letters in a row spell a Portuguese word.',
    poem: 'bom dia samba beach sunshine',
    ...wordIn('pt', 4),
  },
  {
    name: 'Maravilha',
    emoji: '🦜',
    rule: 'All five letters spell a Portuguese word.',
    poem: 'maravilha parrot ocean carnival',
    ...wordIn('pt', 5),
  },
  {
    name: 'Wunderbar',
    emoji: '🥨',
    rule: 'Four letters in a row spell a German word.',
    poem: 'wunderbar pretzel polka waltz forest',
    ...wordIn('de', 4),
  },
  {
    name: 'Sehr Gut',
    emoji: '🏰',
    rule: 'All five letters spell a German word.',
    poem: 'sehr gut castle yodel mountain',
    ...wordIn('de', 5),
  },
]);
