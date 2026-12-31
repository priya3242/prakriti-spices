export const BRAND = {
  name: 'PRAKRITI SPICES',
  tagline: 'Rooted in Nature. Inspired by Tradition.',
  supporting: 'Traditional Ingredients. Modern Cultivation. Thoughtful Blends.',
  heroHeadline: 'Nature Has a Story. Discover Yours.',
  heroCopy:
    'Discover the richness of traditional Kerala ingredients, thoughtfully cultivated and creatively blended for modern everyday living.',
  storyEnding:
    "We didn't leave our traditions behind. We discovered new ways to bring them into tomorrow's kitchens.",
};

export const IMAGES = {
  // Seamless continuous sunlit Kerala hero masterpiece (WebP + responsive srcset)
  heroMasterpiece: '/src/assets/images/kerala-veranda-turmeric-herbal-infusion-hero.webp',
  // Dramatic sunbeam brass mortar macro (golden + blue-slate black turmeric + spices)
  spiceMacroHook: '/src/assets/images/turmeric-black-turmeric-kerala-spices-brass-mortar.webp',
  // Complete uniform #F3EAD7 cream studio photography set for all 6 collections
  cardHaridra: '/src/assets/images/turmeric-powder-product.webp',
  cardKali: '/src/assets/images/black-turmeric-kh2-powder-rhizome.webp',
  cardMasala: '/src/assets/images/malabar-black-pepper-kerala-spices-product.webp',
  cardInfusion: '/src/assets/images/golden-turmeric-herbal-infusion-product.webp',
  cardOil: '/src/assets/images/turmeric-essential-oil-product.webp',
  cardTriphala: '/src/assets/images/classic-triphala-blend-product.webp',
  // Panoramic olive granite mortar banner with Kerala nalukettu ink sketch
  bannerMortar: '/src/assets/images/turmeric-granite-mortar-kerala-heritage-banner.webp',
  // Lifestyle tea & whole-spice editorial photography
  infusions: '/src/assets/images/black-turmeric-spice-tea-infusion.webp',
  keralaBowls: '/src/assets/images/kerala-whole-spices-traditional-bowls.webp',
  // Custom full-frame 16:9 hand-inked & watercolor story illustrations (no text, no cropping)
  story01: '/src/assets/images/turmeric-kitchen-heritage-story-scene-01.webp',
  story02: '/src/assets/images/turmeric-grow-bag-hydroponic-polyhouse-story-scene-02.webp',
  story03: '/src/assets/images/turmeric-soilless-trial-monsoon-story-scene-03.webp',
  story04: '/src/assets/images/black-turmeric-curcuma-caesia-discovery-story-scene-04.webp',
  story05: '/src/assets/images/turmeric-spices-farm-to-table-story-scene-05.webp',
  story06: '/src/assets/images/turmeric-infusion-kerala-veranda-story-scene-06.webp',
} as const;

export type CollectionId =
  | 'all'
  | 'haridra'
  | 'kali'
  | 'masala'
  | 'infusions'
  | 'botanicals'
  | 'blends';

export interface CollectionMeta {
  id: Exclude<CollectionId, 'all'>;
  name: string;
  shortName: string;
  ribbonLabel: string;
  description: string;
  image: string;
}

