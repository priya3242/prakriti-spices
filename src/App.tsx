import React, { useMemo, useState, useEffect, useCallback } from 'react';
import {
  ShoppingBag,
  Menu,
  X,
  ArrowRight,
  ArrowLeft,
  Printer,
  Search,
  Leaf,
  Heart,
} from 'lucide-react';
import {
  BRAND,
  COLLECTIONS,
  CollectionId,
  IMAGES,
  PRODUCTS,
  ProductItem,
  ProductVariant,
} from './data/prakritiCatalog';
import {
  getProductSlug,
  INPUT_MATERIALS_DIRECTORY,
  MACHINERY_DIRECTORY,
  PILLAR_PAGES,
  SPECIAL_SEO_PRODUCTS,
  VARIETY_DIRECTORY,
} from './data/seoDirectory';
import { applyPageSeo, buildBreadcrumbSchema } from './utils/seoManager';
import { ComicStorySection } from './components/prakriti/ComicStorySection';
import { CartDrawer, CartEntry } from './components/prakriti/CartDrawer';
import {
  CultivationAndQuality,
  TrustFeatureStrip,
} from './components/prakriti/CultivationAndQuality';
import { SoillessHighlight } from './components/prakriti/SoillessHighlight';
import { CachedImage } from './components/prakriti/CachedImage';
import {
  EquipmentOrInputPage,
  MachineryHubPage,
  NotFoundPage,
  PillarTopicPage,
  ProductDetailPage,
  ProductsHubPage,
  SpecialProductPage,
  VarietiesHubPage,
  VarietyDetailPage,
} from './components/prakriti/DedicatedPages';
import {
  loadSaved,
  preloadImageBatchOnce,
  saveValue,
  usePersistentState,
} from './utils/storageAndCache';

// Preserved 29-Chapter Research Report v5.1
import { CHAPTER_INDEX, REPORT_DATA } from './data/reportData';
import {
  SearchDialog,
  ShareReportButton,
  BackToTopButton,
  TableOfContentsSection,
  PrintCoverPage,
  PublicationFooter,
} from './components/PublicationChrome';
import { BotanicalComparisonPlate } from './components/ScientificCharts';
import { ChaptersPartOneAndTwo } from './components/chapters/ChaptersPartOneAndTwo';
import { ChaptersPartThreeAndFour } from './components/chapters/ChaptersPartThreeAndFour';
import { ChaptersPartFive } from './components/chapters/ChaptersPartFive';

const BrandCrest: React.FC = () => (
  <svg viewBox="0 0 36 32" className="h-6 w-7 sm:h-7 sm:w-8 shrink-0" aria-hidden="true">
    <path d="M18 3C13 9 12 16 18 26C24 16 23 9 18 3Z" fill="#4E6B2E" />
    <path d="M17 25C10 21 5 16 4 9C11 11 15 16 17 25Z" fill="#263A1B" />
    <path d="M19 25C26 21 31 16 32 9C25 11 21 16 19 25Z" fill="#263A1B" />
  </svg>
);

function normalizePath(raw: string): string {
  const clean = (raw || '/').split('?')[0].split('#')[0].toLowerCase();
  if (!clean || clean === '/') return '/';
  return clean.endsWith('/') ? clean : `${clean}/`;
}

type FilterId = CollectionId | 'saved';

