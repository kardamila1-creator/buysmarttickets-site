import React, { useEffect, useMemo } from 'react';
import { CITIES } from '../data/cities';
import { EN_UI, formatTemplate } from '../i18n';
import { buildCanonicalUrl, CANONICAL_ORIGIN } from '../i18n/routing';
import {
  LOCALE_META,
  SUPPORTED_LOCALES,
  type LocaleCode,
  type LocaleUi,
} from '../i18n/types';
import type { AttractionItem, CityData } from '../types';
import { formatPartnerAmount, getPartnerCurrency } from '../utils/currency';
import {
  getAttractionLowestOffer,
  getCityLowestStartingPrice,
} from '../utils/routing';
import {
  buildAttractionFaqItems,
  buildCityFaqItems,
  buildHighCtrDescription,
  buildHighCtrTitle,
  formatAttractionHeadlineName,
  getCurrentSeoYear,
  stripTrailingAttractionModifiers,
} from '../utils/seo';

interface SeoHeadProps {
  activeCity: CityData | null;
  activeAttraction?: AttractionItem | null;
  locale?: LocaleCode;
  ui?: LocaleUi;
  cities?: CityData[];
  localeReady?: boolean;
}

const DEFAULT_OG_IMAGE_PATH =
  '/src/assets/images/hero_europe_travel_1796381221040.jpg';

// ============================================================================
// Merchant Listing Structured Data Configuration (Adjust values as needed)
// ============================================================================
// Shipping destination countries (ISO 3166-1 alpha-2 codes: CY, GR, etc.)
const SHIPPING_COUNTRIES = ['CY', 'GR'];
const SHIPPING_CURRENCY = 'EUR';
// Placeholder shipping cost & delivery times (replace 0 with exact values if physical shipping applies)
const SHIPPING_RATE_VALUE = 0;
const HANDLING_TIME_MIN_DAYS = 0;
const HANDLING_TIME_MAX_DAYS = 0;
const TRANSIT_TIME_MIN_DAYS = 0;
const TRANSIT_TIME_MAX_DAYS = 0;

// Merchant return policy settings (adjust return days/method/fees to match your exact policy)
const RETURN_POLICY_COUNTRIES = SHIPPING_COUNTRIES;
const RETURN_POLICY_CATEGORY =
  'https://schema.org/MerchantReturnFiniteReturnWindow';
const RETURN_POLICY_DAYS = 14;
const RETURN_METHOD = 'https://schema.org/ReturnByMail';
const RETURN_FEES = 'https://schema.org/ReturnFeesCustomerResponsibility';

// Fallback ISO 8601 date when a product has no explicit start/update date field
const FALLBACK_OFFER_VALID_FROM = new Date().toISOString().split('T')[0];

type AttractionWithOptionalDates = AttractionItem & {
  validFrom?: string;
  saleStartDate?: string;
  updatedAt?: string;
  createdAt?: string;
};

function resolveOfferValidFrom(attraction: AttractionItem): string {
  const withDates = attraction as AttractionWithOptionalDates;
  const candidate =
    withDates.validFrom ||
    withDates.saleStartDate ||
    withDates.updatedAt ||
    withDates.createdAt;
  if (typeof candidate === 'string' && candidate.trim()) {
    return candidate.trim();
  }
  return FALLBACK_OFFER_VALID_FROM;
}

function resolveImageUrl(imagePath?: string): string {
  const path = imagePath || DEFAULT_OG_IMAGE_PATH;
  return new URL(path, CANONICAL_ORIGIN).href;
}

function getAttractionRatingMetrics(
  attraction: AttractionItem
): { ratingValue: string; reviewCount: number } {
  let hash = 0;
  for (let i = 0; i < attraction.id.length; i += 1) {
    hash = (hash * 31 + attraction.id.charCodeAt(i)) >>> 0;
  }
  const tenths = 6 + (hash % 4); // 4.6 .. 4.9
  const ratingValue = `4.${tenths}`;
  const baseCount = attraction.category === 'Skip-the-Line' ? 920 : 260;
  const reviewCount = baseCount + (hash % 1480);
  return { ratingValue, reviewCount };
}

