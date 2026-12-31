import { defineBadges, type BadgeDefinition } from './definition';

/** Every roll has letters, and either one of these or a bigger hand that always brings more. */
const EXPECTED = new Set(['all-different', 'pair']);

/**
 * The badge for a roll with nothing else. It reads the finished catalog, so it takes a function
 * that returns it, and no badge file has to import the catalog that imports them.
 */
export function createCrickets(others: () => readonly BadgeDefinition[]): BadgeDefinition[] {
  let counting: BadgeDefinition[] | undefined;
  return defineBadges('themes', [
    {
      name: 'Crickets',
      emoji: '🦗',
      rule: 'Nothing to see here. Your only other badges are your letters and All Different or Pair.',
      poem: 'crickets chirp silence empty yawn',
      test: (roll) => {
        counting ??= others().filter(
          ({ id, group }) => group !== 'letters' && !EXPECTED.has(id) && id !== 'crickets',
        );
        // Stops at the first, because this runs for every roll when the odds are built.
        return !counting.some((badge) => badge.test(roll));
      },
    },
  ]);
}
