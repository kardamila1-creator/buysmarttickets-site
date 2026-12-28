import type { CityData } from '../types';
import type { LocaleBundle, LocaleCode } from './types';

export function formatTemplate(
  template: string,
  vars: Record<string, string | number>
): string {
  let out = template;
  for (const [key, value] of Object.entries(vars)) {
    out = out.split(`{${key}}`).join(String(value));
  }
  return out;
}

function ensureSentenceEnd(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return '';
  return /[.!?…]$/.test(trimmed) ? trimmed : `${trimmed}.`;
}

const LOCALIZED_OPTION_TIERS: Partial<
  Record<
    LocaleCode,
    Record<string, { label: string; summary: string }>
  >
> = {
  el: {
    'benaki-standard-entry': {
      label: 'Εισιτήριο Γενικής Εισόδου (Μόνιμη Συλλογή)',
      summary:
        'Είσοδος σε 5.000 χρόνια ελληνικού πολιτισμού στην οδό Κουμπάρη 1, Κολωνάκι. Κλειστό κάθε Τρίτη.',
    },
    'benaki-entry-audio': {
      label: 'Εισιτήριο Εισόδου + Πολύγλωσσος Ηχητικός Οδηγός',
      summary:
        'Εξερευνήστε τη μόνιμη συλλογή με τον δικό σας ρυθμό με ηχητική ξενάγηση. Κλειστό κάθε Τρίτη.',
    },
  },
  es: {
    'benaki-standard-entry': {
      label: 'Entrada General (Colección Permanente)',
      summary:
        'Acceso a 5.000 años de cultura griega en Koumpari 1, Kolonaki. Cerrado los martes.',
    },
    'benaki-entry-audio': {
      label: 'Entrada + Audioguía Multilingüe',
      summary:
        'Explora la colección permanente a tu ritmo con comentarios de audio. Cerrado los martes.',
    },
  },
  de: {
    'benaki-standard-entry': {
      label: 'Standard-Eintrittsticket (Dauerausstellung)',
      summary:
        'Zugang zu 5.000 Jahren griechischer Kultur in der Koumpari 1, Kolonaki. Dienstags geschlossen.',
    },
    'benaki-entry-audio': {
      label: 'Eintrittsticket + Mehrsprachiger Audioguide',
      summary:
        'Entdecken Sie die Dauerausstellung in eigenem Tempo mit Audiokommentar. Dienstags geschlossen.',
    },
  },
  fr: {
    'benaki-standard-entry': {
      label: 'Billet d’Entrée Générale (Collection Permanente)',
      summary:
        'Accès à 5 000 ans de culture grecque au 1 rue Koumpari, Kolonaki. Fermé le mardi.',
    },
    'benaki-entry-audio': {
      label: 'Billet d’Entrée + Audioguide Multilingue',
      summary:
        'Parcourez la collection permanente à votre rythme avec un commentaire audio. Fermé le mardi.',
    },
  },
  it: {
    'benaki-standard-entry': {
      label: 'Biglietto d’Ingresso Generale (Collezione Permanente)',
      summary:
        'Accesso a 5.000 anni di cultura greca in via Koumpari 1, Kolonaki. Chiuso il martedì.',
    },
    'benaki-entry-audio': {
      label: 'Biglietto d’Ingresso + Audioguida Multilingue',
      summary:
        'Esplora la collezione permanente al tuo ritmo con commento audio. Chiuso il martedì.',
    },
  },
};

const CLOSED_NOTICE_LABELS: Partial<
  Record<LocaleCode, Record<string, string>>
