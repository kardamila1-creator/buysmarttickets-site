import type { CityData } from '../types';
import { EUROPE_CITIES } from './citiesEurope';
import { GLOBAL_CITIES } from './citiesGlobal';
import { createCityAttractions } from './cityHelpers';
import { EXTRA_CITY_ATTRACTIONS } from './extraCityAttractions';

const ALL_RAW_CITIES: CityData[] = [...EUROPE_CITIES, ...GLOBAL_CITIES];

export const CITIES: CityData[] = ALL_RAW_CITIES.map((city) => {
  const extras = EXTRA_CITY_ATTRACTIONS[city.id];
  if (!extras || extras.length === 0) return city;
  return {
    ...city,
    attractions: [
      ...city.attractions,
      ...createCityAttractions(city.id, extras),
    ],
  };
});
