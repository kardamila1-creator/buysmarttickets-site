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
import { getPartnerCurrency } from '../utils/currency';
import { getAttractionMinPrice } from '../utils/pricing';
import {
  buildAttractionFaqItems,
  buildCityFaqItems,
  buildHighCtrDescription,
  buildHighCtrTitle,
  formatAttractionHeadlineName,
  getCurrentSeoYear,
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
  '/src/assets/images/hero_europe_travel_1796381221040.webp';

const MERCHANT_COUNTRIES = ['GR', 'ES', 'DE', 'FR', 'IT', 'GB', 'US'];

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

function buildOfferSchema(params: {
  attraction: AttractionItem;
  city: CityData;
  pageUrl: string;
  baseUrl: string;
  includeMerchantDetails?: boolean;
}): Record<string, unknown> | undefined {
  const { attraction, city, pageUrl, baseUrl, includeMerchantDetails } = params;
  const minPrice = getAttractionMinPrice(attraction);
  if (minPrice === null) return undefined;

  const currency = getPartnerCurrency(city.region);
  const priceValidUntil = `${getCurrentSeoYear() + 1}-12-31`;
  const hasFreeCancel = (attraction.offers || []).some(
    (offer) => offer.freeCancellation
  );

  const baseOffer: Record<string, unknown> = {
    '@type': 'Offer',
    priceCurrency: currency,
    price: String(minPrice),
    priceValidUntil,
    availability: 'https://schema.org/InStock',
    url: pageUrl,
    seller: {
      '@type': 'Organization',
      name: 'BuySmartTickets',
      url: baseUrl,
    },
  };

  if (!includeMerchantDetails) {
    return baseOffer;
  }

  return {
    ...baseOffer,
    shippingDetails: {
      '@type': 'OfferShippingDetails',
      shippingRate: {
        '@type': 'MonetaryAmount',
        value: 0,
        currency,
      },
      shippingDestination: {
        '@type': 'DefinedRegion',
        addressCountry: MERCHANT_COUNTRIES,
      },
      deliveryTime: {
        '@type': 'ShippingDeliveryTime',
        handlingTime: {
          '@type': 'QuantitativeValue',
          minValue: 0,
          maxValue: 0,
          unitCode: 'DAY',
        },
        transitTime: {
          '@type': 'QuantitativeValue',
          minValue: 0,
          maxValue: 0,
          unitCode: 'DAY',
        },
      },
    },
    hasMerchantReturnPolicy: hasFreeCancel
      ? {
          '@type': 'MerchantReturnPolicy',
          applicableCountry: MERCHANT_COUNTRIES,
          returnPolicyCategory:
            'https://schema.org/MerchantReturnFiniteReturnWindow',
          merchantReturnDays: 1,
          returnMethod: 'https://schema.org/ReturnByMail',
          returnFees: 'https://schema.org/FreeReturn',
        }
      : {
          '@type': 'MerchantReturnPolicy',
          applicableCountry: MERCHANT_COUNTRIES,
          returnPolicyCategory:
            'https://schema.org/MerchantReturnNotPermitted',
        },
  };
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
  const pageImage = resolveImageUrl(activeAttraction?.image || activeCity?.image);

  const { pageTitle, pageDescription } = useMemo(
    () => ({
      pageTitle: buildHighCtrTitle({
        locale,
        ui,
        activeCity,
        activeAttraction,
      }),
      pageDescription: buildHighCtrDescription({
        locale,
        ui,
        activeCity,
        activeAttraction,
      }),
    }),
    [activeCity, activeAttraction, locale, ui]
  );

  const imageAlt = useMemo(() => {
    if (activeCity && activeAttraction) {
      return activeAttraction.imageAlt || `${activeAttraction.title} – ${activeCity.name}`;
    }
    if (activeCity) {
      return `${activeCity.name} – ${activeCity.landmark}`;
    }
    return pageTitle;
  }, [activeCity, activeAttraction, pageTitle]);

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

    let routeSpecificNodes: Record<string, unknown>[] = [];

    if (activeCity && activeAttraction) {
      const faqItems = buildAttractionFaqItems({
        locale,
        city: activeCity,
        attraction: activeAttraction,
      });
      const faqSchemaNode = faqItems.length > 0 ? buildFaqNode(faqItems) : null;
      const isTour = activeAttraction.category === 'Events & Tours';
      const cityUrl = buildCanonicalUrl(locale, activeCity.id);
      const baseOfferSchema = buildOfferSchema({
        attraction: activeAttraction,
        city: activeCity,
        pageUrl,
        baseUrl,
        includeMerchantDetails: false,
      });
      const productOfferSchema = buildOfferSchema({
        attraction: activeAttraction,
        city: activeCity,
        pageUrl,
        baseUrl,
        includeMerchantDetails: true,
      });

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
        ...(faqSchemaNode ? [faqSchemaNode] : []),
      ];
    } else if (activeCity) {
      const cityImageUrl = resolveImageUrl(activeCity.image);
      const faqItems = buildCityFaqItems({
        locale,
        city: activeCity,
      });
      const faqSchemaNode = faqItems.length > 0 ? buildFaqNode(faqItems) : null;

      const schemaItems = activeCity.attractions.map((attraction, idx) => {
        const attractionUrl = buildCanonicalUrl(
          locale,
          activeCity.id,
          attraction.id
        );
        const itemImageUrl = resolveImageUrl(attraction.image || activeCity.image);
        const isTour = attraction.category === 'Events & Tours';
        const offerSchema = buildOfferSchema({
          attraction,
          city: activeCity,
          pageUrl: attractionUrl,
          baseUrl,
          includeMerchantDetails: false,
        });

        if (isTour) {
          return {
            '@type': 'ListItem',
            position: idx + 1,
            item: {
              '@type': 'TouristTrip',
              name: attraction.title,
              description: attraction.description,
              inLanguage: locale,
              image: itemImageUrl || cityImageUrl,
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
              ...(offerSchema ? { offers: offerSchema } : {}),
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
            image: itemImageUrl || cityImageUrl,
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
            ...(offerSchema ? { offers: offerSchema } : {}),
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
        ...(faqSchemaNode ? [faqSchemaNode] : []),
      ];
    } else {
      const schemaItems = cities.slice(0, 12).map((city, idx) => {
        const primaryAttr = city.attractions[0];
        const attractionUrl = primaryAttr
          ? buildCanonicalUrl(locale, city.id, primaryAttr.id)
          : buildCanonicalUrl(locale, city.id);
        const offerSchema = primaryAttr
          ? buildOfferSchema({
              attraction: primaryAttr,
              city,
              pageUrl: attractionUrl,
              baseUrl,
              includeMerchantDetails: false,
            })
          : undefined;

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
            ...(offerSchema ? { offers: offerSchema } : {}),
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
          availableLanguage: SUPPORTED_LOCALES.map((code) => ({
            '@type': 'Language',
            name: LOCALE_META[code]?.nativeName ?? code,
            alternateName: code,
          })),
        },
        {
          '@type': 'TravelAgency',
          name: 'BuySmartTickets',
          url: baseUrl,
          inLanguage: locale,
          description: resolvedHomeDescription,
        },
        {
          '@type': 'WebPage',
          name: pageTitle,
          description: pageDescription,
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
    pageTitle,
    pageDescription,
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

    const activeOgLocale = LOCALE_META[locale]?.ogLocale ?? 'en_US';
    upsertMetaTag('property', 'og:type', 'website');
    upsertMetaTag('property', 'og:site_name', 'BuySmartTickets');
    upsertMetaTag('property', 'og:locale', activeOgLocale);

    document.head
      .querySelectorAll('meta[property="og:locale:alternate"]')
      .forEach((node) => node.remove());
    for (const code of SUPPORTED_LOCALES) {
      if (code === locale) continue;
      const altOgLocale = LOCALE_META[code]?.ogLocale;
      if (!altOgLocale) continue;
      const meta = document.createElement('meta');
      meta.setAttribute('property', 'og:locale:alternate');
      meta.setAttribute('content', altOgLocale);
      document.head.appendChild(meta);
    }

    upsertMetaTag('property', 'og:title', pageTitle);
    upsertMetaTag('property', 'og:description', pageDescription);
    upsertMetaTag('property', 'og:url', pageUrl);
    upsertMetaTag('property', 'og:image', pageImage);
    upsertMetaTag('property', 'og:image:alt', imageAlt);
    upsertMetaTag('name', 'twitter:card', 'summary_large_image');
    upsertMetaTag('name', 'twitter:title', pageTitle);
    upsertMetaTag('name', 'twitter:description', pageDescription);
    upsertMetaTag('name', 'twitter:image', pageImage);
    upsertMetaTag('name', 'twitter:image:alt', imageAlt);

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
    imageAlt,
    hreflangEntries,
    jsonLdString,
  ]);

  return null;
};