export const COLLECTIONS: CollectionMeta[] = [
  {
    id: 'haridra',
    name: 'PRAKRITI HARIDRA',
    shortName: 'Haridra',
    ribbonLabel: 'Turmeric Powder',
    description: 'Traditional golden turmeric powders milled in small batches from cured rhizomes.',
    image: IMAGES.cardHaridra,
  },
  {
    id: 'kali',
    name: 'PRAKRITI KALI',
    shortName: 'Kali',
    ribbonLabel: 'Black Turmeric',
    description: 'Rare black turmeric rhizome cuts and botanical powders prepared with batch identity records.',
    image: IMAGES.cardKali,
  },
  {
    id: 'masala',
    name: 'PRAKRITI MASALA',
    shortName: 'Masala',
    ribbonLabel: 'Black Pepper & Masala',
    description: 'Kerala whole spices and thoughtfully balanced everyday cooking blends.',
    image: IMAGES.cardMasala,
  },
  {
    id: 'infusions',
    name: 'PRAKRITI INFUSIONS',
    shortName: 'Infusions',
    ribbonLabel: 'Herbal Infusions',
    description: 'Warming herbal and whole-spice steeping concepts inspired by evening verandas.',
    image: IMAGES.cardInfusion,
  },
  {
    id: 'botanicals',
    name: 'PRAKRITI BOTANICALS',
    shortName: 'Botanicals',
    ribbonLabel: 'Essential Oils',
    description: 'Aromatic essential oils and concentrated botanical preparations.',
    image: IMAGES.cardOil,
  },
  {
    id: 'blends',
    name: 'PRAKRITI BLENDS',
    shortName: 'Blends',
    ribbonLabel: 'Triphala & Blends',
    description: 'Triphala-inspired fruit combinations and pantry formulations crafted for modern kitchens.',
    image: IMAGES.cardTriphala,
  },
];

export interface ProductVariant {
  label: string;
  weight: string;
  priceInr: number;
  mrpInr?: number | null;
}

export interface ProductItem {
  id: string;
  collection: Exclude<CollectionId, 'all'>;
  collectionLabel: string;
  name: string;
  botanicalName: string;
  tagline: string;
  availabilityNote: string;
  featured?: boolean;
  inStock?: boolean;
  stockQty?: number | null;
  updatedAt?: string;
  image: string;
  imageAlt: string;
  variants: ProductVariant[];
  ingredients: string[];
  originAndSourcing: string;
  processingDetails: string;
  usage: string;
  storage: string;
  regulatoryInfo: string;
  cultivationBasis:
    | 'Soil-grown partner farms'
    | 'Small-batch trial & evaluation'
    | 'Traditional pantry formulation';
}

