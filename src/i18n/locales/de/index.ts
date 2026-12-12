import type { LocaleBundle, TranslatedAttractionSeed } from '../../types';
import { DE_CITIES, DE_UI } from './ui';
import { DE_ATTRACTIONS_1 } from './attractions1';
import { DE_ATTRACTIONS_2 } from './attractions2';
import { DE_ATTRACTIONS_3 } from './attractions3';

const attractions: Record<string, TranslatedAttractionSeed> = {};

for (const tupleMap of [DE_ATTRACTIONS_1, DE_ATTRACTIONS_2, DE_ATTRACTIONS_3]) {
  for (const [id, [title, subtitle, description]] of Object.entries(tupleMap)) {
    attractions[id] = { title, subtitle, description };
  }
}

const DE_BUNDLE: LocaleBundle = {
  code: 'de',
  ui: DE_UI,
  cities: DE_CITIES,
  attractions,
};

export default DE_BUNDLE;