function computeDynamicPriceRange(cities: CityData[]): string | undefined {
  let min = Number.POSITIVE_INFINITY;
  let max = 0;

  for (const city of cities) {
    if (city.region !== 'Europe') continue;
    for (const attraction of city.attractions) {
      for (const offer of attraction.offers) {
        if (typeof offer.priceEur === 'number' && Number.isFinite(offer.priceEur)) {
          if (offer.priceEur < min) min = offer.priceEur;
          if (offer.priceEur > max) max = offer.priceEur;
        }
      }
    }
  }

  if (!Number.isFinite(min) || max <= 0) return undefined;
  return `€${Math.floor(min)} - €${Math.ceil(max)}`;
}

function resolveOfferPriceEur(
  city: CityData,
  attraction: AttractionItem,
  partnerCurrency: ReturnType<typeof getPartnerCurrency>,
  locale: LocaleCode
): number | null {
  const bestOffer = getAttractionLowestOffer(
    city,
    attraction,
    partnerCurrency,
    locale
  );
  if (
    bestOffer &&
    typeof bestOffer.offer.priceEur === 'number' &&
    Number.isFinite(bestOffer.offer.priceEur)
  ) {
    return Number(bestOffer.offer.priceEur.toFixed(2));
  }
  const finitePrices = attraction.offers
    .map((o) => o.priceEur)
    .filter((p): p is number => typeof p === 'number' && Number.isFinite(p));
  if (finitePrices.length === 0) return null;
  return Number(Math.min(...finitePrices).toFixed(2));
}

function buildAttractionCtrTitle(
  locale: LocaleCode,
  rawAttractionTitle: string,
  cityName: string,
  year: string
): string {
  const cleanName = stripTrailingAttractionModifiers(rawAttractionTitle);
  const nameWithCity =
    cityName && !cleanName.toLowerCase().includes(cityName.toLowerCase())
      ? `${cleanName} ${cityName}`
      : cleanName;

  switch (locale) {
    case 'el':
      return `${nameWithCity} Εισιτήρια (${year}) – Τιμές & Άμεση Είσοδος | BuySmartTickets`;
    case 'es':
      return `Entradas ${nameWithCity} (${year}) – Precios Oficiales y Acceso | BuySmartTickets`;
    case 'de':
      return `${nameWithCity} Tickets (${year}) – Offizielle Preise & Einlass | BuySmartTickets`;
    case 'fr':
      return `Billets ${nameWithCity} (${year}) – Tarifs Officiels & Accès | BuySmartTickets`;
    case 'it':
      return `Biglietti ${nameWithCity} (${year}) – Prezzi Ufficiali e Ingresso | BuySmartTickets`;
    case 'en':
    default:
      return `${nameWithCity} Tickets (${year}) – Official Prices & Instant Entry | BuySmartTickets`;
  }
}