export default function App() {
  const [routePath, setRoutePath] = useState<string>(() =>
    typeof window !== 'undefined' ? normalizePath(window.location.pathname) : '/'
  );
  const [selectedCollection, setSelectedCollection] = usePersistentState<FilterId>(
    'selected_collection',
    'all'
  );
  const [catalogSearch, setCatalogSearch] = usePersistentState<string>('catalog_search', '');
  const [cartOpen, setCartOpen] = useState(false);
  const [cartEntries, setCartEntries] = usePersistentState<CartEntry[]>('cart_entries', []);
  const [savedIds, setSavedIds] = usePersistentState<string[]>('saved_product_ids', []);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [reportSearchOpen, setReportSearchOpen] = useState(false);

  // Sync browser back/forward history
  useEffect(() => {
    const onPop = () => setRoutePath(normalizePath(window.location.pathname));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = useCallback((nextRaw: string) => {
    const target = normalizePath(nextRaw);
    setMobileMenuOpen(false);
    if (typeof window !== 'undefined' && normalizePath(window.location.pathname) !== target) {
      window.history.pushState({}, '', target);
    }
    setRoutePath(target);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  // Warm image cache once on idle so scrolling or navigating never flickers or reloads
  useEffect(() => {
    preloadImageBatchOnce(Object.values(IMAGES));
  }, []);

  // Restore saved homepage scroll position only when reopening '/'
  useEffect(() => {
    if (routePath !== '/') return;
    const savedScroll = loadSaved<number>('scroll_y_home', 0);
    if (savedScroll > 120) {
      const id = window.setTimeout(() => {
        window.scrollTo({ top: savedScroll, behavior: 'auto' });
      }, 60);
      return () => window.clearTimeout(id);
    }
  }, []);

  useEffect(() => {
    if (routePath !== '/') return;
    let timer: number | undefined;
    const onScroll = () => {
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        saveValue('scroll_y_home', Math.round(window.scrollY));
      }, 250);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (timer) window.clearTimeout(timer);
    };
  }, [routePath]);

  // Match active dedicated route
  const matchedProduct = useMemo(() => {
    if (!routePath.startsWith('/products/') || routePath === '/products/') return null;
    const slug = routePath.replace('/products/', '').replace(/\/$/, '');
    return PRODUCTS.find((p) => getProductSlug(p) === slug) ?? null;
  }, [routePath]);

  const matchedSpecialSlug = useMemo(() => {
    if (!routePath.startsWith('/products/') || routePath === '/products/') return null;
    const slug = routePath.replace('/products/', '').replace(/\/$/, '');
    return SPECIAL_SEO_PRODUCTS.some((sp) => sp.slug === slug) ? slug : null;
  }, [routePath]);

  const matchedVarietySlug = useMemo(() => {
    if (!routePath.startsWith('/turmeric-varieties/') || routePath === '/turmeric-varieties/')
      return null;
    return routePath.replace('/turmeric-varieties/', '').replace(/\/$/, '');
  }, [routePath]);

  const matchedMachinerySlug = useMemo(() => {
    if (!routePath.startsWith('/machinery/')) return null;
    return routePath.replace('/machinery/', '').replace(/\/$/, '');
  }, [routePath]);

  const matchedInputSlug = useMemo(() => {
    if (!routePath.startsWith('/agricultural-inputs/')) return null;
    return routePath.replace('/agricultural-inputs/', '').replace(/\/$/, '');
  }, [routePath]);

  const matchedPillar = useMemo(
    () => PILLAR_PAGES.find((p) => p.path === routePath) ?? null,
    [routePath]
  );

  // Dynamic per-page SEO title, description, canonical, robots, OG, Twitter & JSON-LD
  useEffect(() => {
    const isFilteredSearch =
      routePath === '/' && (catalogSearch.trim().length > 0 || selectedCollection === 'saved');

    if (routePath === '/') {
      applyPageSeo({
        title: 'Turmeric Farming, Processing & Market Research | Prakriti Spices',
        description:
          'Explore turmeric cultivation, black turmeric KH-2, farming methods, processing, varieties, market research and commercial feasibility in Kerala, India.',
        path: '/',
        robots: isFilteredSearch ? 'noindex, follow' : 'index, follow',
        image: IMAGES.heroMasterpiece,
      });
    } else if (routePath === '/research/') {
      applyPageSeo({
        title: 'Turmeric Feasibility Study v5.1 (29 Chapters)',
        description:
          'Complete 29-chapter research archive comparing normal turmeric and black turmeric KH-2 across soil, grow-bag, processing, markets, and profitability.',
        path: '/research/',
        ogType: 'article',
        image: IMAGES.spiceMacroHook,
        jsonLd: [
          {
            '@type': 'Article',
            headline: REPORT_DATA.meta.displayTitle,
            description: REPORT_DATA.meta.subtitle,
            datePublished: '2026-12-30',
            dateModified: '2026-12-30',
          },
          buildBreadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Research Report v5.1', path: '/research/' },
          ]),
        ],
      });
    } else if (routePath === '/products/') {
      applyPageSeo({
        title: 'Turmeric Products & Reference Catalogue',
        description:
          'Browse Prakriti Spices turmeric powders, black turmeric KH-2, herbal infusions, botanicals, and verified agricultural reference entries.',
        path: '/products/',
        image: IMAGES.cardHaridra,
        jsonLd: [
          buildBreadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Products', path: '/products/' },
          ]),
        ],
      });
    } else if (matchedProduct) {
      applyPageSeo({
        title: `${matchedProduct.name} | Product Information`,
        description: `${matchedProduct.tagline} Botanical name: ${matchedProduct.botanicalName}. Origin, processing, usage, and storage details.`,
        path: routePath,
        ogType: 'product',
        image: matchedProduct.image,
        jsonLd: [
          {
            '@type': 'Product',
            name: matchedProduct.name,
            description: matchedProduct.tagline,
            category: matchedProduct.collectionLabel,
            brand: { '@type': 'Brand', name: BRAND.name },
          },
          buildBreadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Products', path: '/products/' },
            { name: matchedProduct.name, path: routePath },
          ]),
        ],
      });
    } else if (matchedSpecialSlug) {
      const sp = SPECIAL_SEO_PRODUCTS.find((x) => x.slug === matchedSpecialSlug)!;
      applyPageSeo({
        title: sp.seoTitle,
        description: sp.metaDescription,
        path: routePath,
        image: sp.image,
        jsonLd: [
          buildBreadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Products', path: '/products/' },
            { name: sp.name, path: routePath },
          ]),
        ],
      });
    } else if (routePath === '/turmeric-varieties/') {
      applyPageSeo({
        title: 'Turmeric & Black Turmeric Varieties Guide',
        description:
          'Compare IISR Prathibha, IISR Prabha, IISR Pragati, Lakadong, Alleppey Supreme, Salem turmeric, and authenticated Jor Lab KH-2 black turmeric.',
        path: '/turmeric-varieties/',
        image: IMAGES.cardHaridra,
        jsonLd: [
          buildBreadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Turmeric Varieties', path: '/turmeric-varieties/' },
          ]),
        ],
      });
    } else if (matchedVarietySlug) {
      const v = VARIETY_DIRECTORY.find((x) => x.slug === matchedVarietySlug);
      if (v) {
        applyPageSeo({
          title: v.seoTitle,
          description: v.metaDescription,
          path: routePath,
          ogType: 'article',
          image: v.image,
          jsonLd: [
            buildBreadcrumbSchema([
              { name: 'Home', path: '/' },
              { name: 'Turmeric Varieties', path: '/turmeric-varieties/' },
              { name: v.name, path: routePath },
            ]),
          ],
        });
      }
    } else if (routePath === '/turmeric-processing-machinery/') {
      applyPageSeo({
        title: 'Turmeric Processing Machinery Reference',
        description:
          'Guide to turmeric washing, slicing, tray drying, solar drying, pulverizing, sieving, packaging, weighing, and moisture-meter equipment.',
        path: '/turmeric-processing-machinery/',
        image: IMAGES.spiceMacroHook,
      });
    } else if (matchedMachinerySlug) {
      const m = MACHINERY_DIRECTORY.find((x) => x.slug === matchedMachinerySlug);
      if (m) {
        applyPageSeo({
          title: m.seoTitle,
          description: m.metaDescription,
          path: routePath,
          ogType: 'article',
        });
      }
    } else if (matchedInputSlug) {
      const inp = INPUT_MATERIALS_DIRECTORY.find((x) => x.slug === matchedInputSlug);
      if (inp) {
        applyPageSeo({
          title: inp.seoTitle,
          description: inp.metaDescription,
          path: routePath,
          ogType: 'article',
        });
      }
    } else if (matchedPillar) {
      applyPageSeo({
        title: matchedPillar.seoTitle,
        description: matchedPillar.metaDescription,
        path: routePath,
        ogType: 'article',
        jsonLd: [
          buildBreadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: matchedPillar.title, path: routePath },
          ]),
        ],
      });
    } else {
      applyPageSeo({
        title: 'Page Not Found',
        description: 'Requested URL could not be found on Prakriti Spices.',
        path: routePath,
        robots: 'noindex, follow',
      });
    }
  }, [
    routePath,
    catalogSearch,
    selectedCollection,
    matchedProduct,
    matchedSpecialSlug,
    matchedVarietySlug,
    matchedMachinerySlug,
    matchedInputSlug,
    matchedPillar,
  ]);

  const totalBagItems = cartEntries.reduce((sum, entry) => sum + entry.quantity, 0);
  const featuredProducts = useMemo(() => PRODUCTS.filter((p) => p.featured), []);

  const filteredProducts = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    return PRODUCTS.filter((product) => {
      const matchesCat =
        selectedCollection === 'all'
          ? true
          : selectedCollection === 'saved'
          ? savedIds.includes(product.id)
          : product.collection === selectedCollection;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        product.name.toLowerCase().includes(q) ||
        product.collectionLabel.toLowerCase().includes(q) ||
        product.botanicalName.toLowerCase().includes(q) ||
        product.ingredients.join(' ').toLowerCase().includes(q)
      );
    });
  }, [selectedCollection, catalogSearch, savedIds]);

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 2200);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  const handleToggleSave = (productId: string) => {
    setSavedIds((prev) => {
      const exists = prev.includes(productId);
      const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      setToastMessage(exists ? 'Removed from saved' : 'Saved locally');
      return next;
    });
  };

  const handleAddToBag = (product: ProductItem, variant: ProductVariant) => {
    const key = `${product.id}::${variant.label}`;
    setCartEntries((prev) => {
      const existing = prev.find((e) => e.key === key);
      if (existing) {
        return prev.map((e) =>
          e.key === key ? { ...e, quantity: e.quantity + 1 } : e
        );
      }
      return [...prev, { key, product, variant, quantity: 1 }];
    });
    setToastMessage(`Added ${product.name} (${variant.weight})`);
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setCartEntries((prev) =>
      prev
        .map((e) => (e.key === key ? { ...e, quantity: e.quantity + delta } : e))
        .filter((e) => e.quantity > 0)
    );
  };

  const handleRemove = (key: string) => {
    setCartEntries((prev) => prev.filter((e) => e.key !== key));
  };

  const jumpToCollection = (col: FilterId) => {
    setSelectedCollection(col);
    if (routePath !== '/') {
      navigate('/');
      window.setTimeout(() => {
        document.getElementById('collections')?.scrollIntoView({ behavior: 'smooth' });
      }, 80);
    } else {
      document.getElementById('collections')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const scrollHomeAnchor = (id: string) => {
    setMobileMenuOpen(false);
    if (routePath !== '/') {
      navigate('/');
      window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 80);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // =========================================================================
  // FULL 29-CHAPTER RESEARCH REPORT v5.1 VIEW (/research/)
  // =========================================================================
  if (routePath === '/research/') {
    return (
      <div id="top" className="min-h-screen bg-[#FAF8F2] text-[#232520]">
        <PrintCoverPage />

        <header className="no-print sticky top-0 z-40 border-b border-[#DDD6C7] bg-[#FAF8F2]/96 backdrop-blur-xs">
          <div className="mx-auto flex h-14 max-w-[1280px] items-center justify-between gap-6 px-4 sm:px-6 lg:px-10">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-2 font-editorial text-[1.15rem] font-semibold text-[#263A1B] hover:text-[#6E4F33] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>PRAKRITI SPICES</span>
            </button>

            <nav className="hidden md:flex items-center gap-6 text-[13.5px] text-[#454740]">
              <a href="#ch-01-overview" className="hover:text-[#173324] whitespace-nowrap shrink-0">Overview</a>
              <a href="#ch-06-soil-cultivation" className="hover:text-[#173324] whitespace-nowrap shrink-0">Cultivation</a>
              <a href="#ch-18-complete-comparison" className="hover:text-[#173324] whitespace-nowrap shrink-0">Comparison</a>
              <a href="#ch-29-sources-references" className="hover:text-[#173324] whitespace-nowrap shrink-0">References</a>
            </nav>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-full bg-[#263A1B] px-4 py-2 text-[13px] font-medium text-[#FAF8F2] hover:bg-[#324A24] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Print PDF</span>
            </button>
          </div>
        </header>

        <section className="no-print border-b border-[#DDD6C7]">
          <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10 py-10 sm:py-14">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DDD6C7] pb-3.5 mb-8 text-[11px] font-numeric tracking-widest text-[#6F6D64]">
              <span>PRAKRITI SPICES · AGRICULTURAL RESEARCH ARCHIVE</span>
              <span className="text-[#6E4F33]">
                VERSION {REPORT_DATA.meta.version} · {REPORT_DATA.meta.preparedDateFormatted.toUpperCase()}
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
              <div className="lg:col-span-7 flex flex-col justify-between">
                <div>
                  <h1 className="font-editorial text-[2.4rem] sm:text-[3.4rem] leading-[1.08] text-[#173324] text-balance">
                    {REPORT_DATA.meta.displayTitle}
                  </h1>
                  <p className="mt-5 text-[17px] leading-[1.65] text-[#3E4039] reading-measure">
                    {REPORT_DATA.meta.subtitle}
                  </p>
                </div>
                <div className="mt-8 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setReportSearchOpen(true)}
                    className="inline-flex items-center gap-2 rounded-full border border-[#173324]/30 bg-[#F2EDE1] px-4 py-2 text-[13.5px] text-[#173324] cursor-pointer"
                  >
                    <Search className="h-3.5 w-3.5" />
                    <span>Search {CHAPTER_INDEX.length} chapters</span>
                  </button>
                  <ShareReportButton />
                </div>
              </div>
              <div className="lg:col-span-5">
                <BotanicalComparisonPlate />
              </div>
            </div>
          </div>
        </section>

        <TableOfContentsSection />

        <main id="report-body" className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10">
          <ChaptersPartOneAndTwo />
          <ChaptersPartThreeAndFour />
          <ChaptersPartFive />
        </main>

        <PublicationFooter onPrint={() => window.print()} />
        <SearchDialog open={reportSearchOpen} onClose={() => setReportSearchOpen(false)} />
        <BackToTopButton />
      </div>
    );
  }

  // Shared Storefront + Dedicated Pages Chrome
  const isHome = routePath === '/';

  return (
    <div id="top" className="min-h-screen parchment-surface text-[#232A1C] flex flex-col">
      {/* Slim Top Ribbon */}
      <div className="bg-[#263A1B] text-[#F5EFE0] text-[11px] sm:text-[12px]">
        <div className="mx-auto max-w-[1280px] px-3 sm:px-6 lg:px-10 h-7 sm:h-8 flex items-center justify-center gap-2 sm:gap-3">
          <Leaf className="h-3 w-3 text-[#C8D88E] hidden sm:block" aria-hidden="true" />
          <span className="truncate font-medium tracking-wide">Free Delivery Above ₹999</span>
          <span className="text-[#C8D88E]/60">·</span>
          <span className="truncate text-[#E8DFCB]">Kerala Heritage · Soilless R&amp;D</span>
          <Leaf className="h-3 w-3 text-[#C8D88E] hidden sm:block" aria-hidden="true" />
        </div>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-[#E2D5BE] bg-[#FBF7EE]/96 backdrop-blur-xs">
        <div className="mx-auto flex h-14 sm:h-[68px] max-w-[1280px] items-center justify-between gap-3 lg:gap-8 px-3.5 sm:px-6 lg:px-10">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigate('/');
            }}
            className="inline-flex items-center gap-2 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#263A1B]"
          >
            <BrandCrest />
            <span className="flex flex-col leading-none">
              <span className="font-editorial text-[1.15rem] sm:text-[1.32rem] font-semibold tracking-[0.03em] text-[#263A1B] whitespace-nowrap">
                Prakriti Spices
              </span>
              <span className="font-numeric text-[8.5px] tracking-[0.16em] text-[#6E4F33] hidden sm:block">
                KERALA BOTANICAL HOUSE
              </span>
            </span>
          </a>

          <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-1 text-[13.5px] font-medium text-[#2E3824]">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                navigate('/');
              }}
              className={`rounded-full px-4 py-1.5 whitespace-nowrap shrink-0 transition-colors ${
                isHome ? 'bg-[#263A1B] text-[#FBF7EE]' : 'hover:bg-[#F3EAD7]'
              }`}
            >
              Home
            </a>
            <a
              href="/products/"
              onClick={(e) => {
                e.preventDefault();
                navigate('/products/');
              }}
              className={`rounded-full px-3.5 py-1.5 whitespace-nowrap shrink-0 transition-colors ${
                routePath.startsWith('/products/') ? 'bg-[#263A1B] text-[#FBF7EE]' : 'hover:bg-[#F3EAD7]'
              }`}
            >
              Products
            </a>
            <a
              href="/turmeric-varieties/"
              onClick={(e) => {
                e.preventDefault();
                navigate('/turmeric-varieties/');
              }}
              className={`rounded-full px-3.5 py-1.5 whitespace-nowrap shrink-0 transition-colors ${
                routePath.startsWith('/turmeric-varieties/') ? 'bg-[#263A1B] text-[#FBF7EE]' : 'hover:bg-[#F3EAD7]'
              }`}
            >
              Varieties
            </a>
            <a
              href="/turmeric-hydroponic-farming/"
              onClick={(e) => {
                e.preventDefault();
                navigate('/turmeric-hydroponic-farming/');
              }}
              className={`rounded-full px-3.5 py-1.5 whitespace-nowrap shrink-0 transition-colors ${
                routePath === '/turmeric-hydroponic-farming/' ? 'bg-[#263A1B] text-[#FBF7EE]' : 'hover:bg-[#F3EAD7]'
              }`}
            >
              Hydroponics
            </a>
            <a
              href="/turmeric-processing-machinery/"
              onClick={(e) => {
                e.preventDefault();
                navigate('/turmeric-processing-machinery/');
              }}
              className={`rounded-full px-3.5 py-1.5 whitespace-nowrap shrink-0 transition-colors ${
                routePath.startsWith('/turmeric-processing-machinery/') ||
                routePath.startsWith('/machinery/')
                  ? 'bg-[#263A1B] text-[#FBF7EE]'
                  : 'hover:bg-[#F3EAD7]'
              }`}
            >
              Machinery
            </a>
            <a
              href="/research/"
              onClick={(e) => {
                e.preventDefault();
                navigate('/research/');
              }}
              className="rounded-full px-3.5 py-1.5 hover:bg-[#F3EAD7] whitespace-nowrap shrink-0 transition-colors"
            >
              Research
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <div className="relative hidden md:block w-40 xl:w-48">
              <input
                type="search"
                value={catalogSearch}
                onChange={(e) => {
                  setCatalogSearch(e.target.value);
                  if (e.target.value.length === 1 && routePath !== '/') {
                    navigate('/');
                    window.setTimeout(() => {
                      document.getElementById('collections')?.scrollIntoView({ behavior: 'smooth' });
                    }, 80);
                  }
                }}
                placeholder="Search spices..."
                aria-label="Search spices and blends"
                className="w-full rounded-full border border-[#D8C9AE] bg-[#F5EFE0] pl-3.5 pr-8 py-1.5 text-[12.5px] text-[#232A1C] placeholder:text-[#7D7667] focus:border-[#263A1B] focus:outline-none"
              />
              <Search className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#4B5240]" aria-hidden="true" />
            </div>

            {savedIds.length > 0 && (
              <button
                type="button"
                onClick={() => jumpToCollection('saved')}
                aria-label={`View ${savedIds.length} saved items`}
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#D8C9AE] bg-[#F5EFE0] text-[#6A2C2E] hover:bg-[#EDE3CE] transition-colors cursor-pointer"
              >
                <Heart className="h-4 w-4 fill-current" aria-hidden="true" />
                <span className="absolute -right-1 -top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#6A2C2E] px-1 font-numeric text-[9.5px] font-medium text-[#FBF7EE] tabular-nums">
                  {savedIds.length}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Open shopping bag with ${totalBagItems} items`}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#D8C9AE] bg-[#F5EFE0] text-[#263A1B] hover:bg-[#EDE3CE] transition-colors cursor-pointer"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span className="absolute -right-1 -top-1 inline-flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-[#263A1B] px-1 font-numeric text-[9.5px] font-medium text-[#FBF7EE] tabular-nums">
                {totalBagItems}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#D8C9AE] bg-[#F5EFE0] text-[#263A1B] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#E2D5BE] bg-[#FBF7EE] px-4 py-2.5">
            <nav className="flex flex-col divide-y divide-[#E2D5BE]/70 text-[14px]">
              <a href="/" onClick={(e) => { e.preventDefault(); navigate('/'); }} className="py-2.5 text-[#263A1B]">Home</a>
              <a href="/products/" onClick={(e) => { e.preventDefault(); navigate('/products/'); }} className="py-2.5 text-[#263A1B]">Products Catalogue</a>
              <a href="/turmeric-varieties/" onClick={(e) => { e.preventDefault(); navigate('/turmeric-varieties/'); }} className="py-2.5 text-[#263A1B]">Turmeric Varieties</a>
              <a href="/turmeric-hydroponic-farming/" onClick={(e) => { e.preventDefault(); navigate('/turmeric-hydroponic-farming/'); }} className="py-2.5 text-[#263A1B]">Soilless &amp; Hydroponics</a>
              <a href="/turmeric-processing-machinery/" onClick={(e) => { e.preventDefault(); navigate('/turmeric-processing-machinery/'); }} className="py-2.5 text-[#263A1B]">Processing Machinery</a>
              <a href="/research/" onClick={(e) => { e.preventDefault(); navigate('/research/'); }} className="py-2.5 font-medium text-[#263A1B]">Research Report v5.1</a>
            </nav>
          </div>
        )}
      </header>

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 rounded-full border border-[#263A1B] bg-[#263A1B] px-4 py-2 text-[12.5px] text-[#FBF7EE] shadow-lg"
        >
          {toastMessage}
        </div>
      )}

      {/* ================================================================= */}
      {/* ROUTE CONTENT                                                     */}
      {/* ================================================================= */}
      <div className="flex-1">
        {isHome ? (
          <>
            {/* 1. REFINED SUNLIT KERALA HERO (High-contrast directional scrim, luminous brass uruli + woman) */}
            <section className="relative bg-[#F5EFE0]">
              <div className="relative mx-auto max-w-[1440px] min-h-[420px] sm:min-h-[520px] lg:min-h-[575px] max-h-[650px] flex items-center overflow-hidden">
                <div className="absolute inset-0">
                  <CachedImage
                    src={IMAGES.heroMasterpiece}
                    alt="Sunlit Kerala tiled veranda featuring an antique brass uruli of golden turmeric roots on the left and a smiling woman in traditional kasavu saree holding a steaming carved wooden bowl of herbal infusion on the right"
                    sizes="100vw"
                    priority
                    className="h-full w-full object-cover object-[80%_30%] sm:object-[72%_32%] lg:object-[center_36%]"
                  />
                </div>
                {/* Crisp directional left scrim keeping upper-left text ultra-legible while bottom-left brass uruli and right portrait shine cleanly */}
                <div
                  aria-hidden="true"
                  className="hidden sm:block absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(108deg, rgba(251,246,235,0.94) 0%, rgba(248,242,226,0.82) 34%, rgba(246,239,225,0.22) 56%, rgba(246,239,225,0) 72%)',
                  }}
                />
                <div
                  aria-hidden="true"
                  className="sm:hidden absolute inset-0 bg-gradient-to-r from-[#F8F2E4]/95 via-[#F6EFE1]/78 to-[#F6EFE1]/15"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#F6EFE1]/55 to-transparent"
                />

                <div className="relative z-10 mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-10 py-10 pb-22 sm:py-12 sm:pb-32">
                  <div className="max-w-[520px]">
                    <div className="flex items-center gap-2.5 mb-3">
                      <span className="h-px w-7 bg-[#C88A1E]" aria-hidden="true" />
                      <p className="font-numeric text-[10.5px] sm:text-[11.5px] tracking-[0.18em] text-[#4A381E]">
                        {BRAND.tagline}
                      </p>
                    </div>
                    <h1 className="font-editorial text-[clamp(2.35rem,4.4vw,4.35rem)] leading-[1.03] font-semibold text-[#1A2A11] text-balance">
                      {BRAND.heroHeadline}
                    </h1>
                    <p className="mt-3 sm:mt-4 text-[14.5px] sm:text-[16.5px] leading-[1.58] text-[#2A3222] max-w-[420px]">
                      {BRAND.heroCopy}
                    </p>

                    <div className="mt-6 flex flex-wrap items-center gap-2.5 sm:gap-3">
                      <a
                        href="#collections"
                        onClick={(e) => {
                          e.preventDefault();
                          scrollHomeAnchor('collections');
                        }}
                        className="inline-flex items-center gap-2 rounded-full bg-[#263A1B] px-5 sm:px-6 py-2.5 sm:py-3 text-[13px] sm:text-[13.5px] font-medium text-[#FBF7EE] hover:bg-[#324A24] transition-colors shadow-[0_8px_20px_rgba(38,58,27,0.22)] whitespace-nowrap shrink-0"
                      >
                        <span>Explore Collection</span>
                        <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                      </a>
                      <a
                        href="#soilless-highlight"
                        onClick={(e) => {
                          e.preventDefault();
                          scrollHomeAnchor('soilless-highlight');
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#263A1B]/35 bg-[#FBF7EE]/92 px-4 sm:px-5 py-2.5 sm:py-3 text-[13px] sm:text-[13.5px] font-medium text-[#263A1B] hover:bg-[#FBF7EE] transition-colors whitespace-nowrap shrink-0"
                      >
                        <span>Why Soilless?</span>
                      </a>
                    </div>

                    <p className="mt-4 sm:mt-5 text-[11.5px] sm:text-[12px] font-medium text-[#45493A]">
                      Kerala origin · Small-batch milled · Clean soilless R&amp;D
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* 2. FLOATING CATEGORY RIBBON */}
            <div className="relative z-20 mx-auto max-w-[1180px] px-3 sm:px-6 -mt-8 sm:-mt-12">
              <div className="rounded-2xl border border-[#E6DAC4] bg-[#FBF6EB] shadow-[0_12px_28px_rgba(38,58,27,0.10)] p-2 sm:px-4 sm:py-3">
                <div className="flex overflow-x-auto no-scrollbar gap-2 lg:grid lg:grid-cols-6 lg:gap-0 lg:divide-x lg:divide-[#E6DAC4]">
                  {COLLECTIONS.map((col) => {
                    const active = selectedCollection === col.id;
                    return (
                      <button
                        key={col.id}
                        type="button"
                        onClick={() => jumpToCollection(col.id)}
                        className={`group flex shrink-0 items-center gap-2 rounded-xl px-2 py-1 text-left transition-colors cursor-pointer lg:pl-3 lg:shrink ${
                          active ? 'bg-[#F3EAD7]' : 'hover:bg-[#F3EAD7]/65'
                        }`}
                      >
                        <div className="h-9 w-9 sm:h-11 sm:w-11 shrink-0 overflow-hidden rounded-lg bg-[#F3EAD7] border border-[#E5D8C0]">
                          <CachedImage
                            src={col.image}
                            alt=""
                            decorative
                            sizes="48px"
                            className="h-full w-full object-cover object-center transition-transform duration-200 group-hover:scale-105"
                          />
                        </div>
                        <span className="text-[11.5px] sm:text-[12px] font-medium leading-[1.2] text-[#263A1B] whitespace-nowrap lg:whitespace-normal">
                          {col.ribbonLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 3. SLEEK COMPACT FEATURED PRODUCTS */}
            <section className="relative py-10 sm:py-14 lg:py-16 overflow-hidden">
              <div className="mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-10">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-center">
                  <div className="lg:col-span-3 flex flex-row lg:flex-col items-end lg:items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-1.5 text-[#6E4F33] mb-1">
                        <Leaf className="h-3.5 w-3.5 text-[#4E6B2E]" aria-hidden="true" />
                        <span className="font-numeric text-[10px] tracking-[0.18em]">Featured</span>
                      </div>
                      <h2 className="font-editorial text-[1.8rem] sm:text-[2.35rem] leading-[1.08] font-semibold text-[#263A1B]">
                        Natural Range
                      </h2>
                      <p className="mt-1 text-[13px] text-[#5C594E] hidden sm:block">
                        Small-batch Kerala essentials.
                      </p>
                    </div>
                    <a
                      href="/products/"
                      onClick={(e) => {
                        e.preventDefault();
                        navigate('/products/');
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#263A1B]/40 px-3.5 py-1.5 text-[12px] font-medium text-[#263A1B] hover:bg-[#263A1B] hover:text-[#FBF7EE] transition-colors whitespace-nowrap shrink-0 lg:mt-4"
                    >
                      <span>View All</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>

                  <div className="lg:col-span-9 grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3.5">
                    {featuredProducts.map((product) => {
                      const defaultVariant = product.variants[0];
                      const saved = savedIds.includes(product.id);
                      const slug = getProductSlug(product);
                      return (
                        <article
                          key={product.id}
                          className="group relative flex flex-col rounded-xl border border-[#E6DAC4] bg-[#F3EAD7] p-2 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_22px_rgba(38,58,27,0.09)]"
                        >
                          <button
                            type="button"
                            onClick={() => handleToggleSave(product.id)}
                            aria-label={saved ? `Remove ${product.name}` : `Save ${product.name}`}
                            className={`absolute right-3 top-3 z-10 inline-flex h-6.5 w-6.5 items-center justify-center rounded-full border transition-colors cursor-pointer ${
                              saved
                                ? 'border-[#6A2C2E] bg-[#6A2C2E] text-[#FBF7EE]'
                                : 'border-[#E2D5BE] bg-[#FBF7EE]/90 text-[#5C594E] hover:text-[#6A2C2E]'
                            }`}
                          >
                            <Heart className={`h-3 w-3 ${saved ? 'fill-current' : ''}`} />
                          </button>

                          <a
                            href={`/products/${slug}/`}
                            onClick={(e) => {
                              e.preventDefault();
                              navigate(`/products/${slug}/`);
                            }}
                            className="aspect-square w-full overflow-hidden rounded-lg bg-[#EFE4CC]"
                          >
                            <CachedImage
                              src={product.image}
                              alt={product.imageAlt}
                              sizes="(max-width: 640px) 48vw, 22vw"
                              className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.04]"
                            />
                          </a>

                          <div className="pt-2 px-0.5 flex-1 flex flex-col justify-between">
                            <a
                              href={`/products/${slug}/`}
                              onClick={(e) => {
                                e.preventDefault();
                                navigate(`/products/${slug}/`);
                              }}
                              className="font-editorial text-[1rem] sm:text-[1.08rem] leading-[1.15] font-semibold text-[#233419] hover:text-[#6E4F33] truncate"
                            >
                              {product.name}
                            </a>

                            <div className="mt-1.5 flex items-center justify-between gap-1">
                              <span className="font-numeric text-[12.5px] font-medium text-[#263A1B] tabular-nums">
                                ₹{defaultVariant.priceInr}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleAddToBag(product, defaultVariant)}
                                aria-label={`Add ${product.name} to bag`}
                                className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#263A1B] text-[#FBF7EE] hover:bg-[#324A24] cursor-pointer shrink-0"
                              >
                                <ShoppingBag className="h-3 w-3" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>

            {/* 4. PANORAMIC DEEP OLIVE BANNER */}
            <section className="relative overflow-hidden bg-[#243618]">
              <div className="relative mx-auto max-w-[1440px] min-h-[160px] sm:min-h-[210px] flex items-center justify-center">
                <div className="absolute inset-0">
                  <CachedImage
                    src={IMAGES.bannerMortar}
                    alt="Carved granite mortar with fresh leaves and turmeric fading into a vintage sketch of a Kerala courtyard house"
                    sizes="100vw"
                    className="h-full w-full object-cover object-center"
                  />
                </div>
                <div className="relative z-10 text-center px-5 py-8 sm:py-10 max-w-xl">
                  <p className="font-numeric text-[10px] sm:text-[11px] tracking-[0.22em] text-[#D8CA9E] mb-1">
                    Tradition In Every Spoon
                  </p>
                  <h2 className="font-editorial text-[1.7rem] sm:text-[2.35rem] leading-[1.14] text-[#FBF7EE]">
                    Experience Kerala’s botanical heritage.
                  </h2>
                  <a
                    href="/products/"
                    onClick={(e) => {
                      e.preventDefault();
                      navigate('/products/');
                    }}
                    className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#F3EAD7] px-5 py-2 text-[12.5px] font-medium text-[#263A1B] hover:bg-[#FBF7EE] transition-colors shadow-sm"
                  >
                    <span>Browse Catalogue</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </section>

            <TrustFeatureStrip />

            {/* 5. INTERACTIVE SIX-SCENE BRAND STORY */}
            <ComicStorySection />

            {/* 6. HIGHLIGHT: WHY SOILLESS & HYDROPONICS */}
            <SoillessHighlight onOpenResearchReport={() => navigate('/research/')} />

            {/* 7. SLEEK 4-COLUMN SHOP ALL COLLECTIONS */}
            <section id="collections" className="py-12 sm:py-16 bg-[#FBF7EE] border-b border-[#E2D5BE]">
              <div className="mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-10">
                <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E2D5BE] pb-4 mb-5">
                  <div>
                    <p className="font-numeric text-[10px] tracking-[0.18em] text-[#6E4F33] mb-1">
                      Shop All Collections
                    </p>
                    <h2 className="font-editorial text-[1.85rem] sm:text-[2.45rem] leading-[1.1] font-semibold text-[#263A1B]">
                      Every spice, infusion, and blend
                    </h2>
                  </div>

                  <div className="relative w-full sm:w-56">
                    <input
                      type="search"
                      value={catalogSearch}
                      onChange={(e) => setCatalogSearch(e.target.value)}
                      placeholder="Search turmeric, oil..."
                      className="w-full rounded-full border border-[#D8C9AE] bg-[#F5EFE0] pl-3.5 pr-8 py-1.5 text-[12.5px] text-[#232A1C] placeholder:text-[#7D7667] focus:border-[#263A1B] focus:outline-none"
                    />
                    <Search className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#4B5240]" aria-hidden="true" />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 mb-5">
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                    <button
                      type="button"
                      onClick={() => setSelectedCollection('all')}
                      className={`rounded-full px-3.5 py-1.5 text-[12px] font-medium cursor-pointer whitespace-nowrap shrink-0 ${
                        selectedCollection === 'all'
                          ? 'bg-[#263A1B] text-[#FBF7EE]'
                          : 'border border-[#E2D5BE] bg-[#F3EAD7]/70 text-[#2E3824] hover:bg-[#F3EAD7]'
                      }`}
                    >
                      All
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedCollection('saved')}
                      className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-[12px] font-medium cursor-pointer whitespace-nowrap shrink-0 ${
                        selectedCollection === 'saved'
                          ? 'bg-[#6A2C2E] text-[#FBF7EE]'
                          : 'border border-[#E2D5BE] bg-[#F3EAD7]/70 text-[#6A2C2E] hover:bg-[#F3EAD7]'
                      }`}
                    >
                      <Heart className={`h-3 w-3 ${selectedCollection === 'saved' ? 'fill-current' : ''}`} />
                      <span>Saved ({savedIds.length})</span>
                    </button>
                    {COLLECTIONS.map((col) => (
                      <button
                        key={col.id}
                        type="button"
                        onClick={() => setSelectedCollection(col.id)}
                        className={`rounded-full px-3.5 py-1.5 text-[12px] font-medium cursor-pointer whitespace-nowrap shrink-0 ${
                          selectedCollection === col.id
                            ? 'bg-[#263A1B] text-[#FBF7EE]'
                            : 'border border-[#E2D5BE] bg-[#F3EAD7]/70 text-[#2E3824] hover:bg-[#F3EAD7]'
                        }`}
                      >
                        {col.shortName}
                      </button>
                    ))}
                  </div>
                  <p className="hidden sm:block font-numeric text-[11.5px] text-[#6E685B] whitespace-nowrap shrink-0 tabular-nums">
                    {filteredProducts.length} items
                  </p>
                </div>

                {filteredProducts.length === 0 ? (
                  <div className="rounded-2xl border border-[#E2D5BE] bg-[#F3EAD7]/50 py-10 text-center px-4">
                    <p className="font-editorial text-[1.4rem] text-[#263A1B]">
                      {selectedCollection === 'saved'
                        ? 'No saved items yet'
                        : 'No products matched your search'}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCollection('all');
                        setCatalogSearch('');
                      }}
                      className="mt-3 rounded-full border border-[#263A1B] px-4 py-1.5 text-[12.5px] text-[#263A1B] cursor-pointer"
                    >
                      Show all collections
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4">
                    {filteredProducts.map((product) => {
                      const defaultVariant = product.variants[0];
                      const saved = savedIds.includes(product.id);
                      const slug = getProductSlug(product);
                      return (
                        <article
                          key={product.id}
                          className="group relative flex flex-col rounded-xl border border-[#E5D7BE] bg-[#F3EAD7] p-2 sm:p-2.5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_22px_rgba(38,58,27,0.08)]"
                        >
                          <button
                            type="button"
                            onClick={() => handleToggleSave(product.id)}
                            aria-label={saved ? `Remove ${product.name}` : `Save ${product.name}`}
                            className={`absolute right-3.5 top-3.5 z-10 inline-flex h-6.5 w-6.5 items-center justify-center rounded-full border transition-colors cursor-pointer ${
                              saved
                                ? 'border-[#6A2C2E] bg-[#6A2C2E] text-[#FBF7EE]'
                                : 'border-[#E2D5BE] bg-[#FBF7EE]/90 text-[#5C594E] hover:text-[#6A2C2E]'
                            }`}
                          >
                            <Heart className={`h-3 w-3 ${saved ? 'fill-current' : ''}`} />
                          </button>

                          <a
                            href={`/products/${slug}/`}
                            onClick={(e) => {
                              e.preventDefault();
                              navigate(`/products/${slug}/`);
                            }}
                            className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-[#EFE4CC]"
                          >
                            <CachedImage
                              src={product.image}
                              alt={product.imageAlt}
                              sizes="(max-width: 640px) 48vw, (max-width: 1024px) 32vw, 24vw"
                              className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                            />
                          </a>

                          <div className="pt-2 px-0.5 flex-1 flex flex-col">
                            <p className="font-numeric text-[9px] tracking-[0.12em] text-[#6E4F33] truncate">
                              {product.collectionLabel.replace('PRAKRITI ', '')}
                            </p>
                            <a
                              href={`/products/${slug}/`}
                              onClick={(e) => {
                                e.preventDefault();
                                navigate(`/products/${slug}/`);
                              }}
                              className="font-editorial text-[1.05rem] sm:text-[1.15rem] leading-[1.16] font-semibold text-[#233419] hover:text-[#6E4F33] line-clamp-1"
                            >
                              {product.name}
                            </a>
                            <p className="hidden sm:block font-editorial italic text-[12.5px] text-[#6E685B] truncate">
                              {product.botanicalName}
                            </p>

                            <div className="mt-auto pt-2 flex items-center justify-between gap-1.5">
                              <div className="truncate">
                                <span className="font-numeric text-[13px] font-medium text-[#263A1B] tabular-nums">
                                  ₹{defaultVariant.priceInr}
                                </span>
                                <span className="ml-1 text-[10px] text-[#6E685B]">
                                  {defaultVariant.weight}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleAddToBag(product, defaultVariant)}
                                className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#263A1B] text-[#FBF7EE] hover:bg-[#324A24] cursor-pointer shrink-0"
                                aria-label={`Add ${product.name} to bag`}
                              >
                                <ShoppingBag className="h-3 w-3" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}

                <p className="mt-5 text-[11px] sm:text-[11.5px] text-[#6E685B]">
                  Illustrative storefront preview pricing. Saved items and your bag persist automatically on this device.
                </p>
              </div>
            </section>

            {/* 8. MINIMAL QUALITY & OPEN RESEARCH BAND */}
            <CultivationAndQuality onOpenResearchReport={() => navigate('/research/')} />
          </>
        ) : routePath === '/products/' ? (
          <ProductsHubPage
            savedIds={savedIds}
            onToggleSave={handleToggleSave}
            onAddToBag={handleAddToBag}
            onNavigate={navigate}
          />
        ) : matchedProduct ? (
          <ProductDetailPage
            product={matchedProduct}
            isSaved={savedIds.includes(matchedProduct.id)}
            onToggleSave={handleToggleSave}
            onAddToBag={handleAddToBag}
            onNavigate={navigate}
          />
        ) : matchedSpecialSlug ? (
          <SpecialProductPage slug={matchedSpecialSlug} onNavigate={navigate} />
        ) : routePath === '/turmeric-varieties/' ? (
          <VarietiesHubPage onNavigate={navigate} />
        ) : matchedVarietySlug ? (
          <VarietyDetailPage slug={matchedVarietySlug} onNavigate={navigate} />
        ) : routePath === '/turmeric-processing-machinery/' ? (
          <MachineryHubPage onNavigate={navigate} />
        ) : matchedMachinerySlug ? (
          <EquipmentOrInputPage
            kind="machinery"
            slug={matchedMachinerySlug}
            onNavigate={navigate}
          />
        ) : matchedInputSlug ? (
          <EquipmentOrInputPage kind="input" slug={matchedInputSlug} onNavigate={navigate} />
        ) : matchedPillar ? (
          <PillarTopicPage page={matchedPillar} onNavigate={navigate} />
        ) : (
          <NotFoundPage onNavigate={navigate} />
        )}
      </div>

      {/* FOOTER (Clean internal-linking architecture for SEO, zero orphan pages) */}
      <footer className="border-t border-[#E2D5BE] bg-[#F3EAD7] py-10 sm:py-12">
        <div className="mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-2 md:grid-cols-12 gap-7 pb-8 border-b border-[#DACBAE]">
            <div className="col-span-2 md:col-span-4">
              <div className="inline-flex items-center gap-2 mb-1.5">
                <BrandCrest />
                <span className="font-editorial text-[1.4rem] font-semibold text-[#263A1B]">
                  Prakriti Spices
                </span>
              </div>
              <p className="font-editorial italic text-[16px] text-[#6E4F33]">{BRAND.tagline}</p>
              <p className="mt-2 text-[13px] leading-[1.55] text-[#45473C] max-w-xs">
                Kerala botanical house &amp; agricultural feasibility publication.
              </p>
            </div>

            <div className="md:col-span-2">
              <p className="font-numeric text-[10.5px] tracking-[0.16em] text-[#6E4F33] mb-2.5">
                Catalogue
              </p>
              <ul className="space-y-1.5 text-[13px] text-[#353C2D]">
                <li><a href="/products/" onClick={(e) => { e.preventDefault(); navigate('/products/'); }} className="hover:underline">All Products</a></li>
                <li><a href="/products/turmeric-powder/" onClick={(e) => { e.preventDefault(); navigate('/products/turmeric-powder/'); }} className="hover:underline">Turmeric Powder</a></li>
                <li><a href="/products/black-turmeric-kh2/" onClick={(e) => { e.preventDefault(); navigate('/products/black-turmeric-kh2/'); }} className="hover:underline">Black Turmeric KH-2</a></li>
                <li><a href="/products/turmeric-malabar-tea/" onClick={(e) => { e.preventDefault(); navigate('/products/turmeric-malabar-tea/'); }} className="hover:underline">Turmeric Malabar Tea</a></li>
              </ul>
            </div>

            <div className="md:col-span-3">
              <p className="font-numeric text-[10.5px] tracking-[0.16em] text-[#6E4F33] mb-2.5">
                Cultivation &amp; Guides
              </p>
              <ul className="space-y-1.5 text-[13px] text-[#353C2D]">
                <li><a href="/turmeric-farming/" onClick={(e) => { e.preventDefault(); navigate('/turmeric-farming/'); }} className="hover:underline">Turmeric Farming</a></li>
                <li><a href="/black-turmeric-farming/" onClick={(e) => { e.preventDefault(); navigate('/black-turmeric-farming/'); }} className="hover:underline">Black Turmeric Farming</a></li>
                <li><a href="/turmeric-varieties/" onClick={(e) => { e.preventDefault(); navigate('/turmeric-varieties/'); }} className="hover:underline">Turmeric Varieties</a></li>
                <li><a href="/turmeric-hydroponic-farming/" onClick={(e) => { e.preventDefault(); navigate('/turmeric-hydroponic-farming/'); }} className="hover:underline">Hydroponic Farming</a></li>
                <li><a href="/turmeric-grow-bag-farming/" onClick={(e) => { e.preventDefault(); navigate('/turmeric-grow-bag-farming/'); }} className="hover:underline">Grow-Bag Pilot</a></li>
              </ul>
            </div>

            <div className="md:col-span-3">
              <p className="font-numeric text-[10.5px] tracking-[0.16em] text-[#6E4F33] mb-2.5">
                Processing &amp; Research
              </p>
              <ul className="space-y-1.5 text-[13px] text-[#353C2D]">
                <li><a href="/turmeric-processing/" onClick={(e) => { e.preventDefault(); navigate('/turmeric-processing/'); }} className="hover:underline">Processing Workflow</a></li>
                <li><a href="/turmeric-processing-machinery/" onClick={(e) => { e.preventDefault(); navigate('/turmeric-processing-machinery/'); }} className="hover:underline">Processing Machinery</a></li>
                <li><a href="/turmeric-market-analysis/" onClick={(e) => { e.preventDefault(); navigate('/turmeric-market-analysis/'); }} className="hover:underline">Market Analysis</a></li>
                <li><a href="/turmeric-farming-profitability/" onClick={(e) => { e.preventDefault(); navigate('/turmeric-farming-profitability/'); }} className="hover:underline">Profitability Study</a></li>
                <li><a href="/research/" onClick={(e) => { e.preventDefault(); navigate('/research/'); }} className="hover:underline font-medium">Full 29-Chapter Report</a></li>
                <li><a href="/research-methodology/" onClick={(e) => { e.preventDefault(); navigate('/research-methodology/'); }} className="hover:underline">Methodology</a> · <a href="/about/" onClick={(e) => { e.preventDefault(); navigate('/about/'); }} className="hover:underline">About</a></li>
              </ul>
            </div>
          </div>

          <div className="pt-5 flex flex-wrap items-center justify-between gap-3 text-[11.5px] text-[#6E685B]">
            <p>© {new Date().getFullYear()} PRAKRITI SPICES · Kerala, India</p>
            <p className="font-numeric">en-IN · INR · Version 5.1 Research Archive</p>
          </div>
        </div>
      </footer>

      <CartDrawer
        open={cartOpen}
        entries={cartEntries}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemove}
        onClearCart={() => setCartEntries([])}
      />
    </div>
  );
}