export const PRODUCTS: ProductItem[] = [
  {
    id: 'haridra-everyday-gold',
    collection: 'haridra',
    collectionLabel: 'PRAKRITI HARIDRA',
    name: 'Turmeric Powder',
    botanicalName: 'Curcuma longa L.',
    tagline: 'Single-origin Kerala golden turmeric, cured and stone-milled in small batches.',
    availabilityNote: 'Core collection',
    featured: true,
    image: IMAGES.cardHaridra,
    imageAlt: 'Wooden bowl overflowing with golden turmeric powder beside fresh Curcuma longa roots on warm cream',
    variants: [
      { label: '100 g jar', weight: '100 g', priceInr: 195 },
      { label: '250 g pouch', weight: '250 g', priceInr: 420 },
    ],
    ingredients: ['100% Dried & cured turmeric rhizome fingers (Curcuma longa)'],
    originAndSourcing:
      'Sourced from conventional raised-bed soil farms in Kerala. Lot traceability maintained per harvest batch; varieties evaluated include IISR Prathibha and regional lines.',
    processingDetails:
      'Cleaned, steam-cured where required for colour retention, sun-and-tray dried to low moisture, and cool-milled to retain natural aromatics.',
    usage:
      'Use in everyday curries, dal tempering, rice preparations, roasted vegetables, and warm spiced milk.',
    storage:
      'Keep tightly sealed in a cool, dry cupboard away from direct sunlight. Avoid inserting wet spoons.',
    regulatoryInfo:
      'Natural culinary spice. FSSAI compliance applies to packaged commercial batches. Not intended to diagnose, treat, cure, or prevent any disease.',
    cultivationBasis: 'Soil-grown partner farms',
  },
  {
    id: 'kali-botanical-powder',
    collection: 'kali',
    collectionLabel: 'PRAKRITI KALI',
    name: 'Black Turmeric Powder',
    botanicalName: 'Curcuma caesia Roxb.',
    tagline: 'Distinctively aromatic earthy-camphor botanical powder prepared in small documented runs.',
    availabilityNote: 'Limited batch',
    featured: true,
    image: IMAGES.cardKali,
    imageAlt: 'Wooden bowl of rich dark black turmeric powder beside dried Curcuma caesia rhizomes and slate-blue cross-section',
    variants: [
      { label: '50 g jar', weight: '50 g', priceInr: 495 },
      { label: '100 g jar', weight: '100 g', priceInr: 920 },
    ],
    ingredients: ['100% Dried black turmeric rhizome powder (Curcuma caesia Roxb.)'],
    originAndSourcing:
      'Sourced strictly with written botanical species identification. Distinguished from black ginger (Kaempferia parviflora) or dark-skinned Curcuma longa. Reference work centres on Jor Lab KH-2 (INGR 21159).',
    processingDetails:
      'Slow-dried slices milled at low heat, sieved for smooth texture, and batch-checked for moisture and visual purity.',
    usage:
      'Add sparingly (a small pinch) to warm herbal infusions, peppered broths, or experimental culinary rubs.',
    storage: 'Keep tightly sealed in a cool, dark pantry. Best used within 6–8 months of opening for aroma.',
    regulatoryInfo: 'Specialty food/botanical powder. Not a medicine or medical substitute.',
    cultivationBasis: 'Small-batch trial & evaluation',
  },
  {
    id: 'masala-tellicherry-pepper',
    collection: 'masala',
    collectionLabel: 'PRAKRITI MASALA',
    name: 'Malabar Black Pepper',
    botanicalName: 'Piper nigrum',
    tagline: 'Bold sun-dried Kerala peppercorns with warm piney heat and crisp aroma.',
    availabilityNote: 'Core collection',
    featured: true,
    image: IMAGES.cardMasala,
    imageAlt: 'Wooden bowl brimming with glossy dark Tellicherry black peppercorns beside plump green cardamom pods and cinnamon bark',
    variants: [
      { label: '100 g jar', weight: '100 g', priceInr: 295 },
      { label: '250 g pouch', weight: '250 g', priceInr: 650 },
    ],
    ingredients: ['100% Whole sun-dried Tellicherry black peppercorns (Piper nigrum)'],
    originAndSourcing:
      'Harvested from traditional Kerala spice gardens, hand-cleaned and density-graded for plump aromatic berries.',
    processingDetails: 'Sun-dried cleanly on hygienic mats, sorted by size, and packed whole to lock in piperine and volatile oils.',
    usage: 'Crack freshly into curries, rasam, soups, marinades, eggs, and spiced tea blends.',
    storage: 'Store airtight in a cool, dry place away from stove steam.',
    regulatoryInfo: 'Natural whole spice. Zero added oil, dye, or glazing agents.',
    cultivationBasis: 'Soil-grown partner farms',
  },
  {
    id: 'botanical-turmeric-oil',
    collection: 'botanicals',
    collectionLabel: 'PRAKRITI BOTANICALS',
    name: 'Essential Oil',
    botanicalName: 'Curcuma longa (Steam distilled)',
    tagline: 'Warm, woody, fresh-earth botanical essential oil bottled in amber apothecary glass.',
    availabilityNote: 'Botanical line',
    featured: true,
    image: IMAGES.cardOil,
    imageAlt: 'Unlabelled dark amber glass essential oil bottle framed by fresh green botanical leaves on warm cream',
    variants: [
      { label: '15 ml bottle', weight: '15 ml', priceInr: 590 },
      { label: '30 ml bottle', weight: '30 ml', priceInr: 1080 },
    ],
    ingredients: ['100% Pure steam-distilled turmeric rhizome essential oil (Curcuma longa)'],
    originAndSourcing:
      'Produced from cleaned dried turmeric rhizomes with lot documentation maintained prior to bottling.',
    processingDetails: 'Steam distillation without synthetic solvents; naturally settled and filtered.',
    usage:
      'For aromatic diffusion or diluted external use only. Always dilute in a carrier oil before skin contact.',
    storage: 'Keep upright, tightly capped, and stored away from light and heat.',
    regulatoryInfo:
      'Botanical aromatic oil — not for internal ingestion without professional guidance.',
    cultivationBasis: 'Small-batch trial & evaluation',
  },
  {
    id: 'haridra-high-curcumin',
    collection: 'haridra',
    collectionLabel: 'PRAKRITI HARIDRA',
    name: 'Select Finger Turmeric',
    botanicalName: 'Curcuma longa (Select variety)',
    tagline: 'Deep amber turmeric milled exclusively from mature primary fingers.',
    availabilityNote: 'Seasonal lot',
    image: IMAGES.cardHaridra,
    imageAlt: 'Rich amber turmeric powder in wooden bowl with fresh turmeric fingers',
    variants: [
      { label: '100 g tin', weight: '100 g', priceInr: 265 },
      { label: '200 g refill', weight: '200 g', priceInr: 480 },
    ],
    ingredients: ['100% Mature finger turmeric (Curcuma longa)'],
    originAndSourcing:
      'Harvested once per 7–8 month crop cycle from drained soil plots with batch moisture verification.',
    processingDetails: 'Washed, gently cured, dried under ventilated airflow, graded, and fine-sieved.',
    usage: 'Ideal for culinary pastes, pickles, golden lattes, and dishes needing layered spice warmth.',
    storage: 'Store airtight at ambient room temperature in dry conditions.',
    regulatoryInfo: 'Culinary food ingredient compliant with Indian food safety guidelines.',
    cultivationBasis: 'Soil-grown partner farms',
  },
  {
    id: 'kali-sliced-rhizome',
    collection: 'kali',
    collectionLabel: 'PRAKRITI KALI',
    name: 'Dried Black Turmeric Slices',
    botanicalName: 'Curcuma caesia Roxb.',
    tagline: 'Camphoraceous, smoky slate-blue rhizome cuts dried slowly for botanical depth.',
    availabilityNote: 'Research lot',
    image: IMAGES.cardKali,
    imageAlt: 'Dried black turmeric rhizome cuts showing slate-indigo interior beside wooden bowl',
    variants: [
      { label: '50 g jar', weight: '50 g', priceInr: 440 },
      { label: '100 g pouch', weight: '100 g', priceInr: 820 },
    ],
    ingredients: ['100% Whole-sliced dried black turmeric rhizome (Curcuma caesia Roxb.)'],
    originAndSourcing:
      'Botanical identity documented separately from ordinary turmeric. Reference research focuses on authenticated Jor Lab KH-2 (INGR 21159).',
    processingDetails: 'Washed, thinly sliced, gently tray-dried under controlled airflow.',
    usage: 'Steep 2–3 thin slices in hot water with cardamom or dry ginger, or grind fresh.',
    storage: 'Store in dark, airtight glass containers away from moisture.',
    regulatoryInfo: 'Specialty botanical culinary ingredient. No therapeutic claims are made.',
    cultivationBasis: 'Small-batch trial & evaluation',
  },
  {
    id: 'masala-kerala-kitchen',
    collection: 'masala',
    collectionLabel: 'PRAKRITI MASALA',
    name: 'Signature Kerala Masala',
    botanicalName: 'Piper nigrum · Elettaria cardamomum & whole spices',
    tagline: 'Slow-roasted pepper, green cardamom, cinnamon bark, star anise, and dry ginger.',
    availabilityNote: 'Core collection',
    image: IMAGES.spiceMacroHook,
    imageAlt: 'Sunlit antique brass mortar overflowing with golden turmeric, blue-slate sliced black turmeric, peppercorns, green cardamom, and cinnamon bark',
    variants: [
      { label: '100 g jar', weight: '100 g', priceInr: 280 },
      { label: '250 g pouch', weight: '250 g', priceInr: 620 },
    ],
    ingredients: [
      'Tellicherry black pepper',
      'Green cardamom',
      'Dried ginger',
      'Cinnamon bark',
      'Star anise',
      'Cloves & roasted coriander',
    ],
    originAndSourcing: 'Whole spices gathered across traditional Kerala growing belts.',
    processingDetails: 'Individually dry-roasted in small pans, cooled, and coarsely stone-ground.',
    usage: 'Finish vegetable stews, slow-cooked gravies, lentils, or traditional Kerala curries.',
    storage: 'Store sealed away from stove steam and direct sunlight.',
    regulatoryInfo: 'Natural blended spice mix. Zero artificial colours or fillers.',
    cultivationBasis: 'Soil-grown partner farms',
  },
  {
    id: 'infusion-golden-veranda',
    collection: 'infusions',
    collectionLabel: 'PRAKRITI INFUSIONS',
    name: 'Golden Turmeric Infusion',
    botanicalName: 'Curcuma longa · Elettaria cardamomum · Piper nigrum',
    tagline: 'Caffeine-free whole-slice infusion with bright cardamom and a soft pepper finish.',
    availabilityNote: 'Core collection',
    image: IMAGES.cardInfusion,
    imageAlt: 'Fluted glass teacup holding warm amber turmeric and spice herbal infusion beside dried slices and green cardamom on warm cream',
    variants: [
      { label: '60 g loose tin', weight: '60 g', priceInr: 320 },
      { label: '120 g refill', weight: '120 g', priceInr: 580 },
    ],
    ingredients: ['Dried turmeric slices', 'Cracked green cardamom', 'Crushed black pepper', 'Dried ginger flakes'],
    originAndSourcing: 'Whole visible spice cuts so every cup brews clear amber liquor.',
    processingDetails: 'Dehydrated whole ingredients gently cracked just prior to packing.',
    usage: 'Steep 1 tsp in 200 ml freshly boiled water for 4–5 minutes. Strain and enjoy warm.',
    storage: 'Store sealed in a dry tin away from strong pantry odours.',
    regulatoryInfo: 'Caffeine-free herbal & spice infusion for everyday enjoyment.',
    cultivationBasis: 'Traditional pantry formulation',
  },
  {
    id: 'infusion-twilight-kali',
    collection: 'infusions',
    collectionLabel: 'PRAKRITI INFUSIONS',
    name: 'Black Turmeric Spice Cup',
    botanicalName: 'Curcuma caesia · Zingiber officinale · Cinnamomum verum',
    tagline: 'Aromatic infusion concept balancing smoky black turmeric with sweet cinnamon.',
    availabilityNote: 'Concept batch',
    image: IMAGES.infusions,
    imageAlt: 'Warm amber spice tea beside dried turmeric slices and green cardamom overlooking greenery',
    variants: [
      { label: '50 g loose tin', weight: '50 g', priceInr: 390 },
      { label: '100 g refill', weight: '100 g', priceInr: 720 },
    ],
    ingredients: ['Dried black turmeric pieces', 'Dry ginger', 'True cinnamon bark', 'Green cardamom'],
    originAndSourcing: 'Small-batch specialty infusion exploring how Curcuma caesia pairs with classic Kerala aromatics.',
    processingDetails: 'Hand-graded whole botanicals dried carefully without flavour oils.',
    usage: 'Simmer or steep 1 tsp in hot water for 5 minutes. Strain before serving.',
    storage: 'Store cool, dry, and tightly sealed.',
    regulatoryInfo: 'Botanical beverage concept. Sold as an everyday aromatic infusion.',
    cultivationBasis: 'Small-batch trial & evaluation',
  },
  {
    id: 'botanical-kali-oil',
    collection: 'botanicals',
    collectionLabel: 'PRAKRITI BOTANICALS',
    name: 'Black Turmeric Essence',
    botanicalName: 'Curcuma caesia Roxb. (Small-run distillate)',
    tagline: 'Crisp camphor-woody botanical oil explored in limited aromatic trials.',
    availabilityNote: 'Limited research batch',
    image: IMAGES.cardOil,
    imageAlt: 'Dark amber apothecary oil bottle framed by fresh botanical foliage',
    variants: [
      { label: '10 ml dropper', weight: '10 ml', priceInr: 780 },
      { label: '15 ml dropper', weight: '15 ml', priceInr: 1120 },
    ],
    ingredients: ['Steam-distilled black turmeric aromatic oil (Curcuma caesia Roxb.)'],
    originAndSourcing: 'Distilled experimentally in small quantities; literature reports low essential oil (~0.61%).',
    processingDetails: 'Controlled steam distillation of freshly chipped shade-conditioned rhizomes.',
    usage: 'Intended for botanical scent exploration and diluted aromatic diffusion.',
    storage: 'Store cool and dark with cap tightly closed.',
    regulatoryInfo: 'Aromatic botanical product only. Not for internal consumption.',
    cultivationBasis: 'Small-batch trial & evaluation',
  },
  {
    id: 'blends-triphala-concept',
    collection: 'blends',
    collectionLabel: 'PRAKRITI BLENDS',
    name: 'Classic Triphala Blend',
    botanicalName: 'Emblica officinalis · Terminalia bellirica · Terminalia chebula',
    tagline: 'Equal-part traditional three-fruit botanical powder prepared cleanly for modern kitchens.',
    availabilityNote: 'Traditional blend',
    image: IMAGES.cardTriphala,
    imageAlt: 'Carved wooden bowl of finely milled olive-tan Triphala powder beside dried amla and haritaki fruits on warm cream',
    variants: [
      { label: '150 g jar', weight: '150 g', priceInr: 310 },
      { label: '300 g pouch', weight: '300 g', priceInr: 560 },
    ],
    ingredients: ['Amla (Indian gooseberry)', 'Bibhitaki (Baheda)', 'Haritaki (Harad) — equal dried proportions'],
    originAndSourcing: 'Dried fruits cleaned, de-seeded, inspected for dryness prior to milling.',
    processingDetails: 'Shaded drying followed by stainless-steel milling and fine sieving.',
    usage: 'Stir into warm water as an evening tart drink, or blend a small pinch into honeyed pastes.',
    storage: 'Store airtight in a cool, dry place to prevent clumping.',
    regulatoryInfo: 'Traditional food/botanical powder blend. No disease-prevention claims made.',
    cultivationBasis: 'Traditional pantry formulation',
  },
  {
    id: 'blends-golden-pantry',
    collection: 'blends',
    collectionLabel: 'PRAKRITI BLENDS',
    name: 'Golden Pantry Blend',
    botanicalName: 'Curcuma longa · Cinnamomum · Elettaria · Piper nigrum',
    tagline: 'Silky turmeric folded with cinnamon, cardamom, dry ginger, and black pepper.',
    availabilityNote: 'Core collection',
    image: IMAGES.cardHaridra,
    imageAlt: 'Golden spice blend mounded inside a warm wooden bowl beside turmeric roots',
    variants: [
      { label: '120 g jar', weight: '120 g', priceInr: 295 },
      { label: '250 g pouch', weight: '250 g', priceInr: 540 },
    ],
    ingredients: ['Kerala turmeric (60%)', 'Dry ginger (15%)', 'True cinnamon (10%)', 'Green cardamom (10%)', 'Black pepper (5%)'],
    originAndSourcing: 'Inspired by grandmother’s warming spice balance crafted for contemporary mornings.',
    processingDetails: 'Cool-milled and gently folded right before sealing.',
    usage: 'Whisk half a teaspoon into warm milk, porridge, baked fruit, or breakfast batter.',
    storage: 'Keep tightly sealed away from moisture and sunlight.',
    regulatoryInfo: 'Natural culinary spice blend. Zero added sugar or synthetic flavours.',
    cultivationBasis: 'Traditional pantry formulation',
  },
];

