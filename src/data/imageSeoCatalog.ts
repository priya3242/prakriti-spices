export interface ImageSeoRecord {
  original_filename: string;
  seo_filename: string;
  file_format: 'WebP';
  image_title: string;
  alt_text: string;
  image_caption: string;
  image_description: string;
  image_subject: string;
  product_name: string | null;
  variety_name: string | null;
  brand_name: string;
  category:
    | 'hero'
    | 'agriculture'
    | 'turmeric_varieties'
    | 'black_turmeric'
    | 'products'
    | 'cultivation'
    | 'processing'
    | 'story_illustration';
  related_page_url: string;
  image_width: number;
  image_height: number;
  image_size: number;
  image_source: string;
  copyright_status: string;
  src: string;
  srcSet: string;
  fallbackJpg?: string;
}

const IMG_BASE = '/src/assets/images';
const SOURCE_STUDIO = 'Original generated studio asset — Prakriti Spices project';
const SOURCE_ILLUS = 'Original generated editorial illustration — Prakriti Spices project';
const COPYRIGHT_OWNED = 'Owned by Prakriti Spices project; published for project use';

/**
 * Complete Image SEO Registry covering 100% of active images across the website.
 * Every field matches image_seo_master mandatory_image_fields.
 */
export const IMAGE_SEO_CATALOG: Record<string, ImageSeoRecord> = {
  heroMasterpiece: {
    original_filename: 'hero_prakriti_masterpiece_1798607888338.jpg',
    seo_filename: 'kerala-veranda-turmeric-herbal-infusion-hero.webp',
    file_format: 'WebP',
    image_title: 'Sunlit Kerala Veranda with Turmeric Uruli and Herbal Infusion',
    alt_text:
      'Sunlit Kerala tiled veranda featuring an antique brass uruli filled with golden turmeric roots on the left and a smiling woman in a traditional kasavu saree holding a steaming carved wooden bowl of herbal infusion on the right',
    image_caption: 'Traditional Kerala spice heritage reimagined for everyday kitchens.',
    image_description:
      'Wide panoramic hero visual pairing brass kitchen cookware, fresh Curcuma longa roots, and a warm herbal infusion in natural veranda light.',
    image_subject: 'Kerala turmeric veranda hero scene',
    product_name: null,
    variety_name: null,
    brand_name: 'PRAKRITI SPICES',
    category: 'hero',
    related_page_url: '/',
    image_width: 1376,
    image_height: 768,
    image_size: 110646,
    image_source: SOURCE_STUDIO,
    copyright_status: COPYRIGHT_OWNED,
    src: `${IMG_BASE}/kerala-veranda-turmeric-herbal-infusion-hero.webp`,
    srcSet: `${IMG_BASE}/kerala-veranda-turmeric-herbal-infusion-hero-768w.webp 768w, ${IMG_BASE}/kerala-veranda-turmeric-herbal-infusion-hero-1152w.webp 1152w, ${IMG_BASE}/kerala-veranda-turmeric-herbal-infusion-hero.webp 1376w`,
    fallbackJpg: `${IMG_BASE}/kerala-veranda-turmeric-herbal-infusion-hero.jpg`,
  },
  spiceMacroHook: {
    original_filename: 'hero_spice_macro_hook_1798607889338.jpg',
    seo_filename: 'turmeric-black-turmeric-kerala-spices-brass-mortar.webp',
    file_format: 'WebP',
    image_title: 'Golden Turmeric, Black Turmeric and Kerala Spices in Brass Mortar',
    alt_text:
      'Sunlit antique brass mortar overflowing with golden turmeric, indigo-blue sliced black turmeric, black peppercorns, green cardamom pods, and cinnamon bark',
    image_caption: 'Normal Curcuma longa alongside indigo-interior Curcuma caesia and whole Kerala spices.',
    image_description:
      'Macro studio photograph contrasting bright golden turmeric with slate-indigo sliced black turmeric rhizomes and traditional whole spices.',
    image_subject: 'Turmeric, black turmeric and whole Kerala spices in brass mortar',
    product_name: 'Signature Kerala Masala',
    variety_name: 'Jor Lab KH-2 (reference illustration)',
    brand_name: 'PRAKRITI SPICES',
    category: 'black_turmeric',
    related_page_url: '/products/signature-kerala-masala/',
    image_width: 1200,
    image_height: 896,
    image_size: 136436,
    image_source: SOURCE_STUDIO,
    copyright_status: COPYRIGHT_OWNED,
    src: `${IMG_BASE}/turmeric-black-turmeric-kerala-spices-brass-mortar.webp`,
    srcSet: `${IMG_BASE}/turmeric-black-turmeric-kerala-spices-brass-mortar-640w.webp 640w, ${IMG_BASE}/turmeric-black-turmeric-kerala-spices-brass-mortar-960w.webp 960w, ${IMG_BASE}/turmeric-black-turmeric-kerala-spices-brass-mortar.webp 1200w`,
    fallbackJpg: `${IMG_BASE}/turmeric-black-turmeric-kerala-spices-brass-mortar.jpg`,
  },
  cardHaridra: {
    original_filename: 'prakriti_card_haridra_1798607482838.jpg',
    seo_filename: 'turmeric-powder-product.webp',
    file_format: 'WebP',
    image_title: 'Golden Turmeric Powder and Fresh Curcuma longa Rhizomes',
    alt_text:
      'Carved wooden bowl overflowing with golden turmeric powder beside fresh Curcuma longa rhizome fingers on a warm cream surface',
    image_caption: 'Small-batch cured golden turmeric powder (Curcuma longa L.).',
    image_description:
      'Clean cream-studio product photograph showing milled yellow-orange turmeric powder and whole turmeric fingers.',
    image_subject: 'Golden turmeric powder and whole rhizomes',
    product_name: 'Turmeric Powder',
    variety_name: 'IISR Prathibha',
    brand_name: 'PRAKRITI SPICES',
    category: 'products',
    related_page_url: '/products/turmeric-powder/',
    image_width: 1024,
    image_height: 1024,
    image_size: 47340,
    image_source: SOURCE_STUDIO,
    copyright_status: COPYRIGHT_OWNED,
    src: `${IMG_BASE}/turmeric-powder-product.webp`,
    srcSet: `${IMG_BASE}/turmeric-powder-product-480w.webp 480w, ${IMG_BASE}/turmeric-powder-product-768w.webp 768w, ${IMG_BASE}/turmeric-powder-product.webp 1024w`,
    fallbackJpg: `${IMG_BASE}/turmeric-powder-product.jpg`,
  },
  cardKali: {
    original_filename: 'prakriti_card_kali_1798607484315.jpg',
    seo_filename: 'black-turmeric-kh2-powder-rhizome.webp',
    file_format: 'WebP',
    image_title: 'Black Turmeric KH-2 Powder and Sliced Curcuma caesia Rhizome',
    alt_text:
      'Wooden bowl of dark black turmeric powder beside dried Curcuma caesia rhizomes sliced open to reveal a slate-blue indigo interior on warm cream',
    image_caption: 'Black turmeric (Curcuma caesia Roxb.) displaying its distinctive indigo-slate cross-section.',
    image_description:
      'Studio reference photograph illustrating dark aromatic black turmeric powder alongside authentic-style sliced blue-grey rhizomes.',
    image_subject: 'Black turmeric powder and sliced rhizome',
    product_name: 'Black Turmeric Powder',
    variety_name: 'Jor Lab KH-2',
    brand_name: 'PRAKRITI SPICES',
    category: 'black_turmeric',
    related_page_url: '/products/black-turmeric-kh2/',
    image_width: 1024,
    image_height: 1024,
    image_size: 54384,
    image_source: SOURCE_STUDIO,
    copyright_status: COPYRIGHT_OWNED,
    src: `${IMG_BASE}/black-turmeric-kh2-powder-rhizome.webp`,
    srcSet: `${IMG_BASE}/black-turmeric-kh2-powder-rhizome-480w.webp 480w, ${IMG_BASE}/black-turmeric-kh2-powder-rhizome-768w.webp 768w, ${IMG_BASE}/black-turmeric-kh2-powder-rhizome.webp 1024w`,
    fallbackJpg: `${IMG_BASE}/black-turmeric-kh2-powder-rhizome.jpg`,
  },
  cardMasala: {
    original_filename: 'prakriti_card_pepper_masala_1798607484536.jpg',
    seo_filename: 'malabar-black-pepper-kerala-spices-product.webp',
    file_format: 'WebP',
    image_title: 'Malabar Black Peppercorns with Cardamom and Cinnamon',
    alt_text:
      'Wooden bowl brimming with dark whole Tellicherry black peppercorns beside green cardamom pods and cinnamon bark on warm cream',
    image_caption: 'Whole sun-dried Malabar black pepper paired with traditional Kerala aromatics.',
    image_description:
      'Studio photograph of density-graded black peppercorns (Piper nigrum), cardamom, and cinnamon bark on a warm ivory backdrop.',
    image_subject: 'Malabar black peppercorns and whole Kerala spices',
    product_name: 'Malabar Black Pepper',
    variety_name: 'Tellicherry (Piper nigrum)',
    brand_name: 'PRAKRITI SPICES',
    category: 'products',
    related_page_url: '/products/malabar-black-pepper/',
    image_width: 1024,
    image_height: 1024,
    image_size: 62552,
    image_source: SOURCE_STUDIO,
    copyright_status: COPYRIGHT_OWNED,
    src: `${IMG_BASE}/malabar-black-pepper-kerala-spices-product.webp`,
    srcSet: `${IMG_BASE}/malabar-black-pepper-kerala-spices-product-480w.webp 480w, ${IMG_BASE}/malabar-black-pepper-kerala-spices-product-768w.webp 768w, ${IMG_BASE}/malabar-black-pepper-kerala-spices-product.webp 1024w`,
  },
  cardInfusion: {
    original_filename: 'prakriti_card_infusion_cream_1798607888347.jpg',
    seo_filename: 'golden-turmeric-herbal-infusion-product.webp',
    file_format: 'WebP',
    image_title: 'Golden Turmeric Herbal Infusion in Fluted Glass Cup',
    alt_text:
      'Fluted glass teacup holding warm amber turmeric herbal infusion beside dried turmeric slices and green cardamom pods on warm cream',
    image_caption: 'Caffeine-free whole-slice turmeric and green cardamom infusion.',
    image_description:
      'Clean studio image showing brewed golden-amber herbal infusion alongside dry spice cuts used for steeping.',
    image_subject: 'Golden turmeric herbal tea infusion',
    product_name: 'Golden Turmeric Infusion',
    variety_name: null,
    brand_name: 'PRAKRITI SPICES',
    category: 'products',
    related_page_url: '/products/golden-turmeric-infusion/',
    image_width: 1024,
    image_height: 1024,
    image_size: 26492,
    image_source: SOURCE_STUDIO,
    copyright_status: COPYRIGHT_OWNED,
    src: `${IMG_BASE}/golden-turmeric-herbal-infusion-product.webp`,
    srcSet: `${IMG_BASE}/golden-turmeric-herbal-infusion-product-480w.webp 480w, ${IMG_BASE}/golden-turmeric-herbal-infusion-product-768w.webp 768w, ${IMG_BASE}/golden-turmeric-herbal-infusion-product.webp 1024w`,
  },
  cardOil: {
    original_filename: 'prakriti_card_oil_1798607486306.jpg',
    seo_filename: 'turmeric-essential-oil-product.webp',
    file_format: 'WebP',
    image_title: 'Turmeric Essential Oil in Amber Apothecary Bottle',
    alt_text:
      'Dark amber glass essential oil bottle framed by fresh green botanical leaves on a warm cream background',
    image_caption: 'Amber light-shielding glass bottle for steam-distilled botanical oil.',
    image_description:
      'Studio photograph of an unlabelled amber glass bottle representing steam-distilled turmeric rhizome essential oil.',
    image_subject: 'Amber glass bottle for turmeric essential oil',
    product_name: 'Essential Oil',
    variety_name: null,
    brand_name: 'PRAKRITI SPICES',
    category: 'products',
    related_page_url: '/products/essential-oil/',
    image_width: 1024,
    image_height: 1024,
    image_size: 30230,
    image_source: SOURCE_STUDIO,
    copyright_status: COPYRIGHT_OWNED,
    src: `${IMG_BASE}/turmeric-essential-oil-product.webp`,
    srcSet: `${IMG_BASE}/turmeric-essential-oil-product-480w.webp 480w, ${IMG_BASE}/turmeric-essential-oil-product-768w.webp 768w, ${IMG_BASE}/turmeric-essential-oil-product.webp 1024w`,
  },
  cardTriphala: {
    original_filename: 'prakriti_card_triphala_cream_1798607889567.jpg',
    seo_filename: 'classic-triphala-blend-product.webp',
    file_format: 'WebP',
    image_title: 'Classic Triphala Three-Fruit Powder Blend',
    alt_text:
      'Carved wooden bowl of finely milled olive-tan Triphala powder beside dried amla and haritaki fruits on a warm cream surface',
    image_caption: 'Equal-proportion traditional three-fruit blend of amla, bibhitaki, and haritaki.',
    image_description:
      'Studio photograph displaying milled Triphala powder and whole dried fruits arranged on a clean cream background.',
    image_subject: 'Classic Triphala blend powder and dried fruits',
    product_name: 'Classic Triphala Blend',
    variety_name: null,
    brand_name: 'PRAKRITI SPICES',
    category: 'products',
    related_page_url: '/products/classic-triphala-blend/',
    image_width: 1024,
    image_height: 1024,
    image_size: 60184,
    image_source: SOURCE_STUDIO,
    copyright_status: COPYRIGHT_OWNED,
    src: `${IMG_BASE}/classic-triphala-blend-product.webp`,
    srcSet: `${IMG_BASE}/classic-triphala-blend-product-480w.webp 480w, ${IMG_BASE}/classic-triphala-blend-product-768w.webp 768w, ${IMG_BASE}/classic-triphala-blend-product.webp 1024w`,
  },
  bannerMortar: {
    original_filename: 'prakriti_banner_mortar_1798607485639.jpg',
    seo_filename: 'turmeric-granite-mortar-kerala-heritage-banner.webp',
    file_format: 'WebP',
    image_title: 'Carved Granite Mortar with Turmeric and Kerala House Sketch',
    alt_text:
      'Carved granite mortar with fresh turmeric roots and green leaves fading across deep forest green into a vintage ink sketch of a traditional Kerala courtyard house',
    image_caption: 'Blending traditional Kerala kitchen craft with contemporary spice research.',
    image_description:
      'Panoramic olive-green editorial banner connecting stone-mortar grinding to Kerala nalukettu architecture.',
    image_subject: 'Granite mortar and Kerala heritage sketch banner',
    product_name: null,
    variety_name: null,
    brand_name: 'PRAKRITI SPICES',
    category: 'agriculture',
    related_page_url: '/turmeric-processing/',
    image_width: 1376,
    image_height: 768,
    image_size: 141002,
    image_source: SOURCE_STUDIO,
    copyright_status: COPYRIGHT_OWNED,
    src: `${IMG_BASE}/turmeric-granite-mortar-kerala-heritage-banner.webp`,
    srcSet: `${IMG_BASE}/turmeric-granite-mortar-kerala-heritage-banner-768w.webp 768w, ${IMG_BASE}/turmeric-granite-mortar-kerala-heritage-banner-1152w.webp 1152w, ${IMG_BASE}/turmeric-granite-mortar-kerala-heritage-banner.webp 1376w`,
  },
  infusions: {
    original_filename: 'product_infusions_tea_1798606874116.jpg',
    seo_filename: 'black-turmeric-spice-tea-infusion.webp',
    file_format: 'WebP',
    image_title: 'Warm Spice Tea Infusion with Turmeric Slices and Cardamom',
    alt_text:
      'Clear glass cup of warm amber herbal spice tea beside dried turmeric slices and green cardamom pods overlooking soft greenery',
    image_caption: 'Small-batch herbal infusion concept pairing dried turmeric cuts and Kerala aromatics.',
    image_description:
      'Editorial tea photograph highlighting warm amber steeping liquor and visible whole botanical slices.',
    image_subject: 'Turmeric and whole-spice herbal tea infusion',
    product_name: 'Black Turmeric Spice Cup',
    variety_name: 'Curcuma caesia (concept blend)',
    brand_name: 'PRAKRITI SPICES',
    category: 'products',
    related_page_url: '/products/black-turmeric-spice-cup/',
    image_width: 1200,
    image_height: 896,
    image_size: 107958,
    image_source: SOURCE_STUDIO,
    copyright_status: COPYRIGHT_OWNED,
    src: `${IMG_BASE}/black-turmeric-spice-tea-infusion.webp`,
    srcSet: `${IMG_BASE}/black-turmeric-spice-tea-infusion-640w.webp 640w, ${IMG_BASE}/black-turmeric-spice-tea-infusion-960w.webp 960w, ${IMG_BASE}/black-turmeric-spice-tea-infusion.webp 1200w`,
  },
  keralaBowls: {
    original_filename: 'product_masala_kerala_1798606873729.jpg',
    seo_filename: 'kerala-whole-spices-traditional-bowls.webp',
    file_format: 'WebP',
    image_title: 'Traditional Kerala Whole Spices in Wooden Bowls',
    alt_text:
      'Assorted carved wooden bowls displaying whole Kerala spices including peppercorns, turmeric roots, green cardamom, and dried ginger',
    image_caption: 'Whole spices gathered across traditional Kerala growing belts.',
    image_description:
      'Editorial pantry flat-lay showcasing whole spice ingredients prior to roasting and grinding.',
    image_subject: 'Whole Kerala spices in carved wooden bowls',
    product_name: null,
    variety_name: null,
    brand_name: 'PRAKRITI SPICES',
    category: 'agriculture',
    related_page_url: '/turmeric-farming/',
    image_width: 1200,
    image_height: 896,
    image_size: 152430,
    image_source: SOURCE_STUDIO,
    copyright_status: COPYRIGHT_OWNED,
    src: `${IMG_BASE}/kerala-whole-spices-traditional-bowls.webp`,
    srcSet: `${IMG_BASE}/kerala-whole-spices-traditional-bowls-640w.webp 640w, ${IMG_BASE}/kerala-whole-spices-traditional-bowls-960w.webp 960w, ${IMG_BASE}/kerala-whole-spices-traditional-bowls.webp 1200w`,
  },
  story01: {
    original_filename: 'story_scene_01_kitchen_1798607989763.jpg',
    seo_filename: 'turmeric-kitchen-heritage-story-scene-01.webp',
    file_format: 'WebP',
    image_title: 'Story Scene 1: Question in Grandmother’s Kerala Kitchen',
    alt_text:
      'Hand-drawn Kerala courtyard illustration of grandmother grinding fresh golden turmeric in a stone mortar while two curious young cousins watch',
    image_caption: 'Scene 01: Curiosity begins around a traditional stone mortar in Kerala.',
    image_description:
      'Hand-inked watercolor illustration opening the six-scene Prakriti Spices brand story.',
    image_subject: 'Illustrated Kerala kitchen turmeric grinding scene',
    product_name: null,
    variety_name: null,
    brand_name: 'PRAKRITI SPICES',
    category: 'story_illustration',
    related_page_url: '/#our-story',
    image_width: 1376,
    image_height: 768,
    image_size: 263220,
    image_source: SOURCE_ILLUS,
    copyright_status: COPYRIGHT_OWNED,
    src: `${IMG_BASE}/turmeric-kitchen-heritage-story-scene-01.webp`,
    srcSet: `${IMG_BASE}/turmeric-kitchen-heritage-story-scene-01-768w.webp 768w, ${IMG_BASE}/turmeric-kitchen-heritage-story-scene-01.webp 1376w`,
  },
  story02: {
    original_filename: 'story_scene_02_polyhouse_1798607991242.jpg',
    seo_filename: 'turmeric-grow-bag-hydroponic-polyhouse-story-scene-02.webp',
    file_format: 'WebP',
    image_title: 'Story Scene 2: Hydroponic Benches and Turmeric Grow Bags in Polyhouse',
    alt_text:
      'Illustrated airy Kerala polyhouse greenhouse where mentor CV shows rows of clean white grow bags and elevated hydroponic benches to the two cousins',
    image_caption: 'Scene 02: Exploring protected grow bags and controlled pH/EC hydroponic systems.',
    image_description:
      'Hand-inked watercolor illustration depicting modern protected turmeric cultivation in a sunlit Kerala polyhouse.',
    image_subject: 'Hydroponic and grow-bag turmeric polyhouse illustration',
    product_name: null,
    variety_name: null,
    brand_name: 'PRAKRITI SPICES',
    category: 'cultivation',
    related_page_url: '/turmeric-hydroponic-farming/',
    image_width: 1376,
    image_height: 768,
    image_size: 291186,
    image_source: SOURCE_ILLUS,
    copyright_status: COPYRIGHT_OWNED,
    src: `${IMG_BASE}/turmeric-grow-bag-hydroponic-polyhouse-story-scene-02.webp`,
    srcSet: `${IMG_BASE}/turmeric-grow-bag-hydroponic-polyhouse-story-scene-02-768w.webp 768w, ${IMG_BASE}/turmeric-grow-bag-hydroponic-polyhouse-story-scene-02.webp 1376w`,
  },
  story03: {
    original_filename: 'story_scene_03_struggle_1798607992055.jpg',
    seo_filename: 'turmeric-soilless-trial-monsoon-story-scene-03.webp',
    file_format: 'WebP',
    image_title: 'Story Scene 3: Monsoon Drainage and Nutrient Learning in Trials',
    alt_text:
      'Illustrated monsoon day inside the polyhouse showing the cousins studying drooping turmeric shoots while CV gently points to healthy controlled plants',
    image_caption: 'Scene 03: Early moisture, drainage, and salt-management challenges during trials.',
    image_description:
      'Editorial illustration highlighting realistic setbacks encountered when calibrating grow-bag moisture and nutrient EC.',
    image_subject: 'Turmeric trial drainage and moisture troubleshooting illustration',
    product_name: null,
    variety_name: null,
    brand_name: 'PRAKRITI SPICES',
    category: 'cultivation',
    related_page_url: '/turmeric-grow-bag-farming/',
    image_width: 1376,
    image_height: 768,
    image_size: 219672,
    image_source: SOURCE_ILLUS,
    copyright_status: COPYRIGHT_OWNED,
    src: `${IMG_BASE}/turmeric-soilless-trial-monsoon-story-scene-03.webp`,
    srcSet: `${IMG_BASE}/turmeric-soilless-trial-monsoon-story-scene-03-768w.webp 768w, ${IMG_BASE}/turmeric-soilless-trial-monsoon-story-scene-03.webp 1376w`,
  },
  story04: {
    original_filename: 'story_scene_04_discovery_1798607993199.jpg',
    seo_filename: 'black-turmeric-curcuma-caesia-discovery-story-scene-04.webp',
    file_format: 'WebP',
    image_title: 'Story Scene 4: Discovering Slate-Indigo Black Turmeric Rhizome',
    alt_text:
      'Illustrated sunlit discovery moment where the older cousin holds up freshly sliced blue-indigo black turmeric beside amazed younger cousin and CV holding golden turmeric',
    image_caption: 'Scene 04: Comparing rare blue-interior black turmeric alongside ordinary golden turmeric.',
    image_description:
      'Editorial illustration contrasting Curcuma caesia indigo cross-section with Curcuma longa golden roots.',
    image_subject: 'Black turmeric discovery comparison illustration',
    product_name: null,
    variety_name: 'Jor Lab KH-2',
    brand_name: 'PRAKRITI SPICES',
    category: 'black_turmeric',
    related_page_url: '/black-turmeric-farming/',
    image_width: 1376,
    image_height: 768,
    image_size: 257984,
    image_source: SOURCE_ILLUS,
    copyright_status: COPYRIGHT_OWNED,
    src: `${IMG_BASE}/black-turmeric-curcuma-caesia-discovery-story-scene-04.webp`,
    srcSet: `${IMG_BASE}/black-turmeric-curcuma-caesia-discovery-story-scene-04-768w.webp 768w, ${IMG_BASE}/black-turmeric-curcuma-caesia-discovery-story-scene-04.webp 1376w`,
  },
  story05: {
    original_filename: 'story_scene_05_craft_1798607994992.jpg',
    seo_filename: 'turmeric-spices-farm-to-table-story-scene-05.webp',
    file_format: 'WebP',
    image_title: 'Story Scene 5: Family Table of Turmeric, Spices and Herbal Tea',
    alt_text:
      'Illustrated heritage Kerala kitchen with grandmother, CV, and both cousins gathered around bowls of turmeric, pepper, cardamom, dried fruits, and steaming tea',
    image_caption: 'Scene 05: Bridging agricultural research with everyday Kerala spice craft.',
    image_description:
      'Wide watercolor editorial illustration showing the progression from trial roots to pantry masalas and infusions.',
    image_subject: 'Farm-to-table Kerala spice family illustration',
    product_name: null,
    variety_name: null,
    brand_name: 'PRAKRITI SPICES',
    category: 'story_illustration',
    related_page_url: '/#our-story',
    image_width: 1376,
    image_height: 768,
    image_size: 295490,
    image_source: SOURCE_ILLUS,
    copyright_status: COPYRIGHT_OWNED,
    src: `${IMG_BASE}/turmeric-spices-farm-to-table-story-scene-05.webp`,
    srcSet: `${IMG_BASE}/turmeric-spices-farm-to-table-story-scene-05-768w.webp 768w, ${IMG_BASE}/turmeric-spices-farm-to-table-story-scene-05.webp 1376w`,
  },
  story06: {
    original_filename: 'story_scene_06_tomorrow_1798607994750.jpg',
    seo_filename: 'turmeric-infusion-kerala-veranda-story-scene-06.webp',
    file_format: 'WebP',
    image_title: 'Story Scene 6: Golden Sunset Veranda overlooking Kerala Spice Hills',
    alt_text:
      'Illustrated golden-sunset Kerala veranda overlooking misty spice hills as a serene woman savours a steaming carved cup of turmeric infusion with her family behind her',
    image_caption: 'Scene 06: Bringing traditional Kerala ingredients into tomorrow’s kitchens.',
    image_description:
      'Closing watercolor illustration of the six-part Prakriti Spices story overlooking misty spice gardens.',
    image_subject: 'Kerala sunset veranda turmeric infusion illustration',
    product_name: null,
    variety_name: null,
    brand_name: 'PRAKRITI SPICES',
    category: 'story_illustration',
    related_page_url: '/#our-story',
    image_width: 1376,
    image_height: 768,
    image_size: 239340,
    image_source: SOURCE_ILLUS,
    copyright_status: COPYRIGHT_OWNED,
    src: `${IMG_BASE}/turmeric-infusion-kerala-veranda-story-scene-06.webp`,
    srcSet: `${IMG_BASE}/turmeric-infusion-kerala-veranda-story-scene-06-768w.webp 768w, ${IMG_BASE}/turmeric-infusion-kerala-veranda-story-scene-06.webp 1376w`,
  },
};

const BY_SRC_MAP = new Map<string, ImageSeoRecord>(
  Object.values(IMAGE_SEO_CATALOG).map((entry) => [entry.src, entry])
);

export function getImageSeoBySrc(src: string): ImageSeoRecord | undefined {
  return BY_SRC_MAP.get(src);
}

/** Run-time audit summary verifying zero generic names, missing dims, or missing alt texts */
export function runImageSeoAudit() {
  const entries = Object.values(IMAGE_SEO_CATALOG);
  const genericPattern = /(^|\/)(img\d+|image\d+|photo-final|download|untitled)\./i;
  return {
    totalImages: entries.length,
    webpCount: entries.filter((e) => e.file_format === 'WebP').length,
    missingAlt: entries.filter((e) => !e.alt_text.trim()).length,
    missingDimensions: entries.filter((e) => !e.image_width || !e.image_height).length,
    genericFilenames: entries.filter((e) => genericPattern.test(e.seo_filename)).length,
    totalBytes: entries.reduce((sum, e) => sum + e.image_size, 0),
  };
}
