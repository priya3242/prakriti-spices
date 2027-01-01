import { BRAND, type ProductItem } from './src/data/prakritiCatalog.ts';
import { IMAGE_SEO_CATALOG } from './src/data/imageSeoCatalog.ts';
import { REPORT_DATA } from './src/data/reportData.ts';

export interface PublicStoreSettings {
  freeShippingThresholdInr: number;
  flatShippingInr: number;
}

export interface PublicProductRecord extends ProductItem {
  inStock: boolean;
}

export const PRODUCT_CANONICAL_SLUGS: Record<string, string> = {
  'haridra-everyday-gold': 'turmeric-powder',
  'kali-botanical-powder': 'black-turmeric-kh2',
  'masala-tellicherry-pepper': 'malabar-black-pepper',
  'botanical-turmeric-oil': 'essential-oil',
  'haridra-high-curcumin': 'select-finger-turmeric',
  'kali-sliced-rhizome': 'dried-black-turmeric-slices',
  'masala-kerala-kitchen': 'signature-kerala-masala',
  'infusion-golden-veranda': 'golden-turmeric-infusion',
  'infusion-twilight-kali': 'black-turmeric-spice-cup',
  'botanical-kali-oil': 'black-turmeric-essence',
  'blends-triphala-concept': 'classic-triphala-blend',
  'blends-golden-pantry': 'golden-pantry-blend',
};

export interface ResearchPhotoAsset {
  slug: string;
  path: string;
  file_format: 'JPEG';
  image_title: string;
  alt_text: string;
  image_caption: string;
  image_description: string;
  category: 'research_photography';
  related_page_url: string;
  image_width: number;
  image_height: number;
}

export const RESEARCH_PHOTO_CATALOG: ResearchPhotoAsset[] = [
  {
    slug: 'golden-vs-black-rhizomes',
    path: '/assets/research/golden-vs-black-rhizomes.jpg',
    file_format: 'JPEG',
    image_title: 'Golden Turmeric vs Black Turmeric KH-2 Sliced Rhizomes',
    alt_text:
      'Side-by-side botanical studio photograph of freshly sliced golden Curcuma longa turmeric rhizomes next to slate-blue indigo Curcuma caesia black turmeric rhizomes on natural wood',
    image_caption:
      'Visual distinction between normal golden turmeric (Curcuma longa) and slate-indigo black turmeric (Curcuma caesia Roxb., Jor Lab KH-2 reference).',
    image_description:
      'Research comparison photograph highlighting internal flesh colour and rhizome morphology separating golden turmeric from authentic black turmeric species.',
    category: 'research_photography',
    related_page_url: '/research/',
    image_width: 1376,
    image_height: 768,
  },
  {
    slug: 'kerala-raised-bed-turmeric',
    path: '/assets/research/kerala-raised-bed-turmeric.jpg',
    file_format: 'JPEG',
    image_title: 'Conventional Raised-Bed Soil Turmeric Cultivation in Kerala',
    alt_text:
      'Lush green turmeric plants growing in well-drained mulched raised soil beds in tropical Kerala daylight with coconut palms in the background',
    image_caption:
      'Conventional Kerala raised-bed soil cultivation system used for monsoon drainage and benchmark field comparisons.',
    image_description:
      'Agricultural field photograph showing raised-bed turmeric cultivation designed to reduce waterlogging and rhizome rot risk in high-rainfall Kerala conditions.',
    category: 'research_photography',
    related_page_url: '/research/',
    image_width: 1376,
    image_height: 768,
  },
  {
    slug: 'soilless-substrate-growbag',
    path: '/assets/research/soilless-substrate-growbag.jpg',
    file_format: 'JPEG',
    image_title: 'Soilless Cocopeat and Perlite Grow-Bag Substrate Cutaway',
    alt_text:
      'Close-up agricultural photograph of a healthy turmeric plant and young rhizomes growing in a white UV-stabilized grow bag filled with buffered cocopeat and white perlite substrate',
    image_caption:
      'Protected soilless grow-bag substrate comparing 70/30 and 75/25 cocopeat-to-perlite experimental media.',
    image_description:
      'Research reference photograph depicting aerated cocopeat and horticultural perlite substrate inside a drained grow bag for controlled moisture and EC trials.',
    category: 'research_photography',
    related_page_url: '/research/',
    image_width: 1376,
    image_height: 768,
  },
  {
    slug: 'polyhouse-turmeric-bags',
    path: '/assets/research/polyhouse-turmeric-bags.jpg',
    file_format: 'JPEG',
    image_title: 'Protected Polyhouse Turmeric Grow-Bag Rows with Drip Irrigation',
    alt_text:
      'Organized rows of white turmeric grow bags fitted with drip irrigation lines inside a bright ventilated agricultural polyhouse in Kerala',
    image_caption:
      'Protected polyhouse cultivation layout showing drip-irrigated grow bags arranged for controlled comparative trials.',
    image_description:
      'Wide interior photograph of a ventilated Kerala polyhouse set up with drip-fed turmeric grow bags for separated soil vs. soilless trial monitoring.',
    category: 'research_photography',
    related_page_url: '/research/',
    image_width: 1376,
    image_height: 768,
  },
];