> = {
  el: {
    'Closed on Mondays': 'Κλειστό κάθε Δευτέρα',
    'Closed on Tuesdays': 'Κλειστό κάθε Τρίτη',
    'Closed to visitors on Sundays': 'Κλειστό για επισκέψεις κάθε Κυριακή',
    'Open Friday–Sunday': 'Ανοιχτό Παρασκευή–Κυριακή',
    'Seasonal: Closed May–September': 'Εποχικό: Κλειστό Μάιο–Σεπτέμβριο',
  },
  fr: {
    'Closed on Mondays': 'Fermé le lundi',
    'Closed on Tuesdays': 'Fermé le mardi',
    'Closed to visitors on Sundays': 'Fermé aux visiteurs le dimanche',
    'Open Friday–Sunday': 'Ouvert vendredi–dimanche',
    'Seasonal: Closed May–September': 'Saisonnier : fermé mai–septembre',
  },
  de: {
    'Closed on Mondays': 'Montags geschlossen',
    'Closed on Tuesdays': 'Dienstags geschlossen',
    'Closed to visitors on Sundays': 'Sonntags für Besucher geschlossen',
    'Open Friday–Sunday': 'Geöffnet Freitag–Sonntag',
    'Seasonal: Closed May–September': 'Saisonal: geschlossen Mai–September',
  },
  es: {
    'Closed on Mondays': 'Cerrado los lunes',
    'Closed on Tuesdays': 'Cerrado los martes',
    'Closed to visitors on Sundays': 'Cerrado a visitantes los domingos',
    'Open Friday–Sunday': 'Abierto viernes–domingo',
    'Seasonal: Closed May–September': 'De temporada: cerrado mayo–septiembre',
  },
  it: {
    'Closed on Mondays': 'Chiuso il lunedì',
    'Closed on Tuesdays': 'Chiuso il martedì',
    'Closed to visitors on Sundays': 'Chiuso ai visitatori la domenica',
    'Open Friday–Sunday': 'Aperta venerdì–domenica',
    'Seasonal: Closed May–September': 'Stagionale: chiuso maggio–settembre',
  },
};

const LOCALIZED_IMAGE_ALTS: Partial<
  Record<LocaleCode, Record<string, string>>
> = {
  el: {
    'barcelona-sant-pau-modernista':
      'Τα κόκκινα κεραμικά περίπτερα Art Nouveau, οι τρούλοι μωσαϊκού και οι κήποι με φοίνικες του Recinte Modernista de Sant Pau στη Βαρκελώνη',
    'dubai-img-worlds-of-adventure':
      'Τεράστιο κλειστό θεματικό πάρκο με τρενάκια και φωτισμένες θεματικές ζώνες στο IMG Worlds of Adventure στο Ντουμπάι',
    'dubai-ski-dubai-snow-park':
      'Κλειστές πίστες σκι με αληθινό χιόνι και τελεφερίκ στο Ski Dubai Snow Park στο Ντουμπάι',
    'dubai-sky-views-observatory':
      'Γυάλινο παρατηρητήριο και διάφανη τσουλήθρα με θέα το Burj Khalifa στο ηλιοβασίλεμα στο Ντουμπάι',
    'dubai-dubai-marina-dhow-cruise':
      'Παραδοσιακό φωτισμένο ξύλινο dhow σε βραδινή κρουαζιέρα στη Dubai Marina στο Ντουμπάι',
  },
  fr: {
    'barcelona-sant-pau-modernista':
      'Pavillons Art Nouveau en brique rouge, coupoles en céramique et jardins bordés de palmiers du Recinte Modernista de Sant Pau à Barcelone',
    'dubai-img-worlds-of-adventure':
      'Vaste parc d’attractions couvert avec montagnes russes et zones thématiques illuminées à IMG Worlds of Adventure à Dubaï',
    'dubai-ski-dubai-snow-park':
      'Pistes de ski alpines couvertes, télésiège et chalets enneigés à Ski Dubai Snow Park à Dubaï',
    'dubai-sky-views-observatory':
      'Observatoire panoramique vitré et toboggan transparent face au Burj Khalifa au coucher du soleil à Dubaï',
    'dubai-dubai-marina-dhow-cruise':
      'Boutre traditionnel illuminé naviguant le long des gratte-ciels de Dubai Marina au crépuscule à Dubaï',
  },
  de: {
    'barcelona-sant-pau-modernista':
      'Rote Backstein-Jugendstilpavillons, bunte Keramikkuppeln und Palmengärten des Recinte Modernista de Sant Pau in Barcelona',
    'dubai-img-worlds-of-adventure':
      'Riesiger klimatisierter Indoor-Themenpark mit Achterbahnen und Erlebniswelten bei IMG Worlds of Adventure in Dubai',
    'dubai-ski-dubai-snow-park':
      'Überdachte Skipisten mit echtem Schnee, Sessellift und Alpenchalets im Ski Dubai Snow Park in Dubai',
    'dubai-sky-views-observatory':
      'Gläserne Aussichtsplattform und transparente Außenrutsche mit Blick auf den Burj Khalifa bei Sonnenuntergang in Dubai',
    'dubai-dubai-marina-dhow-cruise':
      'Traditionelles beleuchtetes Holz-Dhau auf abendlicher Dinner-Fahrt durch die Dubai Marina in Dubai',
  },
  es: {
    'barcelona-sant-pau-modernista':
      'Pabellones modernistas de ladrillo rojo, cúpulas de cerámica y jardines con palmeras del Recinte Modernista de Sant Pau en Barcelona',
    'dubai-img-worlds-of-adventure':
      'Gran parque temático cubierto con montañas rusas y zonas iluminadas en IMG Worlds of Adventure en Dubái',
    'dubai-ski-dubai-snow-park':
      'Pistas de esquí cubiertas con nieve real, telesilla y cabañas alpinas en Ski Dubai Snow Park en Dubái',
    'dubai-sky-views-observatory':
      'Mirador panorámico acristalado y tobogán transparente frente al Burj Khalifa al atardecer en Dubái',
    'dubai-dubai-marina-dhow-cruise':
      'Barco tradicional de madera iluminado navegando por los rascacielos de Dubai Marina al anochecer en Dubái',
  },
  it: {
    'barcelona-sant-pau-modernista':
      'Padiglioni Art Nouveau in mattoni rossi, cupole in ceramica e giardini di palme del Recinte Modernista de Sant Pau a Barcellona',
    'dubai-img-worlds-of-adventure':
      'Grande parco tematico al coperto con montagne russe e aree illuminate a IMG Worlds of Adventure a Dubai',
    'dubai-ski-dubai-snow-park':
      'Piste da sci indoor con neve vera, seggiovia e chalet alpini allo Ski Dubai Snow Park a Dubai',
    'dubai-sky-views-observatory':
      'Osservatorio panoramico in vetro e scivolo trasparente di fronte al Burj Khalifa al tramonto a Dubai',
    'dubai-dubai-marina-dhow-cruise':
      'Tradizionale dhow in legno illuminato in navigazione serale lungo i grattacieli di Dubai Marina a Dubai',
  },
};