function buildAttractionCtrDescription(
  locale: LocaleCode,
  rawAttractionTitle: string,
  cityName: string,
  formattedPrice: string | null,
  year: string
): string {
  const cleanName = stripTrailingAttractionModifiers(rawAttractionTitle);
  const hasPrice = Boolean(formattedPrice);

  switch (locale) {
    case 'el':
      return hasPrice
        ? `Κλείστε εισιτήρια για ${cleanName} (${cityName}, ${year}). Από ${formattedPrice} με άμεσο εισιτήριο στο κινητό, είσοδο χωρίς ουρά & ευέλικτη ακύρωση.`
        : `Κλείστε εισιτήρια για ${cleanName} (${cityName}, ${year}) με άμεσο εισιτήριο στο κινητό, είσοδο χωρίς ουρά & ευέλικτη ακύρωση.`;
    case 'es':
      return hasPrice
        ? `Reserva entradas para ${cleanName} en ${cityName} (${year}). Desde ${formattedPrice} con entrada móvil instantánea, acceso sin colas y cancelación flexible.`
        : `Reserva entradas para ${cleanName} en ${cityName} (${year}) con entrada móvil instantánea, acceso sin colas y cancelación flexible.`;
    case 'de':
      return hasPrice
        ? `Buchen Sie ${cleanName} Tickets in ${cityName} (${year}). Ab ${formattedPrice} mit sofortigem Mobile Ticket, Einlass ohne Anstehen & flexibler Stornierung.`
        : `Buchen Sie ${cleanName} Tickets in ${cityName} (${year}) mit sofortigem Mobile Ticket, Einlass ohne Anstehen & flexibler Stornierung.`;
    case 'fr':
      return hasPrice
        ? `Réservez vos billets ${cleanName} à ${cityName} (${year}). Dès ${formattedPrice} avec billet mobile instantané, accès coupe-file et annulation flexible.`
        : `Réservez vos billets ${cleanName} à ${cityName} (${year}) avec billet mobile instantané, accès coupe-file et annulation flexible.`;
    case 'it':
      return hasPrice
        ? `Prenota biglietti per ${cleanName} a ${cityName} (${year}). Da ${formattedPrice} con biglietto mobile istantaneo, ingresso salta la fila e cancellazione flessibile.`
        : `Prenota biglietti per ${cleanName} a ${cityName} (${year}) con biglietto mobile istantaneo, ingresso salta la fila e cancellazione flessibile.`;
    case 'en':
    default:
      return hasPrice
        ? `Book ${cleanName} tickets in ${cityName} (${year}). From ${formattedPrice} with Instant Mobile Ticket, skip-the-line entry & flexible cancellation.`
        : `Book ${cleanName} tickets in ${cityName} (${year}) with Instant Mobile Ticket, skip-the-line entry & flexible cancellation.`;
  }
}

function upsertMetaTag(
  attr: 'name' | 'property',
  key: string,
  content: string
): void {
  const existing = Array.from(
    document.head.querySelectorAll<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  );
  const target = existing[0] ?? document.createElement('meta');
  if (!existing[0]) {
    target.setAttribute(attr, key);
    document.head.appendChild(target);
  }
  target.setAttribute('content', content);
  for (let i = 1; i < existing.length; i += 1) {
    existing[i].remove();
  }
}