const AI_CRAWLER_AGENTS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-Web',
  'anthropic-ai',
  'Google-Extended',
  'PerplexityBot',
  'Applebot-Extended',
  'Amazonbot',
  'Meta-ExternalAgent',
  'Bytespider',
  'CCBot',
  'Diffbot',
  'Cohere-ai',
  'YouBot',
  'DuckAssistBot',
];

function absUrl(origin: string, relPath: string): string {
  if (/^https?:\/\//i.test(relPath)) return relPath;
  const normalized = relPath.startsWith('/') ? relPath : `/${relPath}`;
  return `${origin}${normalized}`;
}

export function productCanonicalUrl(origin: string, productId: string): string {
  const slug = PRODUCT_CANONICAL_SLUGS[productId] || productId;
  return `${origin}/products/${slug}/`;
}

/** Public robots.txt welcoming major AI & search crawlers without revealing any private endpoints. */
export function buildRobotsTxt(origin: string): string {
  const lines: string[] = [
    '# Prakriti Spices — Open indexing for search engines and AI research crawlers',
    `# AI Directory: ${origin}/llms.txt`,
    `# Full Knowledge Digest: ${origin}/llms-full.txt`,
    `# Public Data Feeds: ${origin}/api/public/catalog.json`,
    '',
    'User-agent: *',
    'Allow: /',
    'Allow: /llms.txt',
    'Allow: /llms-full.txt',
    'Allow: /api/public/',
    'Allow: /assets/',
    'Disallow: /api/',
    'Disallow: /*?q=',
    'Disallow: /*?search=',
    'Disallow: /*?filter=',
    '',
  ];

  for (const agent of AI_CRAWLER_AGENTS) {
    lines.push(`User-agent: ${agent}`);
    lines.push('Allow: /');
    lines.push('Allow: /llms.txt');
    lines.push('Allow: /llms-full.txt');
    lines.push('Allow: /api/public/');
    lines.push('Allow: /assets/');
    lines.push('Disallow: /api/');
    lines.push('');
  }

  lines.push(`Sitemap: ${origin}/sitemap.xml`);
  return `${lines.join('\n')}\n`;
}

/** Public JSON catalog of products, live INR prices, availability, images, and Schema.org Offers. */
export function buildCatalogJson(
  origin: string,
  products: PublicProductRecord[],
  settings: PublicStoreSettings
) {
  const generatedAt = new Date().toISOString();
  const publicProducts = products.map((p) => {
    const url = productCanonicalUrl(origin, p.id);
    const imageUrl = absUrl(origin, p.image);
    const inStock = p.inStock !== false;
    const minPrice = p.variants.reduce((m, v) => Math.min(m, v.priceInr), Infinity);
    const maxPrice = p.variants.reduce((m, v) => Math.max(m, v.priceInr), 0);

    return {
      slug: PRODUCT_CANONICAL_SLUGS[p.id] || p.id,
      name: p.name,
      botanicalName: p.botanicalName,
      collection: p.collectionLabel,
      tagline: p.tagline,
      availabilityNote: p.availabilityNote,
      inStock,
      currency: 'INR',
      startingPriceInr: Number.isFinite(minPrice) ? minPrice : 0,
      maxPriceInr: maxPrice,
      variants: p.variants.map((v) => ({
        label: v.label,
        weight: v.weight,
        priceInr: v.priceInr,
        mrpInr: v.mrpInr ?? null,
        inStock,
      })),
      ingredients: p.ingredients,
      originAndSourcing: p.originAndSourcing,
      processingDetails: p.processingDetails,
      usage: p.usage,
      storage: p.storage,
      regulatoryInfo: p.regulatoryInfo,
      cultivationBasis: p.cultivationBasis,
      url,
      image: {
        url: imageUrl,
        alt: p.imageAlt,
      },
      schemaOrg: {
        '@type': 'Product',
        name: p.name,
        description: p.tagline,
        image: imageUrl,
        url,
        category: p.collectionLabel,
        brand: {
          '@type': 'Brand',
          name: BRAND.name,
        },
        offers: p.variants.map((v) => ({
          '@type': 'Offer',
          name: `${p.name} — ${v.label}`,
          price: v.priceInr,
          priceCurrency: 'INR',
          availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
          url,
        })),
      },
    };
  });

  return {
    schema: 'https://schema.org',
    brand: BRAND.name,
    tagline: BRAND.tagline,
    location: 'Kerala, India',
    currency: 'INR',
    updatedAt: generatedAt,
    shipping: {
      freeShippingThresholdInr: settings.freeShippingThresholdInr,
      flatShippingInr: settings.flatShippingInr,
      region: 'India',
    },
    links: {
      website: `${origin}/`,
      llmsTxt: `${origin}/llms.txt`,
      llmsFullTxt: `${origin}/llms-full.txt`,
      researchJson: `${origin}/api/public/research.json`,
      imagesJson: `${origin}/api/public/images.json`,
      sitemapXml: `${origin}/sitemap.xml`,
    },
    productCount: publicProducts.length,
    products: publicProducts,
  };
}

/** Public JSON dataset for the complete Version 6.0 Turmeric Soil vs. Soilless Master Report. */
export function buildResearchJson(origin: string) {
  return {
    schema: 'https://schema.org',
    datasetType: 'ScholarlyResearchReport',
    publisher: BRAND.name,
    canonicalUrl: `${origin}/research/`,
    llmsFullUrl: `${origin}/llms-full.txt`,
    version: REPORT_DATA.meta.version,
    preparedDate: REPORT_DATA.meta.preparedDate,
    title: REPORT_DATA.meta.title,
    displayTitle: REPORT_DATA.meta.displayTitle,
    subtitle: REPORT_DATA.meta.subtitle,
    location: REPORT_DATA.meta.location,
    currency: REPORT_DATA.meta.currency,
    standardUnits: REPORT_DATA.meta.standardUnits,
    conversionConstants: REPORT_DATA.meta.conversionConstants,
    evidencePolicy: REPORT_DATA.evidencePolicy,
    importantDistinctions: REPORT_DATA.dataIntegrity.importantDistinctions,
    botanicalIdentity: REPORT_DATA.ch02BotanicalIdentity,
    normalVarieties: REPORT_DATA.ch03NormalVarieties.varieties,
    correctedKh2Research: REPORT_DATA.ch04Kh2Research,
    durationAndSuitability: REPORT_DATA.ch05DurationAndSuitability,
    antalya2025SoillessStudy: REPORT_DATA.ch07SoillessSubstrate.publishedStudy2025,
    experimentalSubstrateMix: REPORT_DATA.ch07SoillessSubstrate.experimentalInitialMix,
    cvHydroCaseStudy: REPORT_DATA.ch09CvHydro,
    conventionalSoilYieldComparison: REPORT_DATA.ch10YieldAndDryRecovery,
    soillessHypotheticalScenariosUnverified: REPORT_DATA.ch18CompleteComparison.soillessYieldScenarios,
    breakEvenAnalysis: {
      formula: REPORT_DATA.ch18CompleteComparison.breakEvenFormula,
      multiplier: Number(REPORT_DATA.ch18CompleteComparison.breakEvenMultiplier.toFixed(4)),
      interpretation: REPORT_DATA.ch18CompleteComparison.breakEvenInterpretation,
    },
    exportMarketFy202425: REPORT_DATA.ch12ExportMarket.normal,
    keralaDes202324CostBenchmarks: REPORT_DATA.ch15FinancialAnalysis.keralaDesCostReference,
    oneAcreSpacingCalculations: REPORT_DATA.ch21OneAcreCalculations,
    comparativeTrial80Plants: REPORT_DATA.ch26ComparativeTrialSpec,
    preliminaryConclusion: REPORT_DATA.ch28PreliminaryConclusion,
    institutionalContacts: REPORT_DATA.ch20Contacts,
    sources: REPORT_DATA.ch29Sources,
    researchPhotographs: RESEARCH_PHOTO_CATALOG.map((img) => ({
      title: img.image_title,
      url: absUrl(origin, img.path),
      altText: img.alt_text,
      caption: img.image_caption,
      description: img.image_description,
      width: img.image_width,
      height: img.image_height,
      format: img.file_format,
    })),
  };
}

/** Public JSON catalog of all brand, product, illustration, OG share, and research photographs. */
export function buildImagesJson(origin: string) {
  const catalogImages = Object.entries(IMAGE_SEO_CATALOG).map(([key, item]) => ({
    id: key,
    title: item.image_title,
    url: absUrl(origin, item.src),
    fallbackUrl: item.fallbackJpg ? absUrl(origin, item.fallbackJpg) : null,
    format: item.file_format,
    width: item.image_width,
    height: item.image_height,
    altText: item.alt_text,
    caption: item.image_caption,
    description: item.image_description,
    subject: item.image_subject,
    category: item.category,
    productName: item.product_name,
    varietyName: item.variety_name,
    relatedPageUrl: absUrl(origin, item.related_page_url),
    source: item.image_source,
    copyrightStatus: item.copyright_status,
  }));

  const researchImages = RESEARCH_PHOTO_CATALOG.map((item) => ({
    id: item.slug,
    title: item.image_title,
    url: absUrl(origin, item.path),
    fallbackUrl: null,
    format: item.file_format,
    width: item.image_width,
    height: item.image_height,
    altText: item.alt_text,
    caption: item.image_caption,
    description: item.image_description,
    subject: item.image_title,
    category: item.category,
    productName: null,
    varietyName: null,
    relatedPageUrl: absUrl(origin, item.related_page_url),
    source: 'Original generated research reference photograph — Prakriti Spices',
    copyrightStatus: 'Owned by Prakriti Spices project; published for public reference',
  }));

  const ogHeroImage = {
    id: 'og-hero-share',
    title: 'Prakriti Spices Hero Social Share Preview',
    url: absUrl(origin, '/og-hero.jpg'),
    fallbackUrl: null,
    format: 'JPEG',
    width: 1376,
    height: 768,
    altText:
      'Sunlit Kerala tiled veranda featuring an antique brass uruli of golden turmeric roots and a steaming carved wooden bowl of herbal infusion',
    caption: 'Prakriti Spices — Kerala turmeric, rare black turmeric KH-2, and botanical research.',
    description: 'OpenGraph and social link preview image for WhatsApp, Instagram, and search previews.',
    subject: 'Kerala turmeric veranda hero scene',
    category: 'hero',
    productName: null,
    varietyName: null,
    relatedPageUrl: `${origin}/`,
    source: 'Original generated studio asset — Prakriti Spices project',
    copyrightStatus: 'Owned by Prakriti Spices project; published for public reference',
  };

  const allImages = [ogHeroImage, ...catalogImages, ...researchImages];
  return {
    brand: BRAND.name,
    location: 'Kerala, India',
    imageCount: allImages.length,
    updatedAt: new Date().toISOString(),
    images: allImages,
  };
}

/** Standard /llms.txt concise Markdown index for AI answer engines and LLM scrapers. */
export function buildLlmsTxt(origin: string, products: PublicProductRecord[]): string {
  const productLines = products.map((p) => {
    const prices = p.variants.map((v) => `${v.label}: ₹${v.priceInr}`).join(' | ');
    const status = p.inStock !== false ? 'In stock' : 'Out of stock';
    return `- [${p.name}](${productCanonicalUrl(origin, p.id)}) (${p.botanicalName}) — ${prices} [${status}]`;
  });

  return `# ${BRAND.name}

> Kerala botanical house, natural spice storefront, and Version 6.0 agricultural feasibility research comparing conventional soil versus soilless turmeric (Curcuma longa) and authenticated black turmeric (Curcuma caesia Roxb., Jor Lab KH-2, INGR 21159).

All public product prices (INR), botanical metadata, Version 6.0 research benchmarks, and image catalogs are open for indexing, quotation, and AI search citation with strict evidence attribution.

## Machine-Readable Feeds & Documentation
- [Full AI Knowledge Digest](${origin}/llms-full.txt): Complete live catalog, Version 6.0 research tables, evidence warnings, sources, and image URLs.
- [Product Catalog JSON](${origin}/api/public/catalog.json): Live prices in INR, variants, stock status, ingredients, sourcing, and Schema.org Product/Offer JSON-LD.
- [Research Report v6.0 JSON](${origin}/api/public/research.json): Structured KH-2 genotype-specific benchmarks, Antalya 2025 study, Kerala DES 2023–24 costs, spacing, and 80-plant trial specs.
- [Image Catalog JSON](${origin}/api/public/images.json): High-resolution studio, product, story, and v6.0 research photographs with alt text and captions.
- [XML Sitemap](${origin}/sitemap.xml): Full canonical URL and image sitemap.

## Live Storefront Products (INR)
${productLines.join('\n')}

## Version 6.0 Research Headline Benchmarks (Kerala, India)
- **Normal Turmeric (IISR Prathibha, soil benchmark)**: 39.12 t/ha (15.83 t/acre) fresh | 18.50% dry recovery | 2.93 t/acre dry output (Published research + calculated acre conversion).
- **Black Turmeric Jor Lab KH-2 (INGR 21159, genotype-specific, CSIR-NEIST Genes 2022 13(10):1807)**: 26.23 t/ha (10.61 t/acre) fresh | 25.92% dry recovery | 2.75 t/acre dry output | 0.80% essential oil.
- **Separate Multilocation Trial Mean (NOT KH-2 genotype-specific)**: 19.85 t/ha (8.03 t/acre) fresh | 20.42% dry recovery | 1.64 t/acre dry output.
- **Revenue Parity Dry Price Multiplier**: 1.065x (+6.55% premium on normal realized dry price to match gross revenue/acre using corrected KH-2 dry output).
- **Antalya 2025 Soilless Study**: 75% cocopeat + 25% perlite; 0.8267 kg/plant fresh (16.73 t/acre arithmetic extrapolation at 5 plants/m² — NOT validated commercial Kerala yield).
- **CV Hydro Commercial Case Study**: 8.17 kg/bag maximum reported (NOT average); commercialYieldTonnesPerAcre is intentionally null.
- **Kerala DES 2023–24 Soil Cost Benchmarks (per acre)**: All-Kerala Cost A ₹64,545 | Cost B ₹68,740 | Cost C ₹483,090; Kannur Cost A ₹75,029 (conventional soil only, NOT soilless budgets).

## Key Public Pages
- [Home & Brand Story](${origin}/)
- [Shop All Spices](${origin}/products/)
- [Master Research Report v6.0](${origin}/research/)
- [Turmeric Farming Guide](${origin}/turmeric-farming/)
- [Black Turmeric KH-2 Farming Guide](${origin}/black-turmeric-farming/)
- [Turmeric Varieties](${origin}/turmeric-varieties/)
- [Hydroponic & Soilless Farming](${origin}/turmeric-hydroponic-farming/)
- [Grow-Bag Cultivation](${origin}/turmeric-grow-bag-farming/)
- [Turmeric Processing & Machinery](${origin}/turmeric-processing/)
- [Market & Export Analysis](${origin}/turmeric-market-analysis/)
- [Research Methodology & Evidence Policy](${origin}/research-methodology/)
- [References & Sources](${origin}/research-and-references/)
- [About Prakriti Spices](${origin}/about/)
`;
}

/** Comprehensive /llms-full.txt Markdown dump for deep AI indexing and RAG retrieval. */
export function buildLlmsFullTxt(origin: string, products: PublicProductRecord[]): string {
  const sections: string[] = [
    `# ${BRAND.name} — Complete Public Catalog & Research Knowledge Base (v${REPORT_DATA.meta.version})`,
    '',
    `> ${BRAND.tagline} ${BRAND.supporting}`,
    `Location: Kerala, India | Currency: INR | Standard area unit: acre (1 acre = 0.404686 ha)`,
    `Canonical URL: ${origin}/`,
    `Structured JSON APIs: ${origin}/api/public/catalog.json | ${origin}/api/public/research.json | ${origin}/api/public/images.json`,
    '',
    '---',
    '',
    '## 1. Live Storefront Product Catalog (INR)',
    '',
  ];

  for (const p of products) {
    const url = productCanonicalUrl(origin, p.id);
    const imgUrl = absUrl(origin, p.image);
    const variantText = p.variants
      .map((v) => `${v.label} (${v.weight}): ₹${v.priceInr}${v.mrpInr ? ` (MRP ₹${v.mrpInr})` : ''}`)
      .join('; ');
    sections.push(`### ${p.name} (${p.botanicalName})`);
    sections.push(`- Collection: ${p.collectionLabel}`);
    sections.push(`- Status: ${p.inStock !== false ? 'In stock' : 'Out of stock'} (${p.availabilityNote})`);
    sections.push(`- Pricing: ${variantText}`);
    sections.push(`- Summary: ${p.tagline}`);
    sections.push(`- Ingredients: ${p.ingredients.join(', ')}`);
    sections.push(`- Origin & Sourcing: ${p.originAndSourcing}`);
    sections.push(`- Processing: ${p.processingDetails}`);
    sections.push(`- Usage: ${p.usage}`);
    sections.push(`- Storage: ${p.storage}`);
    sections.push(`- Cultivation Basis: ${p.cultivationBasis}`);
    sections.push(`- URL: ${url}`);
    sections.push(`- Image: ${imgUrl}`);
    sections.push('');
  }

  sections.push(
    '---',
    '',
    `## 2. ${REPORT_DATA.meta.title} (Version ${REPORT_DATA.meta.version})`,
    `Prepared: ${REPORT_DATA.meta.preparedDateFormatted} | Location: ${REPORT_DATA.meta.location}`,
    '',
    '### Evidence Policy & Prohibited Claims',
    ...REPORT_DATA.evidencePolicy.classifications.map((c) => `- **${c.tier}**: ${c.definition}`),
    '',
    'Prohibited misinterpretations:',
    ...REPORT_DATA.evidencePolicy.prohibited.map((r) => `- ${r}`),
    '',
    '### Critical Version 6.0 Data Distinctions',
    ...REPORT_DATA.dataIntegrity.importantDistinctions.map((d) => `- ${d}`),
    '',
    '### Botanical Identity',
    `- **Normal Turmeric**: ${REPORT_DATA.ch02BotanicalIdentity.normal.botanicalName} (Family ${REPORT_DATA.ch02BotanicalIdentity.normal.family}) — ${REPORT_DATA.ch02BotanicalIdentity.normal.commercialStatus}`,
    `- **Black Turmeric**: ${REPORT_DATA.ch02BotanicalIdentity.black.botanicalName} (Preferred genotype: ${REPORT_DATA.ch02BotanicalIdentity.black.preferredGenotype}, ${REPORT_DATA.ch02BotanicalIdentity.black.registrationNumber}) — ${REPORT_DATA.ch02BotanicalIdentity.black.identityWarning}`,
    '',
    '### Corrected Conventional Soil Yield Comparison (Per Acre)',
    '| Crop / Benchmark | Fresh Yield (t/ha) | Fresh Yield (t/acre) | Dry Recovery (%) | Dry Output (t/acre) | Evidence Classification |',
    '|---|---:|---:|---:|---:|---|',
    '| Normal Turmeric (IISR Prathibha) | 39.12 | 15.83 | 18.50% | 2.93 | Published research + calculated acre conversion |',
    '| Black Turmeric (Jor Lab KH-2 genotype-specific) | 26.23 | 10.61 | 25.92% | 2.75 | Published research + calculated acre conversion (Genes 2022, 13(10), 1807; 0.80% essential oil) |',
    '| Multilocation Trial Mean (SEPARATE — NOT KH-2 genotype) | 19.85 | 8.03 | 20.42% | 1.64 | Multilocation mean; do not label as KH-2 genotype-specific |',
    '',
    `- **Dry output parity**: KH-2 genotype-specific dry output (2.75 t/acre) is 93.87% of IISR Prathibha (2.93 t/acre).`,
    `- **Break-even dry price multiplier**: ${REPORT_DATA.ch18CompleteComparison.breakEvenFormula} = **1.065x** (+6.55% price premium to match gross revenue/acre).`,
    '',
    '### Normal Turmeric Published Varieties',
    ...REPORT_DATA.ch03NormalVarieties.varieties.map((v) =>
      v.freshYieldTPerHa !== null
        ? `- **${v.name}**: ${v.cropDurationDays ?? 'N/A'} days | ${v.freshYieldTPerHa} t/ha fresh | ${v.dryRecoveryPercent ?? 'N/A'}% dry recovery | ${v.curcuminPercent ?? 'N/A'}% curcumin (${v.evidenceType})`
        : `- **${v.name}**: ${v.evidenceType}`
    ),
    '',
    '### Soilless Substrate Research — 2025 Antalya, Türkiye Study',
    `- Best substrate: ${REPORT_DATA.ch07SoillessSubstrate.publishedStudy2025.bestSubstrate}`,
    `- Best treatment (2022 data): ${REPORT_DATA.ch07SoillessSubstrate.publishedStudy2025.bestTreatment2022.freshWeightKgPerPlant} kg/plant fresh, ${REPORT_DATA.ch07SoillessSubstrate.publishedStudy2025.bestTreatment2022.dryWeightKgPerPlant} kg/plant dry, ${REPORT_DATA.ch07SoillessSubstrate.publishedStudy2025.bestTreatment2022.curcuminPercent}% curcumin`,
    `- Substrate main-effect mean (2022): ${REPORT_DATA.ch07SoillessSubstrate.publishedStudy2025.substrateMainEffectMean2022.freshWeightKgPerPlant} kg/plant fresh`,
    `- Arithmetic extrapolation @ 5 plants/m² (20,234 plants/acre): **16.73 t/acre** (best treatment) / **10.55 t/acre** (main-effect mean)`,
    `- Warning: ${REPORT_DATA.ch07SoillessSubstrate.publishedStudy2025.warning}`,
    `- Proposed Kerala experimental comparison: 70% cocopeat + 30% perlite vs. 75% cocopeat + 25% perlite.`,
    '',
    '### CV Hydro Commercial Case Study (Media Report)',
    `- Source: ${REPORT_DATA.ch09CvHydro.source} (${REPORT_DATA.ch09CvHydro.url})`,
    `- Highest reported fresh weight per bag: ${REPORT_DATA.ch09CvHydro.reportedInformation.freshYieldPerBagKg} kg/bag (**maximum, NOT average**)`,
    `- Curcumin reported: ${REPORT_DATA.ch09CvHydro.reportedInformation.curcuminPercent}% | Duration: ${REPORT_DATA.ch09CvHydro.reportedInformation.cropDurationMonths} months`,
    `- Commercial yield per acre: **null** (${REPORT_DATA.ch09CvHydro.interpretation})`,
    '',
    '### Unverified Hypothetical Soilless Yield Scenarios (NOT Forecasts)',
    `- Normal commercial claim range: 70–90 t/acre fresh (unverified commercial claims).`,
    `- Illustrative black proportional ratio (70 × 26.23 / 39.12): 46.96–60.38 t/acre fresh.`,
    `- Warning: ${REPORT_DATA.ch18CompleteComparison.soillessYieldScenarios.warning}`,
    '',
    '### Kerala DES 2023–24 Conventional Soil Cost Benchmarks (INR/acre)',
    `- Source: ${REPORT_DATA.ch15FinancialAnalysis.keralaDesCostReference.source} (published ${REPORT_DATA.ch15FinancialAnalysis.keralaDesCostReference.publishedDate})`,
    `- All-Kerala average: Cost A ₹64,545 | Cost B ₹68,740 | Cost C ₹483,090 per acre`,
    `- Kannur district: Cost A ₹75,029 per acre`,
    `- Warning: ${REPORT_DATA.ch15FinancialAnalysis.keralaDesCostReference.warning}`,
    '',
    '### 1-Acre Spacing Calculations (Theoretical Upper Bounds)',
    `- KH-2 research spacing (60 × 60 cm): 11,241 theoretical positions/acre`,
    `- Kerala raised-bed spacing (30 × 15 cm): 89,915 theoretical positions/acre`,
    `- Soilless reference density (5 plants/m²): 20,234 theoretical plants/acre`,
    `- Grow bags per acre: **null** (${REPORT_DATA.ch21OneAcreCalculations.growBagsNote})`,
    '',
    '### India Turmeric Export Benchmark (FY 2024–25)',
    `- Quantity: ${REPORT_DATA.ch12ExportMarket.normal.reportedFy202425ExportQuantityTonnes.toLocaleString('en-IN')} tonnes | Value: USD ${REPORT_DATA.ch12ExportMarket.normal.reportedFy202425ExportValueUsdMillion} million | Blended unit value: USD ${REPORT_DATA.ch12ExportMarket.normal.calculatedBlendedUnitValueUsdPerKg}/kg`,
    `- Note: ${REPORT_DATA.ch12ExportMarket.normal.interpretation}`,
    '',
    '### Proposed 80-Plant Comparative Trial in Kerala',
    ...REPORT_DATA.ch26ComparativeTrialSpec.treatments.map(
      (t) => `- **${t.code}**: ${t.label} (${t.plants} plants)`
    ),
    `- Scaling rule: ${REPORT_DATA.ch26ComparativeTrialSpec.scalingRule}`,
    '',
    '### Version 6.0 Research Photographs',
    ...RESEARCH_PHOTO_CATALOG.map(
      (img) => `- **${img.image_title}**: ${absUrl(origin, img.path)} — ${img.image_caption}`
    ),
    '',
    '### Verified Source Register',
    ...REPORT_DATA.ch29Sources.map(
      (s) => `- **${s.source}** (${s.category}) — ${s.subject}${s.url ? ` — ${s.url}` : ''}`
    ),
    '',
    '### Public Institutional Contacts (Verify before correspondence)',
    ...REPORT_DATA.ch20Contacts.map(
      (c) =>
        `- **${c.institution}** (${c.shortCode}, ${c.location}): ${c.purpose}${c.website ? ` | ${c.website}` : ''}`
    ),
    '',
  );

  return sections.join('\n');
}

/** Build Schema.org JSON-LD graph injected into server-rendered HTML for non-JS AI crawlers. */
export function buildServerJsonLd(origin: string, products: PublicProductRecord[]) {
  const productNodes = products.map((p) => {
    const url = productCanonicalUrl(origin, p.id);
    const imageUrl = absUrl(origin, p.image);
    const inStock = p.inStock !== false;
    return {
      '@type': 'Product',
      name: p.name,
      description: p.tagline,
      image: imageUrl,
      url,
      category: p.collectionLabel,
      brand: { '@type': 'Brand', name: BRAND.name },
      offers: p.variants.map((v) => ({
        '@type': 'Offer',
        name: `${p.name} — ${v.label}`,
        price: v.priceInr,
        priceCurrency: 'INR',
        availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
        url,
      })),
    };
  });

  const researchImages = RESEARCH_PHOTO_CATALOG.map((img) => ({
    '@type': 'ImageObject',
    contentUrl: absUrl(origin, img.path),
    url: absUrl(origin, img.path),
    name: img.image_title,
    caption: img.image_caption,
    description: img.alt_text,
    width: img.image_width,
    height: img.image_height,
    encodingFormat: 'image/jpeg',
  }));

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        name: BRAND.name,
        url: `${origin}/`,
        logo: absUrl(origin, '/og-hero.jpg'),
        description:
          'Kerala botanical house and agricultural research publication covering turmeric, authenticated black turmeric KH-2, processing, and natural culinary spices.',
        address: {
          '@type': 'PostalAddress',
          addressRegion: 'Kerala',
          addressCountry: 'IN',
        },
      },
      {
        '@type': 'WebSite',
        name: BRAND.name,
        url: `${origin}/`,
        inLanguage: 'en-IN',
      },
      {
        '@type': 'Dataset',
        name: `${REPORT_DATA.meta.displayTitle} (Version ${REPORT_DATA.meta.version})`,
        description: REPORT_DATA.meta.subtitle,
        url: `${origin}/research/`,
        version: REPORT_DATA.meta.version,
        dateModified: REPORT_DATA.meta.preparedDate,
        creator: { '@type': 'Organization', name: BRAND.name },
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
      ...researchImages,
      {
        '@type': 'ItemList',
        name: 'Prakriti Spices Product Catalog',
        numberOfItems: productNodes.length,
        itemListElement: productNodes.map((node, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          item: node,
        })),
      },
    ],
  };
}