export interface StoryScene {
  number: number;
  label: string;
  title: string;
  subtitle: string;
  dialogue: { speaker: string; text: string }[];
  caption: string;
  illustration: string;
  illustrationAlt: string;
}

export const STORY_SCENES: StoryScene[] = [
  {
    number: 1,
    label: 'A Curious Question',
    title: 'A Question in the Kitchen',
    subtitle: 'Grandmother’s Kerala veranda',
    dialogue: [
      { speaker: 'Grandmother', text: 'Some things don’t need a recipe, my child… just wisdom!' },
      { speaker: 'Cousin 1', text: 'Grandma, how do you know exactly what to put in everything?' },
      { speaker: 'Cousin 2', text: 'But if everyone does the same, how will we find something new?' },
    ],
    caption:
      'Over a stone mortar of fresh turmeric and peppercorns, two curious cousins wonder how heritage wisdom can meet modern thinking.',
    illustration: IMAGES.story01,
    illustrationAlt:
      'Hand-drawn Kerala courtyard illustration of grandmother grinding fresh golden turmeric in a stone mortar while two young cousins watch in wonder',
  },
  {
    number: 2,
    label: 'A New Idea',
    title: 'A New Path',
    subtitle: 'Meeting CV in the polyhouse',
    dialogue: [
      {
        speaker: 'CV (Hydroponics Specialist)',
        text: 'Do you think plants only grow in soil? Let’s explore hydroponics, grow bags and more!',
      },
    ],
    caption:
      'Their uncle’s friend CV opens the door to controlled drainage, clean growing media, and structured crop observation alongside traditional soil.',
    illustration: IMAGES.story02,
    illustrationAlt:
      'Illustrated airy Kerala greenhouse where mentor CV shows rows of white grow bags and elevated hydroponic benches to the two curious cousins',
  },
  {
    number: 3,
    label: 'The Struggle',
    title: 'The Struggle',
    subtitle: 'Patience in the trial beds',
    dialogue: [
      { speaker: 'Cousins', text: 'Why aren’t the plants growing well?' },
      { speaker: 'CV', text: 'Nature teaches patience. Let’s learn, adjust and try again!' },
    ],
    caption:
      'Early turmeric experiments hit real hurdles—moisture balance, drainage, substrate salt levels, and nutrient timing. Every setback became a notebook entry.',
    illustration: IMAGES.story03,
    illustrationAlt:
      'Illustrated monsoon day inside the polyhouse showing the cousins studying drooping turmeric shoots while CV gently points to healthy growth',
  },
  {
    number: 4,
    label: 'The Discovery',
    title: 'The Unexpected Discovery',
    subtitle: 'Inside the dark blue rhizome',
    dialogue: [
      { speaker: 'Cousin 1', text: 'Black Turmeric! A rare treasure from nature!' },
    ],
    caption:
      'Midway through their research, they encounter Curcuma caesia—slicing open the earthy skin to reveal a smoky slate-indigo interior. They decide to study both crops honestly, side by side.',
    illustration: IMAGES.story04,
    illustrationAlt:
      'Illustrated sunlit discovery moment where the older cousin holds up freshly sliced blue-indigo black turmeric beside amazed younger cousin and CV holding golden turmeric',
  },
  {
    number: 5,
    label: 'From Farm to Table',
    title: 'From Soil & Trial to Modern Kitchens',
    subtitle: 'Blends, masalas & herbal infusions',
    dialogue: [
      { speaker: 'Grandmother', text: 'You measured the roots, yet you kept the soul of the kitchen!' },
      { speaker: 'CV', text: 'Good food starts with honest ingredients—tested, dried gently, and never rushed.' },
    ],
    caption:
      'Curiosity gradually widened from turmeric and black turmeric into balanced Kerala masalas, whole-cut herbal infusions, Triphala pantry blends, and aromatic botanicals.',
    illustration: IMAGES.story05,
    illustrationAlt:
      'Illustrated heritage Kerala kitchen with grandmother, CV, and both cousins gathered around bowls of turmeric, pepper, cardamom, dried fruits, and steaming tea',
  },
  {
    number: 6,
    label: "Tomorrow's Kitchens",
    title: 'Tomorrow’s Kitchens',
    subtitle: 'Prakriti Spices begins',
    dialogue: [
      {
        speaker: 'Together',
        text: "We didn't leave our traditions behind. We discovered new ways to bring them into tomorrow's kitchens.",
      },
    ],
    caption:
      'Rooted in Nature. Inspired by Tradition. Every jar honours the wisdom of yesterday’s veranda with the transparency and curiosity of a new generation.',
    illustration: IMAGES.story06,
    illustrationAlt:
      'Illustrated golden-sunset Kerala veranda overlooking misty spice hills as a serene woman savours a steaming carved cup of turmeric infusion with the family behind her',
  },
];

