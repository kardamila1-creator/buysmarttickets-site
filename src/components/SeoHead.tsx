import React, { useEffect } from 'react';
import { CITIES } from '../data/cities';
import type { CityData } from '../types';
import { getPartnerCurrency } from '../utils/currency';
import { evaluateOffers } from '../utils/routing';

interface SeoHeadProps {
  activeCity: CityData | null;
}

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
  const path =
    imagePath || '/src/assets/images/hero_europe_travel_1796381221040.jpg';
  return new URL(path, window.location.origin).href;
}

export const SeoHead: React.FC<SeoHeadProps> = ({ activeCity }) => {
  useEffect(() => {
    const baseUrl = window.location.origin + window.location.pathname;
    const pageTitle = activeCity
      ? `${activeCity.name} Skip-the-Line Tickets & Passes | BuySmartTickets`
      : 'BuySmartTickets | Skip-the-Line Museum Tickets & Passes';

    const pageDescription = activeCity
      ? `Book our researched selection of skip-the-line museum tickets, top tours, and attraction passes in ${activeCity.name}, ${activeCity.country} at the lowest verified price.`
      : 'Book curated skip-the-line museum tickets and European attraction passes across 36 cities at the lowest verified price.';

    const pageUrl = activeCity ? `${baseUrl}#city/${activeCity.id}` : baseUrl;

    document.title = pageTitle;
    upsertMetaTag('name', 'description', pageDescription);
    upsertMetaTag('property', 'og:type', 'website');
    upsertMetaTag('property', 'og:site_name', 'BuySmartTickets');
    upsertMetaTag('property', 'og:title', pageTitle);
    upsertMetaTag('property', 'og:description', pageDescription);
    upsertMetaTag('property', 'og:url', pageUrl);
    upsertMetaTag('name', 'twitter:card', 'summary_large_image');
    upsertMetaTag('name', 'twitter:title', pageTitle);
    upsertMetaTag('name', 'twitter:description', pageDescription);
    upsertCanonicalLink(baseUrl);

    const schemaItems = activeCity
      ? activeCity.attractions.map((attraction, idx) => {
          const partnerCurrency = getPartnerCurrency(activeCity.region);
          const evaluated = evaluateOffers(
            attraction.offers,
            activeCity.id,
            attraction.id,
            undefined,
            undefined,
            undefined,
            undefined,
            undefined,
            partnerCurrency
          );
          const bestOffer = evaluated[0];
          const isTour = attraction.category === 'Events & Tours';
          const cityImageUrl = resolveImageUrl(activeCity.image);

          if (isTour) {
            return {
              '@type': 'ListItem',
              position: idx + 1,
              item: {
                '@type': 'TouristTrip',
                name: attraction.title,
                description: attraction.description,
                image: cityImageUrl,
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
                        url: bestOffer.affiliateDeepLink,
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
                      url: bestOffer.affiliateDeepLink,
                    },
                  }
                : {}),
            },
          };
        })
      : CITIES.slice(0, 12).map((city, idx) => {
          const primaryAttr = city.attractions[0];
          const partnerCurrency = getPartnerCurrency(city.region);
          const bestOffer = primaryAttr
            ? evaluateOffers(
                primaryAttr.offers,
                city.id,
                primaryAttr.id,
                undefined,
                undefined,
                undefined,
                undefined,
                undefined,
                partnerCurrency
              )[0]
            : undefined;
          return {
            '@type': 'ListItem',
            position: idx + 1,
            item: {
              '@type': 'TouristAttraction',
              name: primaryAttr ? primaryAttr.title : city.landmark,
              description: `Skip-the-line museum tickets and attraction passes for ${city.landmark} in ${city.name}.`,
              image: resolveImageUrl(city.image),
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
                      url: bestOffer.affiliateDeepLink,
                    },
                  }
                : {}),
            },
          };
        });

    const structuredData = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebSite',
          name: 'BuySmartTickets',
          url: baseUrl,
          description: pageDescription,
        },
        {
          '@type': 'TravelAgency',
          name: 'BuySmartTickets',
          url: baseUrl,
          description: pageDescription,
        },
        {
          '@type': 'WebPage',
          name: pageTitle,
          description: pageDescription,
          url: pageUrl,
        },
        {
          '@type': 'ItemList',
          name: activeCity
            ? `${activeCity.name} Skip-the-Line Museum Tickets & Attraction Passes`
            : 'Skip-the-Line Museum Tickets & Worldwide Attraction Passes',
          numberOfItems: schemaItems.length,
          itemListElement: schemaItems,
        },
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
  }, [activeCity]);

  return null;
};