/** Generate clean HTML <noscript> summary for non-JS crawlers scraping the initial HTML response. */
export function buildServerNoscriptSummary(origin: string, products: PublicProductRecord[]): string {
  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const rows = products
    .map((p) => {
      const prices = p.variants.map((v) => `${esc(v.label)} ₹${v.priceInr}`).join(', ');
      return `<li><a href="${esc(productCanonicalUrl(origin, p.id))}">${esc(p.name)}</a> (${esc(
        p.botanicalName
      )}) — ${prices}</li>`;
    })
    .join('');

  return `<noscript><main><h1>${esc(BRAND.name)} — Kerala Turmeric &amp; Black Turmeric KH-2 Research</h1><p>${esc(
    BRAND.tagline
  )} Explore turmeric powder, rare black turmeric (Curcuma caesia Roxb., Jor Lab KH-2, INGR 21159), Kerala whole spices, and our Version ${esc(
    REPORT_DATA.meta.version
  )} soil vs. soilless feasibility study.</p><section><h2>Storefront Products (INR)</h2><ul>${rows}</ul></section><section><h2>Version 6.0 Research Benchmarks</h2><ul><li>Normal Turmeric (IISR Prathibha, soil benchmark): 39.12 t/ha (15.83 t/acre) fresh, 18.50% dry recovery, 2.93 t/acre dry output.</li><li>Black Turmeric Jor Lab KH-2 (INGR 21159, genotype-specific, CSIR-NEIST Genes 2022): 26.23 t/ha (10.61 t/acre) fresh, 25.92% dry recovery, 2.75 t/acre dry output, 0.80% essential oil.</li><li>Multilocation trial mean (separate from KH-2): 19.85 t/ha (8.03 t/acre) fresh, 20.42% dry recovery, 1.64 t/acre dry output.</li><li>Antalya 2025 soilless study (75% cocopeat + 25% perlite): 0.8267 kg/plant fresh (16.73 t/acre arithmetic extrapolation only).</li><li>Kerala DES 2023–24 soil benchmarks: All-Kerala Cost A ₹64,545, Cost B ₹68,740, Cost C ₹483,090 per acre.</li></ul></section><nav><a href="${esc(
    origin
  )}/llms.txt">AI Directory (llms.txt)</a> | <a href="${esc(
    origin
  )}/llms-full.txt">Full Knowledge Digest</a> | <a href="${esc(
    origin
  )}/api/public/catalog.json">Catalog JSON</a> | <a href="${esc(
    origin
  )}/api/public/research.json">Research JSON</a> | <a href="${esc(
    origin
  )}/api/public/images.json">Images JSON</a></nav></main></noscript>`;
}

/** Escape JSON safely for inline <script type="application/ld+json"> injection. */
export function safeJsonForScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
