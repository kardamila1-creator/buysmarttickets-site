import type { LocaleBundle, TranslatedAttractionSeed } from '../../types';
import { IT_CITIES, IT_UI } from './ui';
import { IT_ATTRACTIONS_1 } from './attractions1';
import { IT_ATTRACTIONS_2 } from './attractions2';
import { IT_ATTRACTIONS_3 } from './attractions3';

const attractions: Record<string, TranslatedAttractionSeed> = {};

for (const tupleMap of [IT_ATTRACTIONS_1, IT_ATTRACTIONS_2, IT_ATTRACTIONS_3]) {
  for (const [id, [title, subtitle, description]] of Object.entries(tupleMap)) {
    attractions[id] = { title, subtitle, description };
  }
}

const IT_BUNDLE: LocaleBundle = {
  code: 'it',
  ui: IT_UI,
  cities: IT_CITIES,
  attractions,
};

export default IT_BUNDLE;
