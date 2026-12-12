import type { LocaleBundle, TranslatedAttractionSeed } from '../../types';
import { FR_CITIES, FR_UI } from './ui';
import { FR_ATTRACTIONS_1 } from './attractions1';
import { FR_ATTRACTIONS_2 } from './attractions2';
import { FR_ATTRACTIONS_3 } from './attractions3';

const attractions: Record<string, TranslatedAttractionSeed> = {};

for (const tupleMap of [FR_ATTRACTIONS_1, FR_ATTRACTIONS_2, FR_ATTRACTIONS_3]) {
  for (const [id, [title, subtitle, description]] of Object.entries(tupleMap)) {
    attractions[id] = { title, subtitle, description };
  }
}

const FR_BUNDLE: LocaleBundle = {
  code: 'fr',
  ui: FR_UI,
  cities: FR_CITIES,
  attractions,
};

export default FR_BUNDLE;