export function localizeCityData(
  city: CityData,
  lang: LocaleCode,
  bundle: LocaleBundle | null
): CityData {
  if (lang === 'en' || !bundle || bundle.code !== lang) {
    return city;
  }

  const cityTrans = bundle.cities[city.id];
  const localizedCityName = cityTrans?.name || city.name;
  const tierTranslations = LOCALIZED_OPTION_TIERS[lang];
  const closedNoticeTranslations = CLOSED_NOTICE_LABELS[lang];

  const localizedAttractions = city.attractions.map((attraction) => {
    const attrTrans = bundle.attractions[attraction.id];
    const translatedDuration =
      bundle.ui.cityDetail.durations[attraction.duration] ||
      attraction.duration;
    const translatedBadge =
      bundle.ui.cityDetail.durationBadgeMap[attraction.duration] ||
      translatedDuration;
    const translatedEntryType =
      bundle.ui.cityDetail.entryTypes[attraction.entryType] ||
      attraction.entryType;

    const title = attrTrans?.title || attraction.title;
    const subtitle = attrTrans?.subtitle || attraction.subtitle;
    const description = attrTrans?.description
      ? ensureSentenceEnd(attrTrans.description)
      : attraction.description;
    const localizedOptions = attraction.options?.map((opt) => {
      const translated = tierTranslations?.[opt.id];
      return translated
        ? { ...opt, label: translated.label, summary: translated.summary }
        : opt;
    });
    const localizedClosedNotice = attraction.closedNotice
      ? closedNoticeTranslations?.[attraction.closedNotice] || attraction.closedNotice
      : undefined;

    return {
      ...attraction,
      title,
      subtitle,
      description,
      duration: translatedDuration,
      rawDuration: attraction.duration,
      durationBadge: translatedBadge,
      suggestedDuration: `${bundle.ui.cityDetail.suggestedDurationPrefix} ${translatedDuration}`,
      entryType: translatedEntryType,
      ...(localizedClosedNotice ? { closedNotice: localizedClosedNotice } : {}),
      ...(attraction.image
        ? LOCALIZED_IMAGE_ALTS[lang]?.[attraction.id]
          ? { imageAlt: LOCALIZED_IMAGE_ALTS[lang]![attraction.id] }
          : !attraction.imageAlt
            ? { imageAlt: `${title} – ${localizedCityName}` }
            : {}
        : {}),
      ...(localizedOptions ? { options: localizedOptions } : {}),
    };
  });

  return {
    ...city,
    name: localizedCityName,
    country: cityTrans?.country || city.country,
    landmark: cityTrans?.landmark || city.landmark,
    tagline: cityTrans?.tagline || city.tagline,
    cityPageIntro: cityTrans?.cityPageIntro || city.cityPageIntro,
    attractions: localizedAttractions,
  };
}
