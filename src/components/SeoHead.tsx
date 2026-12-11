import React, { useEffect } from 'react';
import { CITIES } from '../data/cities';
import type { AttractionItem, CityData } from '../types';
import { getPartnerCurrency } from '../utils/currency';
import { getAttractionLowestOffer } from '../utils/routing';
import { faqData } from './ProductFaq';

interface SeoHeadProps {
  activeCity: CityData | null;
  activeAttraction?: AttractionItem | null;
}

const CANONICAL_ORIGIN = 'https://buysmarttickets.com';
const DEFAULT_OG_IMAGE_PATH = '/src/assets/images/hero_europe_travel_1796381221040.jpg';
const HOMEPAGE_TITLE =
  'BuySmartTickets | Skip-the-Line Museum Tickets & City Passes';
const HOMEPAGE_DESCRIPTION =
  'Compare skip-the-line museum tickets, attraction passes, and guided tours across 36 top cities worldwide at the lowest verified price.';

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

function upsertCanonicalLink(href: string) {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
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

export const SeoHead: React.FC<SeoHeadProps> = ({
  activeCity,
  activeAttraction = null,
}) => {
  useEffect(() => {
    const baseUrl = `${CANONICAL_ORIGIN}/`;
    const isAttractionRoute = Boolean(activeCity && activeAttraction);

    const currentPath =
      activeCity && activeAttraction
        ? `/city/${encodeURIComponent(activeCity.id)}/${encodeURIComponent(activeAttraction.id)}`
        : activeCity
          ? `/city/${encodeURIComponent(activeCity.id)}`
          : '/';

    const pageUrl = `${CANONICAL_ORIGIN}${currentPath}`;
    const pageImage = resolveImageUrl(activeCity?.image);

    const pageTitle =
      activeCity && activeAttraction
        ? `${activeAttraction.title} Tickets – Skip the Line & Fast Entry | BuySmartTickets`
        : activeCity
          ? `${activeCity.name} Skip-the-Line Tickets & Attraction Passes | BuySmartTickets`
          : HOMEPAGE_TITLE;

    const pageDescription =
      activeCity && activeAttraction
        ? truncateMeta(
            `${activeAttraction.description} ${activeAttraction.entryType} · ${activeAttraction.duration} in ${activeCity.name}. Book fast entry at the lowest price.`,
            155
          )
        : activeCity
          ? truncateMeta(
              `${activeCity.tagline} Book ${activeCity.attractions
                .slice(0, 3)
                .map((a) => a.title)
                .join(', ')} at the lowest verified price.`,
              155
            )
          : HOMEPAGE_DESCRIPTION;

    document.title = pageTitle;
    upsertMetaTag('name', 'description', pageDescription);
    upsertMetaTag('property', 'og:type', 'website');
    upsertMetaTag('property', 'og:site_name', 'BuySmartTickets');
    upsertMetaTag('property', 'og:title', pageTitle);
    upsertMetaTag('property', 'og:description', pageDescription);
    upsertMetaTag('property', 'og:url', pageUrl);
    upsertMetaTag('property', 'og:image', pageImage);
    upsertMetaTag('name', 'twitter:card', 'summary_large_image');
    upsertMetaTag('name', 'twitter:title', pageTitle);
    upsertMetaTag('name', 'twitter:description', pageDescription);
    upsertMetaTag('name', 'twitter:image', pageImage);
    upsertCanonicalLink(pageUrl);

    const faqSchemaNode = {
      '@type': 'FAQPage',
      mainEntity: faqData.map((item) => ({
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
        partnerCurrency
      );
      const isTour = activeAttraction.category === 'Events & Tours';
      const cityUrl = `${CANONICAL_ORIGIN}/city/${encodeURIComponent(activeCity.id)}`;

      const offerSchema = bestOffer
        ? {
            '@type': 'Offer',
            priceCurrency: partnerCurrency,
            price: String(bestOffer.offer.priceEur),
            availability: 'https://schema.org/InStock',
            url: pageUrl,
            seller: {
              '@type': 'Organization',
              name: 'BuySmartTickets',
              url: baseUrl,
            },
          }
        : undefined;

      const attractionNode = isTour
        ? {
            '@type': 'TouristTrip',
            name: activeAttraction.title,
            description: activeAttraction.description,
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
            ...(offerSchema ? { offers: offerSchema } : {}),
          }
        : {
            '@type': 'TouristAttraction',
            name: activeAttraction.title,
            description: activeAttraction.description,
            image: pageImage,
            url: pageUrl,
            touristType: activeAttraction.category,
            address: {
              '@type': 'PostalAddress',
              addressLocality: activeCity.name,
              addressCountry: activeCity.country,
            },
            ...(offerSchema ? { offers: offerSchema } : {}),
          };

      const productNode = {
        '@type': 'Product',
        name: `${activeAttraction.title} Tickets`,
        description: `${activeAttraction.description} (${activeAttraction.duration}, ${activeAttraction.entryType})`,
        image: pageImage,
        sku: activeAttraction.id,
        category: activeAttraction.category,
        url: pageUrl,
        brand: {
          '@type': 'Brand',
          name: 'BuySmartTickets',
        },
        ...(offerSchema ? { offers: offerSchema } : {}),
      };

      const breadcrumbNode = {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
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
          partnerCurrency
        );
        const attractionUrl = `${CANONICAL_ORIGIN}/city/${encodeURIComponent(activeCity.id)}/${encodeURIComponent(attraction.id)}`;
        const isTour = attraction.category === 'Events & Tours';

        if (isTour) {
          return {
            '@type': 'ListItem',
            position: idx + 1,
            item: {
              '@type': 'TouristTrip',
              name: attraction.title,
              description: attraction.description,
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
            name: 'Home',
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
          name: `${activeCity.name} Skip-the-Line Museum Tickets & Attraction Passes`,
          numberOfItems: schemaItems.length,
          itemListElement: schemaItems,
        },
        faqSchemaNode,
      ];
    } else {
      const schemaItems = CITIES.slice(0, 12).map((city, idx) => {
        const primaryAttr = city.attractions[0];
        const partnerCurrency = getPartnerCurrency(city.region);
        const bestOffer = primaryAttr
          ? getAttractionLowestOffer(city, primaryAttr, partnerCurrency)
          : undefined;
        const cityUrl = `${CANONICAL_ORIGIN}/city/${encodeURIComponent(city.id)}`;
        const attractionUrl = primaryAttr
          ? `${cityUrl}/${encodeURIComponent(primaryAttr.id)}`
          : cityUrl;

        return {
          '@type': 'ListItem',
          position: idx + 1,
          item: {
            '@type': 'TouristAttraction',
            name: primaryAttr ? primaryAttr.title : city.landmark,
            description: city.tagline,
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
          name: 'Skip-the-Line Museum Tickets & Worldwide Attraction Passes',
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
          description: HOMEPAGE_DESCRIPTION,
        },
        {
          '@type': 'TravelAgency',
          name: 'BuySmartTickets',
          url: baseUrl,
          description: HOMEPAGE_DESCRIPTION,
        },
        {
          '@type': 'WebPage',
          name: pageTitle,
          description: pageDescription,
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
  }, [activeCity, activeAttraction]);

  return null;
};
