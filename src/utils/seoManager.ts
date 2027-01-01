import { getImageSeoBySrc } from '../data/imageSeoCatalog';

export interface PageSeoMeta {
  title: string;
  description: string;
  path: string;
  robots?: 'index, follow' | 'noindex, follow' | 'noindex, nofollow';
  ogType?: 'website' | 'article' | 'product';
  image?: string;
  jsonLd?: Record<string, unknown>[];
}

const SITE_NAME = 'PRAKRITI SPICES';
const LD_SCRIPT_ID = 'prakriti-seo-jsonld';

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string): void {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function getCanonicalOrigin(): string {
  if (typeof window === 'undefined') return 'https://prakritispices.in';
  return window.location.origin;
}

/** Update document title, meta tags, OpenGraph, Twitter Card, canonical link, ImageObject & JSON-LD graph */
export function applyPageSeo(meta: PageSeoMeta): void {
  if (typeof document === 'undefined') return;

  const origin = getCanonicalOrigin();
  const normalizedPath = meta.path.endsWith('/') ? meta.path : `${meta.path}/`;
  const canonicalUrl = `${origin}${normalizedPath}`;
  const fullTitle = meta.title.includes('Prakriti') ? meta.title : `${meta.title} | Prakriti Spices`;

  document.title = fullTitle;
  upsertMeta('name', 'description', meta.description);
  upsertMeta(
    'name',
    'robots',
    meta.robots ?? 'index, follow, max-image-preview:large, max-snippet:-1'
  );
  upsertCanonical(canonicalUrl);

  upsertMeta('property', 'og:site_name', SITE_NAME);
  upsertMeta('property', 'og:locale', 'en_IN');
  upsertMeta('property', 'og:type', meta.ogType ?? 'website');
  upsertMeta('property', 'og:title', fullTitle);
  upsertMeta('property', 'og:description', meta.description);
  upsertMeta('property', 'og:url', canonicalUrl);

  upsertMeta('name', 'twitter:card', 'summary_large_image');
  upsertMeta('name', 'twitter:title', fullTitle);
  upsertMeta('name', 'twitter:description', meta.description);

  const imageSchemas: Record<string, unknown>[] = [];
  if (meta.image) {
    const imgMeta = getImageSeoBySrc(meta.image);
    const sharePath = imgMeta?.fallbackJpg ?? meta.image;
    const absShareImage = sharePath.startsWith('http') ? sharePath : `${origin}${sharePath}`;
    const absPrimaryWebp = meta.image.startsWith('http') ? meta.image : `${origin}${meta.image}`;

    upsertMeta('property', 'og:image', absShareImage);
    upsertMeta('name', 'twitter:image', absShareImage);
    if (imgMeta) {
      upsertMeta('property', 'og:image:alt', imgMeta.alt_text);
      upsertMeta('property', 'og:image:width', String(imgMeta.image_width));
      upsertMeta('property', 'og:image:height', String(imgMeta.image_height));
      upsertMeta('name', 'twitter:image:alt', imgMeta.alt_text);

      imageSchemas.push({
        '@type': 'ImageObject',
        contentUrl: absPrimaryWebp,
        url: absPrimaryWebp,
        name: imgMeta.image_title,
        caption: imgMeta.image_caption,
        description: imgMeta.alt_text,
        width: imgMeta.image_width,
        height: imgMeta.image_height,
        encodingFormat: 'image/webp',
        creditText: imgMeta.image_source,
        copyrightNotice: imgMeta.copyright_status,
      });
    }
  }

  // Always include base Organization, WebSite & Dataset schemas alongside page-specific & ImageObject schemas
  const baseGraph: Record<string, unknown>[] = [
    {
      '@type': 'Organization',
      name: SITE_NAME,
      url: origin,
      description:
        'Kerala botanical house and agricultural research publication covering turmeric, black turmeric KH-2, processing, and natural culinary spices.',
      address: {
        '@type': 'PostalAddress',
        addressRegion: 'Kerala',
        addressCountry: 'IN',
      },
    },
    {
      '@type': 'WebSite',
      name: SITE_NAME,
      url: origin,
      inLanguage: 'en-IN',
    },
    {
      '@type': 'Dataset',
      name: 'Turmeric Soil vs. Soilless Feasibility Study (Version 6.0)',
      description:
        'Complete soil versus soilless cultivation comparison, corrected Jor Lab KH-2 genotype-specific research data, Kerala DES 2023-24 cost benchmarks, and standardized acre-based reporting for Kerala, India.',
      url: `${origin}/research/`,
      version: '6.0',
      dateModified: '2026-12-31',
      creator: { '@type': 'Organization', name: SITE_NAME },
      spatialCoverage: { '@type': 'Place', name: 'Kerala, India' },
      distribution: [
        {
          '@type': 'DataDownload',
          encodingFormat: 'application/json',
          contentUrl: `${origin}/api/public/research.json`,
        },
        {
          '@type': 'DataDownload',
          encodingFormat: 'text/plain',
          contentUrl: `${origin}/llms-full.txt`,
        },
      ],
    },
    ...imageSchemas,
    ...(meta.jsonLd ?? []),
  ];

  let script = document.getElementById(LD_SCRIPT_ID) as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.id = LD_SCRIPT_ID;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': baseGraph,
  });
}

export function buildBreadcrumbSchema(items: { name: string; path: string }[]) {
  const origin = getCanonicalOrigin();
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${origin}${item.path.endsWith('/') ? item.path : `${item.path}/`}`,
    })),
  };
}