export const CULTIVATION_PILLARS = [
  {
    code: '01',
    title: 'Traditional Soil Cultivation',
    status: 'Commercial baseline',
    body: 'Raised beds constructed with surface drainage trenches to handle heavy Kerala monsoon rainfall. Healthy seed rhizomes, organic mulching, timely weeding, and balanced soil nutrition remain the established foundation for normal turmeric.',
  },
  {
    code: '02',
    title: 'Grow-Bag Cultivation',
    status: 'Trial & comparative evaluation',
    body: 'Containerised bags isolate individual plants for cleaner observation of root health, reduced exposure to soil-borne rot, and controlled watering. Evaluated directly against adjacent soil beds rather than assumed superior.',
  },
  {
    code: '03',
    title: 'Hydroponic & Soilless Systems',
    status: 'Research exploration only',
    body: 'Experimental formulations—such as a 70% cocopeat / 30% perlite starting mix—are studied to understand aeration, drainage, and moisture consistency. Not all Prakriti Spices products are hydroponically grown.',
  },
  {
    code: '04',
    title: 'Water & Nutrient Management',
    status: 'Ongoing discipline',
    body: 'Across controlled trials, substrate pH, irrigation electrical conductivity (EC), drainage runoff EC, water volume, and drying humidity are logged to catch salt buildup and waterlogging early.',
  },
];

