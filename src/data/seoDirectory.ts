import { IMAGES, ProductItem } from './prakritiCatalog';

export type DataStatus =
  | 'Published research'
  | 'Calculated estimate'
  | 'Trial & evaluation'
  | 'Authentication required'
  | 'Product identity requires verification'
  | 'Supplier quote required';

export interface VarietyEntry {
  slug: string;
  name: string;
  botanicalName: string;
  origin: string;
  dataStatus: DataStatus;
  summary: string;
  specs: { label: string; value: string }[];
  applications: string[];
  advantages: string[];
  limitations: string[];
  seoTitle: string;
  metaDescription: string;
  image: string;
  imageAlt: string;
}

export interface MachineryEntry {
  slug: string;
  name: string;
  category: string;
  dataStatus: DataStatus;
  summary: string;
  specs: { label: string; value: string }[];
  applications: string[];
  advantages: string[];
  limitations: string[];
  seoTitle: string;
  metaDescription: string;
}

export interface InputMaterialEntry {
  slug: string;
  name: string;
  category: string;
  dataStatus: DataStatus;
  summary: string;
  specs: { label: string; value: string }[];
  applications: string[];
  advantages: string[];
  limitations: string[];
  seoTitle: string;
  metaDescription: string;
}

export interface SpecialSeoProduct {
  slug: string;
  name: string;
  category: string;
  dataStatus: DataStatus;
  summary: string;
  reference?: string;
  specs: { label: string; value: string }[];
  applications: string[];
  limitations: string[];
  seoTitle: string;
  metaDescription: string;
  image: string;
  imageAlt: string;
}

export interface PillarPageEntry {
  path: string;
  kicker: string;
  title: string;
  seoTitle: string;
  metaDescription: string;
  lead: string;
  sections: { heading: string; body: string; bullets?: string[] }[];
  relatedLinks: { label: string; path: string }[];
}

export const LAST_VERIFIED_DATE = '30 December 2026';

