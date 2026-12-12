import type { LocaleBundle, TranslatedAttractionSeed } from '../../types';
import { ES_CITIES, ES_UI } from './ui';
import { ES_ATTRACTIONS_1 } from './attractions1';
import { ES_ATTRACTIONS_2 } from './attractions2';
import { ES_ATTRACTIONS_3 } from './attractions3';

const attractions: Record<string, TranslatedAttractionSeed> = {};

for (const tupleMap of [ES_ATTRACTIONS_1, ES_ATTRACTIONS_2, ES_ATTRACTIONS_3]) {
  for (const [id, [title, subtitle, description]] of Object.entries(tupleMap)) {
    attractions[id] = { title, subtitle, description };
  }
}

const ES_BUNDLE: LocaleBundle = {
  code: 'es',
  ui: ES_UI,
  cities: ES_CITIES,
  attractions,
};

export default ES_BUNDLE;
