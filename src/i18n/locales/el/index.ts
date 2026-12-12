import type { LocaleBundle, TranslatedAttractionSeed } from '../../types';
import { EL_CITIES, EL_UI } from './ui';
import { EL_ATTRACTIONS_1 } from './attractions1';
import { EL_ATTRACTIONS_2 } from './attractions2';
import { EL_ATTRACTIONS_3 } from './attractions3';

const attractions: Record<string, TranslatedAttractionSeed> = {};

for (const tupleMap of [EL_ATTRACTIONS_1, EL_ATTRACTIONS_2, EL_ATTRACTIONS_3]) {
  for (const [id, [title, subtitle, description]] of Object.entries(tupleMap)) {
    attractions[id] = { title, subtitle, description };
  }
}

const EL_BUNDLE: LocaleBundle = {
  code: 'el',
  ui: EL_UI,
  cities: EL_CITIES,
  attractions,
};

export default EL_BUNDLE;