/** Clean SEO slug mapping for every storefront product */
export function getProductSlug(product: ProductItem): string {
  const map: Record<string, string> = {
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
  return map[product.id] ?? product.id;
}

/** Special SEO product records flagged in the user's configuration (no invented pricing/offers) */
export const SPECIAL_SEO_PRODUCTS: SpecialSeoProduct[] = [
  {
    slug: 'turmeric-malabar-tea',
    name: 'Turmeric Malabar Tea',
    category: 'Turmeric Tea',
    dataStatus: 'Product identity requires verification',
    summary:
      'Reference listing reserved for Turmeric Malabar Tea. Commercial formula, official product identity, supplier confirmation, and verified pricing are pending before any retail listing goes live.',
    specs: [
      { label: 'Category', value: 'Turmeric tea / herbal infusion' },
      { label: 'Verification Status', value: 'Product identity requires verification' },
      { label: 'Pricing & Stock', value: 'Not published — pending verification' },
      { label: 'Last Reviewed', value: LAST_VERIFIED_DATE },
    ],
    applications: ['Everyday warm herbal beverage concept', 'Specialty tea evaluation'],
    limitations: [
      'Official brand specification sheet not yet verified.',
      'No commercial price, rating, or supplier claim published.',
    ],
    seoTitle: 'Turmeric Malabar Tea | Product Information',
    metaDescription:
      'Product reference page for Turmeric Malabar Tea in Kerala, India. Current verification status, ingredient scope, and research notes without unverified claims.',
    image: IMAGES.cardInfusion,
    imageAlt: 'Fluted glass teacup holding warm amber turmeric and spice infusion on warm cream',
  },
];

export const VARIETY_DIRECTORY: VarietyEntry[] = [
  {
    slug: 'iisr-prathibha',
    name: 'IISR Prathibha',
    botanicalName: 'Curcuma longa L.',
    origin: 'ICAR-Indian Institute of Spices Research, Kozhikode, Kerala',
    dataStatus: 'Published research',
    summary:
      'Widely referenced high-yielding turmeric variety bred in Kerala. Serves as the primary conventional baseline in our Version 6.0 feasibility study.',
    specs: [
      { label: 'Fresh Yield Benchmark', value: '39.12 t/ha (published benchmark)' },
      { label: 'Dry Recovery', value: '18.5% (calculated dry: 7.24 t/ha)' },
      { label: 'Acre Equivalent (Fresh)', value: '~15,826 kg/acre (calculated estimate)' },
      { label: 'Acre Equivalent (Dry)', value: '~2,928 kg/acre (calculated estimate)' },
    ],
    applications: ['Everyday culinary turmeric powder', 'Commercial soil farming', 'Cured dry fingers'],
    advantages: ['Established Kerala agronomic reference', 'Strong dry-recovery baseline', 'Well-documented seed sourcing'],
    limitations: ['Requires raised-bed drainage during heavy monsoons', 'Sensitive to waterlogging and rhizome rot'],
    seoTitle: 'IISR Prathibha Turmeric Variety | Research & Yield',
    metaDescription:
      'Explore IISR Prathibha turmeric yield benchmarks, dry recovery rate, Kerala cultivation profile, and commercial processing suitability.',
    image: IMAGES.cardHaridra,
    imageAlt: 'Golden IISR Prathibha style turmeric powder and fresh Curcuma longa fingers',
  },
  {
    slug: 'iisr-prabha',
    name: 'IISR Prabha',
    botanicalName: 'Curcuma longa L.',
    origin: 'ICAR-IISR, Kozhikode, Kerala',
    dataStatus: 'Published research',
    summary:
      'Improved Indian turmeric cultivar recognized for reliable culinary colour and adaptability in South Indian growing zones.',
    specs: [
      { label: 'Species', value: 'Curcuma longa L.' },
      { label: 'Primary Region', value: 'Kerala & South India' },
      { label: 'Yield / Curcumin', value: 'Verify against latest ICAR-IISR lot sheet' },
      { label: 'Last Reviewed', value: LAST_VERIFIED_DATE },
    ],
    applications: ['Whole dried fingers', 'Domestic spice milling'],
    advantages: ['Adapted to tropical humid conditions', 'Institutional breeding pedigree'],
    limitations: ['Field results depend heavily on drainage and seed rhizome health'],
    seoTitle: 'IISR Prabha Turmeric Variety | Kerala Profile',
    metaDescription:
      'Research overview of IISR Prabha turmeric variety, regional suitability in Kerala, and practical cultivation considerations.',
    image: IMAGES.cardHaridra,
    imageAlt: 'Dried golden Curcuma longa turmeric roots beside wooden bowl of milled powder',
  },
  {
    slug: 'iisr-pragati',
    name: 'IISR Pragati',
    botanicalName: 'Curcuma longa L.',
    origin: 'ICAR-IISR, Kozhikode, Kerala',
    dataStatus: 'Published research',
    summary:
      'Short-duration turmeric variety evaluated for flexible harvest scheduling and consistent bright yellow colour under good agronomic care.',
    specs: [
      { label: 'Species', value: 'Curcuma longa L.' },
      { label: 'Cycle Focus', value: 'Short-duration cultivar class' },
      { label: 'Commercial Validation', value: 'Local soil pilot recommended before scaling' },
      { label: 'Last Reviewed', value: LAST_VERIFIED_DATE },
    ],
    applications: ['Fresh harvest cycles', 'Regional culinary turmeric'],
    advantages: ['Shorter field window helps crop rotation planning', 'Developed for Indian agro-climates'],
    limitations: ['Exact Kerala dry recovery must be verified per season and lot'],
    seoTitle: 'IISR Pragati Turmeric Variety | Cultivation Notes',
    metaDescription:
      'Technical summary of IISR Pragati short-duration turmeric variety, potential crop-rotation role, and verification requirements.',
    image: IMAGES.cardHaridra,
    imageAlt: 'Bright yellow turmeric powder representing IISR Pragati culinary spice profile',
  },
  {
    slug: 'lakadong-turmeric',
    name: 'Lakadong Turmeric',
    botanicalName: 'Curcuma longa L.',
    origin: 'Jaintia Hills, Meghalaya, India',
    dataStatus: 'Published research',
    summary:
      'High-curcumin heritage turmeric from Meghalaya prized for deep golden-orange colour. Evaluated as a quality reference rather than assumed identical in Kerala soils.',
    specs: [
      { label: 'Origin Belt', value: 'Meghalaya (distinct climate & elevation)' },
      { label: 'Market Position', value: 'Specialty high-curcumin culinary reference' },
      { label: 'Curcumin Verification', value: 'Requires batch HPLC testing before claims' },
      { label: 'Last Reviewed', value: LAST_VERIFIED_DATE },
    ],
    applications: ['Specialty spice tins', 'Golden herbal blends'],
    advantages: ['Strong brand recognition in premium culinary markets', 'Deep natural pigment'],
    limitations: ['Curcumin % drops if shifted outside native climate without trials', 'Authentic origin tracing essential'],
    seoTitle: 'Lakadong Turmeric | Origin & Quality Notes',
    metaDescription:
      'Research notes on Lakadong turmeric origin, specialty market positioning, and why lab testing matters before quoting curcumin percentages.',
    image: IMAGES.cardHaridra,
    imageAlt: 'Deep golden Lakadong turmeric reference powder in carved wooden bowl',
  },
  {
    slug: 'alleppey-supreme',
    name: 'Alleppey Supreme',
    botanicalName: 'Curcuma longa L.',
    origin: 'Kerala, India (ICAR-IISR release)',
    dataStatus: 'Published research',
    summary:
      'Kerala-developed turmeric variety recognized internationally for rich orange-yellow colour and strong export trade identity.',
    specs: [
      { label: 'Species', value: 'Curcuma longa L.' },
      { label: 'Trade Focus', value: 'Export & value-added colour benchmark' },
      { label: 'Suitability', value: 'Well-drained Kerala raised beds' },
      { label: 'Last Reviewed', value: LAST_VERIFIED_DATE },
    ],
    applications: ['Export-grade turmeric powder', 'Culinary spice blends'],
    advantages: ['Deep orange-yellow flesh', 'Strong Kerala provenance story'],
    limitations: ['Needs documented seed source and moisture control during drying'],
    seoTitle: 'Alleppey Supreme Turmeric | Kerala Variety Guide',
    metaDescription:
      'Overview of Alleppey Supreme turmeric variety, Kerala provenance, colour characteristics, and cultivation essentials.',
    image: IMAGES.cardHaridra,
    imageAlt: 'Warm amber turmeric representing Alleppey Supreme spice trade heritage',
  },
  {
    slug: 'salem-turmeric',
    name: 'Salem Turmeric',
    botanicalName: 'Curcuma longa L.',
    origin: 'Tamil Nadu, India',
    dataStatus: 'Published research',
    summary:
      'Popular Indian commercial turmeric cultivar; also the variety referenced in the published CV Hydro grow-bag case study (9 months).',
    specs: [
      { label: 'Case Study Reference', value: '8.17 kg fresh/bag · 5.91% curcumin (private report)' },
      { label: 'Reported Cycle', value: '9 months (CV Hydro private case study)' },
      { label: 'Data Caveat', value: 'Not independently replicated proof of commercial yield' },
      { label: 'Last Reviewed', value: LAST_VERIFIED_DATE },
    ],
    applications: ['Commercial spice trade', 'Grow-bag comparative trials'],
    advantages: ['Familiar benchmark across Indian spice markets', 'Referenced in soilless media case studies'],
    limitations: ['Private case study figures should not be copied as guaranteed projections'],
    seoTitle: 'Salem Turmeric Variety | Grow-Bag & Trade Notes',
    metaDescription:
      'Salem turmeric overview including market context and transparent interpretation of the published CV Hydro grow-bag case study.',
    image: IMAGES.cardHaridra,
    imageAlt: 'Carved wooden bowl of milled golden Salem turmeric beside whole fingers',
  },
  {
    slug: 'black-turmeric-kh2',
    name: 'Black Turmeric KH-2',
    botanicalName: 'Curcuma caesia Roxb.',
    origin: 'Reference genotype Jor Lab KH-2 (INGR 21159)',
    dataStatus: 'Authentication required',
    summary:
      'Distinct aromatic species with a smoky slate-indigo interior. Our Version 6.0 study strictly separates KH-2 from black ginger or dyed turmeric and stresses written botanical authentication.',
    specs: [
      { label: 'Reference Accession', value: 'Jor Lab KH-2 (INGR 21159)' },
      { label: 'KH-2 Fresh Yield (genotype)', value: '10.61 t/acre (26.23 t/ha source)' },
      { label: 'KH-2 Dry Recovery & Output', value: '25.92% (2.75 t/acre calculated dry)' },
      { label: 'Essential Oil (KH-2)', value: '0.80% (published genotype figure)' },
      { label: 'Multilocation Trial Mean (separate)', value: '8.03 t/acre · 20.42% dry · 1.64 t/acre' },
    ],
    applications: ['Small-batch botanical powder', 'Dried slices for specialty infusions', 'Aromatic trial lots'],
    advantages: ['Unique camphor-earthy aroma & indigo cross-section', 'High specialty-market curiosity'],
    limitations: [
      'Supplier authentication & botanical verification mandatory',
      'Much smaller validated market liquidity than ordinary turmeric',
      'Must never be sold with unverified medical claims',
    ],
    seoTitle: 'Black Turmeric KH-2 | Variety Research & Auth',
    metaDescription:
      'Research guide to Black Turmeric Jor Lab KH-2 (INGR 21159): corrected v6.0 genotype yield (10.61 t/acre fresh, 2.75 t/acre dry, 0.80% oil), separate trial mean, and authentication checks.',
    image: IMAGES.cardKali,
    imageAlt: 'Black turmeric KH-2 powder and sliced Curcuma caesia rhizome revealing deep blue-slate interior',
  },
];

export const MACHINERY_DIRECTORY: MachineryEntry[] = [
  {
    slug: 'turmeric-washing-machine',
    name: 'Turmeric Washing Machine',
    category: 'Pre-Processing Equipment',
    dataStatus: 'Supplier quote required',
    summary: 'Removes soil, root hairs, and surface dust from freshly harvested turmeric rhizomes prior to curing, slicing, or drying.',
    specs: [
      { label: 'Stage', value: 'Post-harvest cleaning' },
      { label: 'Material Requirement', value: 'Food-grade stainless contact surfaces recommended' },
      { label: 'Price / Capacity', value: 'Supplier quote required — not estimated' },
      { label: 'Last Reviewed', value: LAST_VERIFIED_DATE },
    ],
    applications: ['Soil-grown rhizome washing', 'Pre-slicing hygiene preparation'],
    advantages: ['Cuts manual washing labour', 'Reduces grit carried into grinders'],
    limitations: ['Uses significant clean water; wastewater drainage required'],
    seoTitle: 'Turmeric Washing Machine | Processing Reference',
    metaDescription: 'Role, selection factors, advantages, and limitations of a turmeric washing machine for small-batch processing units in Kerala.',
  },
  {
    slug: 'turmeric-slicing-machine',
    name: 'Turmeric Slicing Machine',
    category: 'Pre-Processing Equipment',
    dataStatus: 'Supplier quote required',
    summary: 'Produces uniform thin slices of fresh turmeric or black turmeric so moisture leaves evenly during tray or solar drying.',
    specs: [
      { label: 'Stage', value: 'Pre-drying preparation' },
      { label: 'Key Spec to Check', value: 'Slice thickness uniformity & blade grade' },
      { label: 'Price / Capacity', value: 'Supplier quote required — not estimated' },
    ],
    applications: ['Dried infusion cuts', 'Faster drying before milling'],
    advantages: ['Consistent slice thickness prevents uneven wet spots', 'Shortens drying time'],
    limitations: ['Requires regular cleaning to avoid cross-contamination between varieties'],
    seoTitle: 'Turmeric Slicing Machine | Processing Reference',
    metaDescription: 'Why uniform slicing speeds turmeric drying, blade hygiene considerations, and quote checklist for commercial processors.',
  },
  {
    slug: 'turmeric-tray-dryer',
    name: 'Turmeric Tray Dryer',
    category: 'Drying Equipment',
    dataStatus: 'Supplier quote required',
    summary: 'Enclosed warm-air cabinet enabling controlled, weather-independent drying of sliced turmeric during humid Kerala monsoons.',
    specs: [
      { label: 'Stage', value: 'Controlled dehydration' },
      { label: 'Key Metric', value: 'Target safe moisture level verified by meter' },
      { label: 'Price / Capacity', value: 'Supplier quote required — not estimated' },
    ],
    applications: ['Monsoon-season drying', 'Colour-sensitive black turmeric slices'],
    advantages: ['Protects slices from dust, insects, and rain', 'Consistent airflow & temperature'],
    limitations: ['Electricity/heating operating cost', 'High heat can dull volatile aromas'],
    seoTitle: 'Turmeric Tray Dryer | Controlled Drying Guide',
    metaDescription: 'Technical overview of electric/hot-air turmeric tray dryers for hygienic moisture control in humid Kerala climates.',
  },
  {
    slug: 'solar-turmeric-dryer',
    name: 'Solar Turmeric Dryer',
    category: 'Drying Equipment',
    dataStatus: 'Supplier quote required',
    summary: 'Covered solar-assisted chamber protecting drying rhizomes from rain, birds, and dust while keeping power bills lower.',
    specs: [
      { label: 'Stage', value: 'Low-energy dehydration' },
      { label: 'Best Fit', value: 'Sunny dry-season harvests & hybrid backup' },
      { label: 'Price / Capacity', value: 'Supplier quote required — not estimated' },
    ],
    applications: ['Small farm value addition', 'Pre-drying before finishing tray dryer'],
    advantages: ['Lower electricity demand', 'Cleaner than open ground mats'],
    limitations: ['Slower during cloudy monsoon weeks; needs hybrid airflow backup'],
    seoTitle: 'Solar Turmeric Dryer | Drying Equipment Guide',
    metaDescription: 'Practical uses, climate limits, and hygiene benefits of solar turmeric dryers for farm-level spice processing.',
  },
  {
    slug: 'turmeric-pulverizer',
    name: 'Turmeric Pulverizer',
    category: 'Milling Equipment',
    dataStatus: 'Supplier quote required',
    summary: 'Grinds dried, cured turmeric fingers or slices into fine spice powder while controlling heat buildup to protect aroma.',
    specs: [
      { label: 'Stage', value: 'Size reduction / milling' },
      { label: 'Key Spec to Check', value: 'Motor rating, cooling airflow, stainless chamber' },
      { label: 'Price / Capacity', value: 'Supplier quote required — not estimated' },
    ],
    applications: ['Small-batch Haridra powder', 'Specialty black turmeric powder'],
    advantages: ['Fresh in-house milling preserves volatile oils', 'Tight batch traceability'],
    limitations: ['Fine dust control & ear protection needed', 'Dedicated cleaning between Curcuma longa and caesia'],
    seoTitle: 'Turmeric Pulverizer | Milling Equipment Guide',
    metaDescription: 'How to evaluate a turmeric pulverizer for cool milling, hygiene, dust control, and small-batch spice processing.',
  },
  {
    slug: 'turmeric-sieving-machine',
    name: 'Turmeric Sieving Machine',
    category: 'Milling Equipment',
    dataStatus: 'Supplier quote required',
    summary: 'Separates fine finished powder from coarse oversizes so every jar has uniform mesh texture without clumping.',
    specs: [
      { label: 'Stage', value: 'Grading & texture control' },
      { label: 'Mesh Focus', value: 'Food-grade SS mesh matched to product type' },
      { label: 'Price / Capacity', value: 'Supplier quote required — not estimated' },
    ],
    applications: ['Culinary powder uniformity', 'Tea-cut dust separation'],
    advantages: ['Consistent spoon feel', 'Catches accidental coarse fragments'],
    limitations: ['Screens wear out and must be inspected for wire integrity'],
    seoTitle: 'Turmeric Sieving Machine | Quality Control Guide',
    metaDescription: 'Role of vibratory turmeric sieving machines in achieving uniform mesh texture and clean packaged spice powder.',
  },
  {
    slug: 'turmeric-packaging-machine',
    name: 'Turmeric Packaging Machine',
    category: 'Packaging Equipment',
    dataStatus: 'Supplier quote required',
    summary: 'Seals moisture-barrier pouches or jars cleanly to shield aroma-sensitive turmeric from humid air and light.',
    specs: [
      { label: 'Stage', value: 'Final sealing & packing' },
      { label: 'Priority', value: 'Airtight moisture seal & clean batch coding' },
      { label: 'Price / Capacity', value: 'Supplier quote required — not estimated' },
    ],
    applications: ['Retail pouches', 'Batch-coded spice jars'],
    advantages: ['Extends shelf aroma', 'Improves seal consistency vs. hand taping'],
    limitations: ['Maintenance of heating jaws & calibration required'],
    seoTitle: 'Turmeric Packaging Machine | Sealing Guide',
    metaDescription: 'Equipment guide for sealing turmeric powder and spice blends against Kerala monsoon humidity with clean batch labels.',
  },
  {
    slug: 'digital-weighing-machine',
    name: 'Digital Weighing Machine',
    category: 'Measurement & QA',
    dataStatus: 'Supplier quote required',
    summary: 'Calibrated digital scale essential for honest net-weight packing, dry-recovery calculation, and trial yield logging.',
    specs: [
      { label: 'Stage', value: 'Trial logging & retail net-weight check' },
      { label: 'Compliance Note', value: 'Legal metrology stamping applies to commercial sales' },
      { label: 'Price / Capacity', value: 'Supplier quote required — not estimated' },
    ],
    applications: ['80-plant trial fresh/dry weighing', 'Jar & pouch packing QA'],
    advantages: ['Prevents costly underweight/overweight drift', 'Reliable yield math'],
    limitations: ['Needs periodic calibration checks'],
    seoTitle: 'Digital Weighing Machine | Packing & Yield QA',
    metaDescription: 'Why calibrated digital scales are essential for turmeric dry-recovery calculations and compliant retail net weights.',
  },
  {
    slug: 'agricultural-moisture-meter',
    name: 'Moisture Meter',
    category: 'Laboratory & QA',
    dataStatus: 'Supplier quote required',
    summary: 'Measures residual moisture inside dried rhizomes or powders to prevent mould growth during storage and transit.',
    specs: [
      { label: 'Stage', value: 'Post-drying QA verification' },
      { label: 'Core Risk Mitigated', value: 'Mould, clumping & aflatoxin exposure' },
      { label: 'Price / Capacity', value: 'Supplier quote required — not estimated' },
    ],
    applications: ['Checking dry-slice readiness', 'Pre-storage batch log'],
    advantages: ['Replaces guesswork bending tests', 'Creates auditable batch records'],
    limitations: ['Requires calibration specifically against turmeric/spice curves'],
    seoTitle: 'Agricultural Moisture Meter | Turmeric Drying QA',
    metaDescription: 'How moisture meters protect stored turmeric powder and dried black turmeric slices from humidity and mould.',
  },
];

export const INPUT_MATERIALS_DIRECTORY: InputMaterialEntry[] = [
  {
    slug: 'cocopeat',
    name: 'Cocopeat',
    category: 'Growing Media',
    dataStatus: 'Trial & evaluation',
    summary: 'Washed coconut coir pith used as the water-holding base (70% experimental starting share) in our soilless turmeric trials.',
    specs: [
      { label: 'Experimental Mix Share', value: '70% (starting formulation, not final standard)' },
      { label: 'Key Check', value: 'Low-EC washed grade & pH verification' },
      { label: 'Data Status', value: 'Trial & evaluation' },
    ],
    applications: ['Grow-bag trials', 'Protected polyhouse beds'],
    advantages: ['Light weight and good moisture holding', 'Locally abundant in Kerala'],
    limitations: ['Unwashed blocks carry excess salts that stress roots', 'Must be flushed and EC-tested'],
    seoTitle: 'Cocopeat for Turmeric Grow Bags | Media Notes',
    metaDescription: 'Why low-EC washed cocopeat forms 70% of our experimental turmeric grow-bag mix, plus salt buildup precautions.',
  },
  {
    slug: 'perlite',
    name: 'Perlite',
    category: 'Growing Media',
    dataStatus: 'Trial & evaluation',
    summary: 'Expanded volcanic mineral blended at 30% in our experimental starting mix to open air channels and accelerate drainage.',
    specs: [
      { label: 'Experimental Mix Share', value: '30% (paired with 70% cocopeat)' },
      { label: 'Primary Role', value: 'Root-zone aeration & fast drainage' },
    ],
    applications: ['Preventing compaction in grow bags', 'Monsoon drainage protection'],
    advantages: ['Inert, clean, zero soil-borne pathogens', 'Does not break down rapidly'],
    limitations: ['Adds upfront cost per bag', 'Dust mask advisable during dry mixing'],
    seoTitle: 'Perlite in Soilless Turmeric | Drainage Guide',
    metaDescription: 'How 30% perlite improves oxygen flow and prevents rhizome rot in experimental cocopeat turmeric grow bags.',
  },
  {
    slug: 'turmeric-grow-bags',
    name: 'Turmeric Grow Bags',
    category: 'Containers',
    dataStatus: 'Trial & evaluation',
    summary: 'Breathable UV-stabilised containers isolating individual plants for cleaner observation, pest barrier testing, and controlled runoff.',
    specs: [
      { label: 'Trial Allocation', value: '40 grow bags in 80-plant comparative pilot' },
      { label: 'Key Design Factor', value: 'Clear free-drain holes & raised ground clearance' },
    ],
    applications: ['Side-by-side soil vs. container trials', 'Rare black turmeric propagation'],
    advantages: ['Reduces soil-borne cross-contamination', 'Easy plant-by-plant inspection'],
    limitations: ['Higher upfront outlay than open raised beds', 'Faster salt/moisture swing than deep soil'],
    seoTitle: 'Turmeric Grow Bags | Trial Setup & Pros/Cons',
    metaDescription: 'Practical setup factors, drainage requirements, advantages, and costs of turmeric grow bags in Kerala trials.',
  },
  {
    slug: 'drip-irrigation-system',
    name: 'Drip Irrigation System',
    category: 'Irrigation Equipment',
    dataStatus: 'Trial & evaluation',
    summary: 'Delivers measured water and balanced nutrition directly to the root zone while limiting wet-foliage fungal pressure.',
    specs: [
      { label: 'Monitored Metrics', value: 'Water volume, irrigation EC, drainage runoff EC' },
      { label: 'Backup Requirement', value: 'Manual watering plan during power outages' },
    ],
    applications: ['Grow-bag rows', 'Raised-bed commercial farms'],
    advantages: ['Consistent root moisture', 'Lower water waste'],
    limitations: ['Emitter clogging requires filtration & flushing', 'Pump/timer power dependency'],
    seoTitle: 'Drip Irrigation for Turmeric | Water & EC Guide',
    metaDescription: 'How drip irrigation improves moisture consistency and EC monitoring in soil and soilless turmeric systems.',
  },
  {
    slug: 'turmeric-seed-rhizomes',
    name: 'Turmeric Seed Rhizomes',
    category: 'Planting Material',
    dataStatus: 'Authentication required',
    summary: 'Healthy, disease-free, botanically verified rhizomes are the single most decisive input for both normal and KH-2 black turmeric.',
    specs: [
      { label: 'Baseline Priority', value: 'Written variety identity + rot-free inspection' },
      { label: 'Black KH-2 Note', value: 'Authenticate Jor Lab KH-2 (INGR 21159) before purchase' },
    ],
    applications: ['Commercial soil beds', '80-plant comparative trials'],
    advantages: ['Strong uniform sprouting', 'Protects against wasting a full 7–9 month cycle'],
    limitations: ['Unverified market seed risks mislabelled species or latent rot'],
    seoTitle: 'Turmeric Seed Rhizomes | Selection & Auth',
    metaDescription: 'How to select disease-free turmeric seed rhizomes and authenticate rare black turmeric KH-2 planting material.',
  },
];

export const PILLAR_PAGES: PillarPageEntry[] = [
  {
    path: '/turmeric-farming/',
    kicker: 'Pillar Guide · Cultivation',
    title: 'Turmeric Farming in Kerala',
    seoTitle: 'Turmeric Farming in Kerala | Cultivation Guide',
    metaDescription: 'Practical guide to turmeric farming in Kerala: raised-bed drainage, seed rhizome selection, spacing, monsoon care, harvesting, and drying.',
    lead: 'Successful Kerala turmeric farming rests on raised-bed drainage against monsoon waterlogging, healthy verified seed rhizomes, organic mulching, and disciplined 7–8 month crop records.',
    sections: [
      {
        heading: 'Core Field Foundations',
        body: 'In high-rainfall Kerala regions, drainage is the difference between a healthy harvest and rhizome rot. Beds should be raised with clear surface trenches before planting.',
        bullets: [
          'Verify seed rhizome health and variety identity prior to purchase.',
          'Space plants cleanly for airflow, weeding, and inspection (theoretical 60 cm grid allows pathways/borders).',
          'Log water, labour, seed, manure, and drying costs separately per plot.',
        ],
      },
      {
        heading: 'From Harvest to Safe Storage',
        body: 'Dig carefully to reduce cut damage, wash thoroughly, cure or slice uniformly, and verify final moisture with a calibrated meter before sealing against monsoon humidity.',
      },
    ],
    relatedLinks: [
      { label: 'Turmeric Varieties', path: '/turmeric-varieties/' },
      { label: 'Grow-Bag Farming', path: '/turmeric-grow-bag-farming/' },
      { label: 'Processing Guide', path: '/turmeric-processing/' },
      { label: 'Full 29-Chapter Report', path: '/research/' },
    ],
  },
  {
    path: '/black-turmeric-farming/',
    kicker: 'Pillar Guide · Specialty Crop',
    title: 'Black Turmeric Farming (Jor Lab KH-2)',
    seoTitle: 'Black Turmeric Farming KH-2 | Research Guide',
    metaDescription: 'Honest guide to Curcuma caesia black turmeric farming in India: Jor Lab KH-2 authentication, yield trial means, dry recovery, and market caveats.',
    lead: 'Black turmeric (Curcuma caesia Roxb.) is a distinct aromatic species—not dark Curcuma longa or black ginger. Commercial planning begins with written botanical authentication.',
    sections: [
      {
        heading: 'Published Trial Benchmarks vs. Reality',
        body: 'Our feasibility archive references Jor Lab KH-2 (INGR 21159) trial mean figures: 19.85 t/ha fresh yield and 20.42% dry recovery (~4.05 t/ha dry). Literature notes essential oil around 0.61%.',
        bullets: [
          'Never buy planting material without written accession/species proof.',
          'Start with a replicated pilot (like 20 soil vs. 20 grow-bag plants) before large outlays.',
          'Avoid unverified medicinal or disease-cure claims when marketing finished spice cuts.',
        ],
      },
    ],
    relatedLinks: [
      { label: 'Black Turmeric KH-2 Variety', path: '/turmeric-varieties/black-turmeric-kh2/' },
      { label: 'Soilless Hydroponics', path: '/turmeric-hydroponic-farming/' },
      { label: 'Profitability Overview', path: '/turmeric-farming-profitability/' },
    ],
  },
  {
    path: '/cultivation-methods/',
    kicker: 'Pillar Guide · Systems',
    title: 'Soil, Grow-Bag & Soilless Cultivation Methods',
    seoTitle: 'Turmeric Cultivation Methods | Soil vs Soilless',
    metaDescription: 'Compare conventional raised-bed soil farming, grow bags, and experimental cocopeat-perlite hydroponic turmeric systems honestly.',
    lead: 'Each cultivation method carries distinct cost, pest-prevention, heavy-metal risk, and management trade-offs. We compare them side by side rather than assuming one wins everywhere.',
    sections: [
      {
        heading: 'Three Paths Compared',
        body: 'Conventional soil stays the commercial baseline for core everyday spices, while protected grow bags and soilless media form our clean-cultivation R&D highlight.',
        bullets: [
          'Conventional soil: lower upfront cost, natural buffering, higher monsoon drainage risk.',
          'Grow bags: isolated roots, cleaner inspection, higher media & container expense.',
          'Soilless / hydroponic: active pH/EC controller precision, lower contamination/pest risk, electricity & lab-test discipline.',
        ],
      },
    ],
    relatedLinks: [
      { label: 'Hydroponic Turmeric Guide', path: '/turmeric-hydroponic-farming/' },
      { label: 'Grow-Bag Guide', path: '/turmeric-grow-bag-farming/' },
      { label: 'Cocopeat Input Notes', path: '/agricultural-inputs/cocopeat/' },
    ],
  },
  {
    path: '/turmeric-hydroponic-farming/',
    kicker: 'Highlight · Controlled Growing',
    title: 'Soilless & Hydroponic Turmeric Farming',
    seoTitle: 'Turmeric Hydroponic Farming | Safety & Trade-Offs',
    metaDescription: 'How soilless and hydroponic turmeric systems improve pest prevention, pH/EC control, and heavy-metal risk reduction—plus honest challenges.',
    lead: 'Protected soilless trials let growers guide moisture, pH, EC, and airflow directly—reducing soil-borne rot, open-field pests, and legacy heavy-metal exposure paths.',
    sections: [
      {
        heading: 'Quality, Pest Prevention & Heavy-Metal Awareness',
        body: 'Clean washed substrates (such as 70% cocopeat / 30% perlite) paired with monitored water keep roots above field runoff and weeds. Batch lab testing remains essential before publishing residue-free claims.',
      },
      {
        heading: 'Real Operational Hurdles',
        body: 'Higher setup investment, electricity/pump dependency, runoff EC salt monitoring, and substrate replacement between cycles require careful daily discipline.',
      },
    ],
    relatedLinks: [
      { label: 'Grow-Bag Farming', path: '/turmeric-grow-bag-farming/' },
      { label: 'Perlite Media', path: '/agricultural-inputs/perlite/' },
      { label: 'Drip Irrigation', path: '/agricultural-inputs/drip-irrigation-system/' },
    ],
  },
  {
    path: '/turmeric-grow-bag-farming/',
    kicker: 'Pilot Design · 80 Plants',
    title: 'Turmeric Grow-Bag Farming & Pilot Design',
    seoTitle: 'Turmeric Grow-Bag Farming | 80-Plant Pilot',
    metaDescription: 'Structured 80-plant turmeric grow-bag pilot comparing normal and KH-2 black turmeric in soil vs. cocopeat-perlite grow bags.',
    lead: 'Before scaling commercial spend, complete at least one full crop cycle comparing matched seed rhizomes side by side in soil beds and grow bags.',
    sections: [
      {
        heading: 'Four Matched Groups (20 Plants Each)',
        body: 'Every group shares planting dates, comparable environment, separate labels, and identical moisture-verified drying records.',
        bullets: [
          '20 Normal Turmeric — Soil control',
          '20 Normal Turmeric — Grow bag',
          '20 Black KH-2 — Soil control',
          '20 Black KH-2 — Grow bag',
        ],
      },
    ],
    relatedLinks: [
      { label: 'Turmeric Grow Bags Input', path: '/agricultural-inputs/turmeric-grow-bags/' },
      { label: 'Seed Rhizomes Guide', path: '/agricultural-inputs/turmeric-seed-rhizomes/' },
      { label: 'Open Research Report', path: '/research/' },
    ],
  },
  {
    path: '/turmeric-processing/',
    kicker: 'Pillar Guide · Value Addition',
    title: 'Turmeric Processing Workflow',
    seoTitle: 'Turmeric Processing | Washing to Packaging',
    metaDescription: 'Step-by-step small-batch turmeric processing overview: washing, slicing, tray/solar drying, cool milling, sieving, moisture QA, and sealing.',
    lead: 'Clean processing protects natural pigment, aroma, and food safety. Every stage should keep normal turmeric and black turmeric segregated to preserve botanical purity.',
    sections: [
      {
        heading: 'Core Sequence',
        body: 'Washing -> Curing / uniform slicing -> Controlled drying (verified by moisture meter) -> Cool milling -> SS sieving -> Airtight moisture-barrier packaging with batch code.',
      },
    ],
    relatedLinks: [
      { label: 'Processing Machinery', path: '/turmeric-processing-machinery/' },
      { label: 'Turmeric Powder Page', path: '/products/turmeric-powder/' },
      { label: 'Moisture Meter QA', path: '/machinery/agricultural-moisture-meter/' },
    ],
  },
  {
    path: '/turmeric-market-analysis/',
    kicker: 'Commercial Study · Markets',
    title: 'Turmeric Market Analysis in India',
    seoTitle: 'Turmeric Market Analysis India | Channels & Risk',
    metaDescription: 'Honest overview of wholesale, retail, D2C, and export turmeric channels in India—separating verified demand from speculative black-turmeric claims.',
    lead: 'Market planning distinguishes liquid everyday Curcuma longa demand from smaller, buyer-verified specialty markets for black turmeric KH-2.',
    sections: [
      {
        heading: 'Channel Discipline',
        body: 'Wholesale rewards dry yield and consistency; retail/D2C rewards transparent provenance, clean moisture seals, and botanical honesty. Export demands residue testing, documentation, and compliance.',
      },
    ],
    relatedLinks: [
      { label: 'Profitability Formulas', path: '/turmeric-farming-profitability/' },
      { label: 'Open Full Report', path: '/research/' },
    ],
  },
  {
    path: '/turmeric-farming-profitability/',
    kicker: 'Commercial Study · Economics',
    title: 'Turmeric Farming Profitability & Sensitivity',
    seoTitle: 'Turmeric Farming Profitability | Cost & Dry Yield',
    metaDescription: 'How turmeric profitability depends on dry recovery, real selling price, labour, drying costs, and sensitivity swings—never headline fresh yield alone.',
    lead: 'Headline fresh weight never tells the profit story. Real economics depend on dry recovery percentage, processing loss, verified selling price, and disciplined cost logging per kg.',
    sections: [
      {
        heading: 'Stress-Testing Assumptions',
        body: 'Our Version 6.0 study applies ±10% to ±30% sensitivity checks across price and operating cost before recommending commercial scale.',
      },
    ],
    relatedLinks: [
      { label: 'Open Full 29-Chapter Report', path: '/research/' },
      { label: 'Market Analysis', path: '/turmeric-market-analysis/' },
    ],
  },
  {
    path: '/research-methodology/',
    kicker: 'E-E-A-T · Data Integrity',
    title: 'Research Methodology & Data Classification',
    seoTitle: 'Research Methodology | Prakriti Spices Study',
    metaDescription: 'How Prakriti Spices separates published research, calculated estimates, trial means, supplier quotes, and unverified data across all pages.',
    lead: 'Every figure published across this site is tagged honestly by evidence type so readers never mistake a private case study or placeholder for replicated scientific proof.',
    sections: [
      {
        heading: 'Six Data Categories',
        body: 'We distinguish explicitly between:',
        bullets: [
          'Published institutional research (e.g., ICAR-IISR variety benchmarks)',
          'Calculated estimates (e.g., acre dry-weight math from published t/ha)',
          'Dated market observations',
          'Supplier quotations (pending until written quote received)',
          'Experimental results (pilot trial means)',
          'Unverified information (marked openly as requiring confirmation)',
        ],
      },
    ],
    relatedLinks: [
      { label: 'References Archive', path: '/research-and-references/' },
      { label: 'Full 29-Chapter Report', path: '/research/' },
    ],
  },
  {
    path: '/research-and-references/',
    kicker: 'Sources · Citations',
    title: 'Research & Source References',
    seoTitle: 'Turmeric Research & References | Source Archive',
    metaDescription: 'Source transparency index linking to our 29-chapter agricultural feasibility archive, ICAR-IISR variety references, and case-study notes.',
    lead: 'All variety figures, accession references (Jor Lab KH-2 / INGR 21159), and case-study caveats trace directly to Chapter 29 of the Master Report.',
    sections: [
      {
        heading: 'How to Inspect Primary Sources',
        body: 'Open the full 29-chapter report to review inline chapter citations, formulas, and Chapter 29 source URLs directly.',
      },
    ],
    relatedLinks: [
      { label: 'Open 29-Chapter Report (Ch. 29)', path: '/research/' },
      { label: 'Methodology', path: '/research-methodology/' },
    ],
  },
  {
    path: '/about/',
    kicker: 'About · Kerala Botanical House',
    title: 'About Prakriti Spices',
    seoTitle: 'About Prakriti Spices | Kerala Heritage & R&D',
    metaDescription: 'Learn about Prakriti Spices: combining Kerala spice heritage with honest agricultural research, clean growing trials, and transparent botanical sourcing.',
    lead: 'Rooted in Nature. Inspired by Tradition. Prakriti Spices blends Kerala kitchen heritage with transparent agricultural curiosity—never overstated wellness hype.',
    sections: [
      {
        heading: 'Our Guiding Principles',
        body: 'Honest botanical separation between ordinary turmeric and black turmeric, clear labels separating soil baseline farms from soilless trials, zero synthetic dyes or fillers, and openly published research.',
      },
    ],
    relatedLinks: [
      { label: 'Explore Products', path: '/products/' },
      { label: 'Research Methodology', path: '/research-methodology/' },
      { label: '29-Chapter Study', path: '/research/' },
    ],
  },
];