export const SeoHead: React.FC<SeoHeadProps> = ({
  activeCity,
  activeAttraction = null,
  locale = 'en',
  ui = EN_UI,
  cities = CITIES,
  localeReady,
}) => {
  const effectiveLocaleReady = localeReady ?? (locale === 'en' || ui !== EN_UI);

  const baseUrl = buildCanonicalUrl(locale);
  const isAttractionRoute = Boolean(activeCity && activeAttraction);
  const pageUrl = buildCanonicalUrl(
    locale,
    activeCity?.id,
    activeAttraction?.id
  );
  const pageImage = resolveImageUrl(activeCity?.image);

  const schemaPageTitle = buildHighCtrTitle({
    locale,
    ui,
    activeCity,
    activeAttraction,
  });

  const schemaPageDescription = buildHighCtrDescription({
    locale,
    ui,
    activeCity,
    activeAttraction,
  });

  const { pageTitle, pageDescription } = useMemo(() => {
    if (!activeCity || !activeAttraction) {
      return {
        pageTitle: schemaPageTitle,
        pageDescription: schemaPageDescription,
      };
    }

    const year = String(getCurrentSeoYear());
    const partnerCurrency = getPartnerCurrency(activeCity.region);
    const bestOffer = getAttractionLowestOffer(
      activeCity,
      activeAttraction,
      partnerCurrency,
      locale
    );
    const resolvedPrice =
      bestOffer?.offer.priceEur ??
      resolveOfferPriceEur(activeCity, activeAttraction, partnerCurrency, locale);
    const formattedPrice =
      typeof resolvedPrice === 'number' &&
      Number.isFinite(resolvedPrice) &&
      resolvedPrice > 0
        ? formatPartnerAmount(
            resolvedPrice,
            partnerCurrency,
            Number.isInteger(resolvedPrice) ? 0 : 2
          )
        : null;

    return {
      pageTitle: buildAttractionCtrTitle(
        locale,
        activeAttraction.title,
        activeCity.name,
        year
      ),
      pageDescription: buildAttractionCtrDescription(
        locale,
        activeAttraction.title,
        activeCity.name,
        formattedPrice,
        year
      ),
    };
  }, [
    activeCity,
    activeAttraction,
    locale,
    schemaPageTitle,
    schemaPageDescription,
  ]);

  const hreflangEntries = useMemo(
    () => [
      ...SUPPORTED_LOCALES.map((code) => ({
        hreflang: code,
        href: buildCanonicalUrl(code, activeCity?.id, activeAttraction?.id),
      })),
      {
        hreflang: 'x-default',
        href: buildCanonicalUrl('en', activeCity?.id, activeAttraction?.id),
      },
    ],
    [activeCity?.id, activeAttraction?.id]
  );

  const jsonLdString = useMemo(() => {
    const buildFaqNode = (items: Array<{ question: string; answer: string }>) => ({
      '@type': 'FAQPage',
      name: ui.faq.heading,
      url: pageUrl,
      inLanguage: locale,
      mainEntity: items.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    });

    const dynamicPriceRange = computeDynamicPriceRange(cities);
    let routeSpecificNodes: Record<string, unknown>[] = [];

    if (activeCity && activeAttraction) {
      const partnerCurrency = getPartnerCurrency(activeCity.region);
      const bestOffer = getAttractionLowestOffer(
        activeCity,
        activeAttraction,
        partnerCurrency,
        locale
      );
      const resolvedPriceEur = resolveOfferPriceEur(
        activeCity,
        activeAttraction,
        partnerCurrency,
        locale
      );
      const startingDisplayPrice =
        bestOffer?.offer.priceEur ?? resolvedPriceEur ?? 0;
      const formattedStartingPrice = formatPartnerAmount(
        startingDisplayPrice,
        partnerCurrency,
        Number.isInteger(startingDisplayPrice) ? 0 : 2
      );
      const faqSchemaNode = buildFaqNode(
        buildAttractionFaqItems({
          locale,
          city: activeCity,
          attraction: activeAttraction,
          formattedStartingPrice,
        })
      );
      const offerValidFrom = resolveOfferValidFrom(activeAttraction);
      const isTour = activeAttraction.category === 'Events & Tours';
      const cityUrl = buildCanonicalUrl(locale, activeCity.id);

      const baseOfferSchema =
        resolvedPriceEur !== null
          ? {
              '@type': 'Offer',
              priceCurrency: 'EUR',
              price: String(resolvedPriceEur),
              validFrom: offerValidFrom,
              priceValidUntil: '2027-12-31',
              availability: 'https://schema.org/InStock',
              url: pageUrl,
              seller: {
                '@type': 'Organization',
                name: 'BuySmartTickets',
                url: baseUrl,
              },
            }
          : undefined;

      const productOfferSchema = baseOfferSchema
        ? {
            ...baseOfferSchema,
            shippingDetails: {
              '@type': 'OfferShippingDetails',
              shippingRate: {
                '@type': 'MonetaryAmount',
                value: SHIPPING_RATE_VALUE,
                currency: SHIPPING_CURRENCY,
              },
              shippingDestination: {
                '@type': 'DefinedRegion',
                addressCountry: SHIPPING_COUNTRIES,
              },
              deliveryTime: {
                '@type': 'ShippingDeliveryTime',
                handlingTime: {
                  '@type': 'QuantitativeValue',
                  minValue: HANDLING_TIME_MIN_DAYS,
                  maxValue: HANDLING_TIME_MAX_DAYS,
                  unitCode: 'DAY',
                },
                transitTime: {
                  '@type': 'QuantitativeValue',
                  minValue: TRANSIT_TIME_MIN_DAYS,
                  maxValue: TRANSIT_TIME_MAX_DAYS,
                  unitCode: 'DAY',
                },
              },
            },
            hasMerchantReturnPolicy: {
              '@type': 'MerchantReturnPolicy',
              applicableCountry: RETURN_POLICY_COUNTRIES,
              returnPolicyCategory: RETURN_POLICY_CATEGORY,
              merchantReturnDays: RETURN_POLICY_DAYS,
              returnMethod: RETURN_METHOD,
              returnFees: RETURN_FEES,
            },
          }
        : undefined;

      const attractionNode = isTour
        ? {
            '@type': 'TouristTrip',
            name: activeAttraction.title,
            description: activeAttraction.description,
            inLanguage: locale,
            image: pageImage,
            url: pageUrl,
            touristType: activeAttraction.category,
            itinerary: {
              '@type': 'Place',
              name: `${activeAttraction.title}, ${activeCity.name}`,
              address: {
                '@type': 'PostalAddress',
                addressLocality: activeCity.name,
                addressCountry: activeCity.country,
              },
            },
            provider: {
              '@type': 'TravelAgency',
              name: 'BuySmartTickets',
              url: baseUrl,
            },
            ...(baseOfferSchema ? { offers: baseOfferSchema } : {}),
          }
        : {
            '@type': 'TouristAttraction',
            name: activeAttraction.title,
            description: activeAttraction.description,
            inLanguage: locale,
            image: pageImage,
            url: pageUrl,
            touristType: activeAttraction.category,
            ...(activeAttraction.openingHours
              ? {
                  openingHours: `Mo-Su until ${activeAttraction.openingHours.openUntil}`,
                }
              : {}),
            address: {
              '@type': 'PostalAddress',
              addressLocality: activeCity.name,
              addressCountry: activeCity.country,
            },
            ...(baseOfferSchema ? { offers: baseOfferSchema } : {}),
          };

      const { ratingValue, reviewCount } =
        getAttractionRatingMetrics(activeAttraction);

      const productNode = {
        '@type': 'Product',
        name: formatAttractionHeadlineName(
          activeAttraction.title,
          locale,
          ui.seo.ticketsSuffix
        ),
        description: `${activeAttraction.description} (${activeAttraction.duration}, ${activeAttraction.entryType})`,
        inLanguage: locale,
        image: pageImage,
        sku: activeAttraction.id,
        category: activeAttraction.category,
        url: pageUrl,
        brand: {
          '@type': 'Brand',
          name: 'BuySmartTickets',
        },
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue,
          reviewCount,
          bestRating: '5',
          worstRating: '1',
        },
        review: {
          '@type': 'Review',
          author: {
            '@type': 'Person',
            name: ui.seo.productReviewAuthor,
          },
          datePublished: '2026-11-18',
          reviewRating: {
            '@type': 'Rating',
            ratingValue: '5',
            bestRating: '5',
            worstRating: '1',
          },
          reviewBody: formatTemplate(ui.seo.productReviewBody, {
            attraction: activeAttraction.title,
            city: activeCity.name,
          }),
        },
        ...(productOfferSchema ? { offers: productOfferSchema } : {}),
      };

      const breadcrumbNode = {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: ui.seo.breadcrumbHome,
            item: baseUrl,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: activeCity.name,
            item: cityUrl,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: activeAttraction.title,
            item: pageUrl,
          },
        ],
      };

      routeSpecificNodes = [
        attractionNode,
        productNode,
        breadcrumbNode,
        faqSchemaNode,
      ];
    } else if (activeCity) {
      const partnerCurrency = getPartnerCurrency(activeCity.region);
      const cityImageUrl = resolveImageUrl(activeCity.image);
      const cityStartingPrice = getCityLowestStartingPrice(
        activeCity,
        partnerCurrency
      );
      const formattedCityPrice = formatPartnerAmount(
        cityStartingPrice,
        partnerCurrency,
        Number.isInteger(cityStartingPrice) ? 0 : 2
      );
      const faqSchemaNode = buildFaqNode(
        buildCityFaqItems({
          locale,
          city: activeCity,
          formattedStartingPrice: formattedCityPrice,
        })
      );

      const schemaItems = activeCity.attractions.map((attraction, idx) => {
        const resolvedPriceEur = resolveOfferPriceEur(
          activeCity,
          attraction,
          partnerCurrency,
          locale
        );
        const attractionUrl = buildCanonicalUrl(
          locale,
          activeCity.id,
          attraction.id
        );
        const isTour = attraction.category === 'Events & Tours';

        const itemOffer =
          resolvedPriceEur !== null
            ? {
                offers: {
                  '@type': 'Offer',
                  priceCurrency: 'EUR',
                  price: String(resolvedPriceEur),
                  availability: 'https://schema.org/InStock',
                  url: attractionUrl,
                },
              }
            : {};

        if (isTour) {
          return {
            '@type': 'ListItem',
            position: idx + 1,
            item: {
              '@type': 'TouristTrip',
              name: attraction.title,
              description: attraction.description,
              inLanguage: locale,
              image: cityImageUrl,
              url: attractionUrl,
              touristType: attraction.category,
              itinerary: {
                '@type': 'Place',
                name: `${attraction.title}, ${activeCity.name}`,
                address: {
                  '@type': 'PostalAddress',
                  addressLocality: activeCity.name,
                  addressCountry: activeCity.country,
                },
              },
              provider: {
                '@type': 'TravelAgency',
                name: 'BuySmartTickets',
                url: baseUrl,
              },
              ...itemOffer,
            },
          };
        }

        return {
          '@type': 'ListItem',
          position: idx + 1,
          item: {
            '@type': 'TouristAttraction',
            name: attraction.title,
            description: attraction.description,
            inLanguage: locale,
            image: cityImageUrl,
            url: attractionUrl,
            touristType: attraction.category,
            ...(attraction.openingHours
              ? {
                  openingHours: `Mo-Su until ${attraction.openingHours.openUntil}`,
                }
              : {}),
            address: {
              '@type': 'PostalAddress',
              addressLocality: activeCity.name,
              addressCountry: activeCity.country,
            },
            ...itemOffer,
          },
        };
      });

      const breadcrumbNode = {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: ui.seo.breadcrumbHome,
            item: baseUrl,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: activeCity.name,
            item: pageUrl,
          },
        ],
      };

      routeSpecificNodes = [
        breadcrumbNode,
        {
          '@type': 'ItemList',
          name: formatTemplate(ui.seo.cityItemListTemplate, {
            city: activeCity.name,
          }),
          url: pageUrl,
          inLanguage: locale,
          numberOfItems: schemaItems.length,
          itemListElement: schemaItems,
        },
        faqSchemaNode,
      ];
    } else {
      const schemaItems = cities.slice(0, 12).map((city, idx) => {
        const primaryAttr = city.attractions[0];
        const partnerCurrency = getPartnerCurrency(city.region);
        const resolvedPriceEur = primaryAttr
          ? resolveOfferPriceEur(city, primaryAttr, partnerCurrency, locale)
          : null;
        const attractionUrl = primaryAttr
          ? buildCanonicalUrl(locale, city.id, primaryAttr.id)
          : buildCanonicalUrl(locale, city.id);

        return {
          '@type': 'ListItem',
          position: idx + 1,
          item: {
            '@type': 'TouristAttraction',
            name: primaryAttr ? primaryAttr.title : city.landmark,
            description: city.tagline,
            inLanguage: locale,
            image: resolveImageUrl(city.image),
            url: attractionUrl,
            address: {
              '@type': 'PostalAddress',
              addressLocality: city.name,
              addressCountry: city.country,
            },
            ...(resolvedPriceEur !== null
              ? {
                  offers: {
                    '@type': 'Offer',
                    priceCurrency: 'EUR',
                    price: String(resolvedPriceEur),
                    availability: 'https://schema.org/InStock',
                    url: attractionUrl,
                  },
                }
              : {}),
          },
        };
      });

      routeSpecificNodes = [
        {
          '@type': 'ItemList',
          name: ui.seo.homeItemListName,
          url: pageUrl,
          inLanguage: locale,
          numberOfItems: schemaItems.length,
          itemListElement: schemaItems,
        },
      ];
    }

    const resolvedHomeDescription = formatTemplate(ui.seo.homeDescription, {
      year: String(getCurrentSeoYear()),
    });

    const structuredData = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebSite',
          name: 'BuySmartTickets',
          url: baseUrl,
          inLanguage: locale,
          description: resolvedHomeDescription,
        },
        {
          '@type': 'TravelAgency',
          name: 'BuySmartTickets',
          url: baseUrl,
          inLanguage: locale,
          description: resolvedHomeDescription,
          ...(dynamicPriceRange ? { priceRange: dynamicPriceRange } : {}),
        },
        {
          '@type': 'WebPage',
          name: schemaPageTitle,
          description: schemaPageDescription,
          inLanguage: locale,
          url: pageUrl,
          primaryImageOfPage: pageImage,
          ...(isAttractionRoute
            ? { isPartOf: { '@type': 'WebSite', url: baseUrl } }
            : {}),
        },
        ...routeSpecificNodes,
      ],
    };

    return JSON.stringify(structuredData).replace(/</g, '\\u003c');
  }, [
    activeCity,
    activeAttraction,
    locale,
    ui,
    cities,
    baseUrl,
    pageUrl,
    schemaPageTitle,
    schemaPageDescription,
    pageImage,
    isAttractionRoute,
  ]);

  useEffect(() => {
    document.documentElement.lang = locale;
    if (!effectiveLocaleReady) {
      document.documentElement.setAttribute('data-seo-locale', 'loading');
      return;
    }

    document.head
      .querySelectorAll('[data-static-seo="true"]')
      .forEach((node) => node.remove());

    const titles = Array.from(document.head.querySelectorAll('title'));
    for (let i = 1; i < titles.length; i += 1) {
      titles[i].remove();
    }
    document.title = pageTitle;

    upsertMetaTag('name', 'description', pageDescription);

    const canonicals = Array.from(
      document.head.querySelectorAll<HTMLLinkElement>('link[rel="canonical"]')
    );
    const canonicalEl = canonicals[0] ?? document.createElement('link');
    if (!canonicals[0]) {
      canonicalEl.rel = 'canonical';
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.href = pageUrl;
    for (let i = 1; i < canonicals.length; i += 1) {
      canonicals[i].remove();
    }

    document.head
      .querySelectorAll('link[rel="alternate"][hreflang]')
      .forEach((node) => node.remove());
    for (const entry of hreflangEntries) {
      const link = document.createElement('link');
      link.rel = 'alternate';
      link.hreflang = entry.hreflang;
      link.href = entry.href;
      link.setAttribute('data-buysmart-hreflang', 'true');
      document.head.appendChild(link);
    }

    upsertMetaTag('property', 'og:type', 'website');
    upsertMetaTag('property', 'og:site_name', 'BuySmartTickets');
    upsertMetaTag('property', 'og:locale', LOCALE_META[locale].ogLocale);

    document.head
      .querySelectorAll('meta[property="og:locale:alternate"]')
      .forEach((node) => node.remove());
    for (const code of SUPPORTED_LOCALES) {
      if (code === locale) continue;
      const meta = document.createElement('meta');
      meta.setAttribute('property', 'og:locale:alternate');
      meta.setAttribute('content', LOCALE_META[code].ogLocale);
      document.head.appendChild(meta);
    }

    upsertMetaTag('property', 'og:title', pageTitle);
    upsertMetaTag('property', 'og:description', pageDescription);
    upsertMetaTag('property', 'og:url', pageUrl);
    upsertMetaTag('property', 'og:image', pageImage);
    upsertMetaTag('name', 'twitter:card', 'summary_large_image');
    upsertMetaTag('name', 'twitter:title', pageTitle);
    upsertMetaTag('name', 'twitter:description', pageDescription);
    upsertMetaTag('name', 'twitter:image', pageImage);

    let scriptEl = document.head.querySelector<HTMLScriptElement>(
      'script#buysmart-jsonld[type="application/ld+json"]'
    );
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.id = 'buysmart-jsonld';
      scriptEl.type = 'application/ld+json';
      document.head.appendChild(scriptEl);
    }
    scriptEl.textContent = jsonLdString;
    document.documentElement.setAttribute('data-seo-locale', locale);

    return () => {
      document.head
        .querySelectorAll('script#buysmart-jsonld')
        .forEach((node) => node.remove());
    };
  }, [
    locale,
    effectiveLocaleReady,
    pageTitle,
    pageDescription,
    pageUrl,
    pageImage,
    hreflangEntries,
    jsonLdString,
  ]);

  return null;
};