export const QUALITY_PILLARS = [
  {
    title: 'Botanical Identity',
    detail:
      'Clear species separation between Curcuma longa and Curcuma caesia Roxb. Specialty genotypes such as Jor Lab KH-2 (INGR 21159) require documented provenance and verified reference assays.',
  },
  {
    title: 'Honest Sourcing',
    detail:
      'Commercial spice lots rely on established soil-grown Kerala farms and regional spice belts. Experimental or limited trial harvests are explicitly labelled.',
  },
  {
    title: 'Controlled Processing',
    detail:
      'Washing, careful slicing or curing, ventilated drying to safe moisture levels, and low-heat small-batch milling protect natural colour and volatile aroma.',
  },
  {
    title: 'Testing & Traceability',
    detail:
      'Batch records track harvest date, moisture check, foreign-matter inspection, and—where required for specialty botanicals—GC-MS or HPLC analytical profiles.',
  },
  {
    title: 'Thoughtful Storage',
    detail:
      'Light-sensitive powders, whole spice blends, and essential oils are held in cool, dry, airtight packaging to guard aroma against monsoon humidity.',
  },
  {
    title: 'Transparent Labelling',
    detail:
      'Straightforward ingredient lists, net weights, botanical names, culinary usage, and appropriate food-use notices—free from exaggerated medicinal claims.',
  },
];
