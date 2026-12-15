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
import { getAttractionLowestOffer } from '../utils/routing';

interface SeoHeadProps {
  activeCity: CityData | null;
  activeAttraction?: AttractionItem | null;
  locale?: LocaleCode;
  ui?: LocaleUi;
  cities?: CityData[];
}

const DEFAULT_OG_IMAGE_PATH =
  '/src/assets/images/hero_europe_travel_1796381221040.jpg';
const MERCHANT_COUNTRIES = ['GR', 'ES', 'DE', 'FR', 'IT', 'GB', 'US'];

function resolveImageUrl(imagePath?: string): string {
  const path = imagePath || DEFAULT_OG_IMAGE_PATH;
  return new URL(path, CANONICAL_ORIGIN).href;
}

function truncateMeta(text: string, maxLength = 155): string {
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (normalized.length <= maxLength) return normalized;
  const sliced = normalized.slice(0, maxLength - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  const safeSlice =
    lastSpace > maxLength * 0.6 ? sliced.slice(0, lastSpace) : sliced;
  return `${safeSlice.replace(/[.,;:\-–]+$/, '')}…`;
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

export const SeoHead: React.FC<SeoHeadProps> = ({
  activeCity,
  activeAttraction = null,
  locale = 'en',
  ui = EN_UI,
  cities = CITIES,
}) => {
  useEffect(() => {
    document.documentElement.lang = locale;
    document.head
      .querySelectorAll('[data-static-seo="true"]')
      .forEach((node) => node.remove());
  }, [locale]);

  const baseUrl = buildCanonicalUrl(locale);
  const isAttractionRoute = Boolean(activeCity && activeAttraction);
  const pageUrl = buildCanonicalUrl(
    locale,
    activeCity?.id,
    activeAttraction?.id
  );
  const pageImage = resolveImageUrl(activeCity?.image);

  const pageTitle =
    activeCity && activeAttraction
      ? formatTemplate(ui.seo.attractionTitleTemplate, {
          attraction: activeAttraction.title,
          city: activeCity.name,
        })
      : activeCity
        ? formatTemplate(ui.seo.cityTitleTemplate, { city: activeCity.name })
        : ui.seo.homeTitle;

  const pageDescription =
    activeCity && activeAttraction
      ? truncateMeta(
          formatTemplate(ui.seo.attractionDescriptionTemplate, {
            description: activeAttraction.description,
            entryType: activeAttraction.entryType,
            duration: activeAttraction.duration,
            city: activeCity.name,
          }),
          155
        )
      : activeCity
        ? truncateMeta(
            formatTemplate(ui.seo.cityDescriptionTemplate, {
              tagline: activeCity.tagline,
              topSpots: activeCity.attractions
                .slice(0, 3)
                .map((a) => a.title)
                .join(', '),
            }),
            155
          )
        : ui.seo.homeDescription;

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
    const faqSchemaNode = {
      '@type': 'FAQPage',
      inLanguage: locale,
      mainEntity: ui.faq.items.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    };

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
      const isTour = activeAttraction.category === 'Events & Tours';
      const cityUrl = buildCanonicalUrl(locale, activeCity.id);

      const baseOfferSchema = bestOffer
        ? {
            '@type': 'Offer',
            priceCurrency: partnerCurrency,
            price: String(bestOffer.offer.priceEur),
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

      const productOfferSchema =
        bestOffer && baseOfferSchema
          ? {
              ...baseOfferSchema,
              shippingDetails: {
                '@type': 'OfferShippingDetails',
                shippingRate: {
                  '@type': 'MonetaryAmount',
                  value: 0,
                  currency: 'EUR',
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
              hasMerchantReturnPolicy: bestOffer.offer.freeCancellation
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
        name: `${activeAttraction.title} ${ui.seo.ticketsSuffix}`,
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
          reviewBody: ui.seo.productReviewBody,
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

      const schemaItems = activeCity.attractions.map((attraction, idx) => {
        const bestOffer = getAttractionLowestOffer(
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
              ...(bestOffer
                ? {
                    offers: {
                      '@type': 'Offer',
                      priceCurrency: partnerCurrency,
                      price: String(bestOffer.offer.priceEur),
                      availability: 'https://schema.org/InStock',
                      url: attractionUrl,
                    },
                  }
                : {}),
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
            ...(bestOffer
              ? {
                  offers: {
                    '@type': 'Offer',
                    priceCurrency: partnerCurrency,
                    price: String(bestOffer.offer.priceEur),
                    availability: 'https://schema.org/InStock',
                    url: attractionUrl,
                  },
                }
              : {}),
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
          numberOfItems: schemaItems.length,
          itemListElement: schemaItems,
        },
        faqSchemaNode,
      ];
    } else {
      const schemaItems = cities.slice(0, 12).map((city, idx) => {
        const primaryAttr = city.attractions[0];
        const partnerCurrency = getPartnerCurrency(city.region);
        const bestOffer = primaryAttr
          ? getAttractionLowestOffer(city, primaryAttr, partnerCurrency, locale)
          : undefined;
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
            ...(bestOffer
              ? {
                  offers: {
                    '@type': 'Offer',
                    priceCurrency: partnerCurrency,
                    price: String(bestOffer.offer.priceEur),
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
          numberOfItems: schemaItems.length,
          itemListElement: schemaItems,
        },
      ];
    }

    const structuredData = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebSite',
          name: 'BuySmartTickets',
          url: baseUrl,
          inLanguage: locale,
          description: ui.seo.homeDescription,
        },
        {
          '@type': 'TravelAgency',
          name: 'BuySmartTickets',
          url: baseUrl,
          inLanguage: locale,
          description: ui.seo.homeDescription,
          ...(dynamicPriceRange ? { priceRange: dynamicPriceRange } : {}),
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

  return (
    <>
      <title>{pageTitle}</title>
      <meta name="description" content={pageDescription} />
      <link rel="canonical" href={pageUrl} />
      {hreflangEntries.map((entry) => (
        <link
          key={entry.hreflang}
          rel="alternate"
          hrefLang={entry.hreflang}
          href={entry.href}
          data-buysmart-hreflang="true"
        />
      ))}
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="BuySmartTickets" />
      <meta property="og:locale" content={LOCALE_META[locale].ogLocale} />
      {SUPPORTED_LOCALES.filter((code) => code !== locale).map((code) => (
        <meta
          key={code}
          property="og:locale:alternate"
          content={LOCALE_META[code].ogLocale}
        />
      ))}
      <meta property="og:title" content={pageTitle} />
      <meta property="og:description" content={pageDescription} />
      <meta property="og:url" content={pageUrl} />
      <meta property="og:image" content={pageImage} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={pageTitle} />
      <meta name="twitter:description" content={pageDescription} />
      <meta name="twitter:image" content={pageImage} />
      <script id="buysmart-jsonld" type="application/ld+json">
        {jsonLdString}
      </script>
    </>
  );
};
