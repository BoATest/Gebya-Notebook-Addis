/**
 * English-style count inflection used by journey/story copy.
 * Amharic nouns are chosen by the caller because many are invariant after a
 * numeral; keep intentional exceptions next to the translated string.
 */
export function plural(count, singular, pluralForm = `${singular}s`) {
  return Number(count) === 1 ? singular : pluralForm;
}
