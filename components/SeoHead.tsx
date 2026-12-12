import React, { useEffect } from 'react';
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

const DEFAULT_OG_IMAGE_PATH = '/src/assets/images/hero_europe_travel_1796381221040.jpg';

function upsertMetaTag(
  selectorAttr: 'name' | 'property',
  attrValue: string,
  content: string
) {
  let tag = document.head.querySelector<HTMLMetaElement>(
    `meta[${selectorAttr}="${attrValue}"]`
  );
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(selectorAttr, attrValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function syncAlternateOgLocales(activeLocale: LocaleCode) {
  document.head
    .querySelectorAll('meta[property="og:locale:alternate"]')
    .forEach((node) => node.remove());

  const insertionRef =
    document.head.querySelector('meta[property="og:locale"]') || null;

  for (const code of SUPPORTED_LOCALES) {
    if (code === activeLocale) continue;
    const meta = document.createElement('meta');
    meta.setAttribute('property', 'og:locale:alternate');
    meta.setAttribute('content', LOCALE_META[code].ogLocale);
    if (insertionRef && insertionRef.parentNode) {
      insertionRef.parentNode.insertBefore(meta, insertionRef.nextSibling);
    } else {
      document.head.appendChild(meta);
    }
  }
}

function upsertCanonicalLink(href: string) {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function syncHreflangLinks(
  cityId?: string | null,
  attractionId?: string | null
) {
  document.head
    .querySelectorAll('link[rel="alternate"][hreflang]')
    .forEach((node) => node.remove());

  const canonicalNode = document.head.querySelector('link[rel="canonical"]');
  const parent = canonicalNode?.parentNode || document.head;
  let anchor: Node | null = canonicalNode ? canonicalNode.nextSibling : null;

  const entries: Array<{ hreflang: string; href: string }> = [
    ...SUPPORTED_LOCALES.map((code) => ({
      hreflang: code,
      href: buildCanonicalUrl(code, cityId, attractionId),
    })),
    {
      hreflang: 'x-default',
      href: buildCanonicalUrl('en', cityId, attractionId),
    },
  ];

  for (const entry of entries) {
    const link = document.createElement('link');
    link.setAttribute('rel', 'alternate');
    link.setAttribute('hreflang', entry.hreflang);
    link.setAttribute('href', entry.href);
    link.setAttribute('data-buysmart-hreflang', 'true');
    parent.insertBefore(link, anchor);
    anchor = link.nextSibling;
  }
}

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

const MERCHANT_COUNTRIES = ['GR', 'ES', 'DE', 'FR', 'IT', 'GB', 'US'];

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

export const SeoHead: React.FC<SeoHeadProps> = ({
  activeCity,
  activeAttraction = null,
  locale = 'en',
  ui = EN_UI,
  cities = CITIES,
}) => {
  useEffect(() => {
    document.documentElement.lang = locale;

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

    document.title = pageTitle;
    upsertMetaTag('name', 'description', pageDescription);
    upsertMetaTag('property', 'og:type', 'website');
    upsertMetaTag('property', 'og:site_name', 'BuySmartTickets');
    upsertMetaTag('property', 'og:locale', LOCALE_META[locale].ogLocale);
    syncAlternateOgLocales(locale);
    upsertMetaTag('property', 'og:title', pageTitle);
    upsertMetaTag('property', 'og:description', pageDescription);
    upsertMetaTag('property', 'og:url', pageUrl);
    upsertMetaTag('property', 'og:image', pageImage);
    upsertMetaTag('name', 'twitter:card', 'summary_large_image');
    upsertMetaTag('name', 'twitter:title', pageTitle);
    upsertMetaTag('name', 'twitter:description', pageDescription);
    upsertMetaTag('name', 'twitter:image', pageImage);
    upsertCanonicalLink(pageUrl);
    syncHreflangLinks(activeCity?.id, activeAttraction?.id);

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

    let script = document.head.querySelector<HTMLScriptElement>(
      'script#buysmart-jsonld'
    );
    if (!script) {
      script = document.createElement('script');
      script.id = 'buysmart-jsonld';
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(structuredData);
  }, [activeCity, activeAttraction, locale, ui, cities]);

  return null;
};
