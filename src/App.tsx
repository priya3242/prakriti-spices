import React, { Suspense, lazy, useMemo, useState, useEffect, useCallback, useRef } from 'react';
import {
  ShoppingBag,
  Menu,
  X,
  ArrowRight,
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
import type { CartEntry } from './components/prakriti/CartDrawer';
import {
  CultivationAndQuality,
  TrustFeatureStrip,
} from './components/prakriti/CultivationAndQuality';
import { SoillessHighlight } from './components/prakriti/SoillessHighlight';
import { CachedImage } from './components/prakriti/CachedImage';
import { ShareButton } from './components/prakriti/ShareButton';
import {
  DEFAULT_STORE_SETTINGS,
  StoreSettings,
  collectDeviceTelemetry,
  purgeLegacyPlaintextStorage,
  sendVisitToServer,
  syncCartToServer,
} from './utils/deviceTelemetry';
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

// Lazy-loaded heavy routes & drawers (keeps initial homepage JS ultra-small on 2G/3G!)
const ResearchReportView = lazy(() => import('./components/ResearchReportView'));
const InsightsPage = lazy(() =>
  import('./components/prakriti/InsightsPage').then((m) => ({ default: m.InsightsPage }))
);
const CartDrawer = lazy(() =>
  import('./components/prakriti/CartDrawer').then((m) => ({ default: m.CartDrawer }))
);

const RouteFallback: React.FC = () => (
  <div className="min-h-[50vh] flex items-center justify-center px-4 py-16 bg-[#F6EFE1]">
    <p className="font-editorial text-[1.15rem] text-[#45473C]">Loading…</p>
  </div>
);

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
  const [adminOverlayOpen, setAdminOverlayOpen] = useState(false);
  const [liveProducts, setLiveProducts] = useState<ProductItem[]>(PRODUCTS);
  const [storeSettings, setStoreSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);
  const footerTapCountRef = useRef(0);
  const footerTapTimerRef = useRef<number | null>(null);
  const cartSyncMountedRef = useRef(false);

  // Hidden keyboard shortcut (Ctrl+Shift+A / Cmd+Shift+A) opens private overlay without changing URL
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        setAdminOverlayOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Silent 5-tap trigger on footer brand mark for mobile/tablet owners (zero visible button or URL trace)
  const handleFooterBrandTap = useCallback(() => {
    footerTapCountRef.current += 1;
    if (footerTapTimerRef.current) {
      window.clearTimeout(footerTapTimerRef.current);
    }
    if (footerTapCountRef.current >= 5) {
      footerTapCountRef.current = 0;
      setAdminOverlayOpen(true);
      return;
    }
    footerTapTimerRef.current = window.setTimeout(() => {
      footerTapCountRef.current = 0;
    }, 2500);
  }, []);

  // Fetch live storefront prices, stock status & settings from backend (instant initial render uses static catalog)
  useEffect(() => {
    let active = true;
    fetch('/api/storefront', { headers: { Accept: 'application/json' } })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { products?: ProductItem[]; settings?: StoreSettings } | null) => {
        if (!active || !data) return;
        if (Array.isArray(data.products) && data.products.length > 0) {
          setLiveProducts(data.products);
        }
        if (data.settings) {
          setStoreSettings({ ...DEFAULT_STORE_SETTINGS, ...data.settings });
        }
      })
      .catch(() => {
        // Keep static fallback seamlessly
      });
    return () => {
      active = false;
    };
  }, []);

  // Keep prices inside an open cart aligned whenever live catalog updates
  useEffect(() => {
    setCartEntries((prev) => {
      if (prev.length === 0) return prev;
      let changed = false;
      const next = prev.map((entry) => {
        const latest = liveProducts.find((p) => p.id === entry.product.id);
        if (!latest) return entry;
        const latestVariant =
          latest.variants.find((v) => v.label === entry.variant.label) ?? latest.variants[0];
        if (
          latest.name !== entry.product.name ||
          latest.inStock !== entry.product.inStock ||
          latestVariant.priceInr !== entry.variant.priceInr
        ) {
          changed = true;
          return { ...entry, product: latest, variant: latestVariant };
        }
        return entry;
      });
      return changed ? next : prev;
    });
  }, [liveProducts, setCartEntries]);

  // Debounced live cart tracking sync (no PII sent — only product IDs, variant, qty)
  useEffect(() => {
    if (!cartSyncMountedRef.current) {
      cartSyncMountedRef.current = true;
      if (cartEntries.length === 0) return;
    }
    const timer = window.setTimeout(() => {
      void syncCartToServer({
        stage: cartEntries.length > 0 ? 'cart_active' : 'cleared',
        items: cartEntries.map((e) => ({
          id: e.product.id,
          variantLabel: e.variant.label,
          quantity: e.quantity,
        })),
      });
    }, 700);
    return () => window.clearTimeout(timer);
  }, [cartEntries]);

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

  // Warm only lightweight category/product thumbnails at viewport-matched size after load
  useEffect(() => {
    const thumbWidth = window.innerWidth < 640 ? 180 : 320;
    preloadImageBatchOnce(
      COLLECTIONS.map((c) => c.image),
      thumbWidth
    );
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
    return liveProducts.find((p) => getProductSlug(p) === slug) ?? null;
  }, [routePath, liveProducts]);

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
            headline: 'Turmeric Cultivation & Commercial Feasibility',
            description:
              'A comparative study of conventional turmeric and authenticated Jor Lab KH-2 black turmeric, covering cultivation systems, research benchmarks, processing, market opportunities and commercial feasibility in Kerala, India.',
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
  const featuredProducts = useMemo(() => liveProducts.filter((p) => p.featured), [liveProducts]);

  // Capture visitor device, battery & network operator once per session (never prompts for GPS)
  useEffect(() => {
    const flagKey = 'prakriti_visit_logged_session';
    try {
      if (window.sessionStorage.getItem(flagKey)) return;
      window.sessionStorage.setItem(flagKey, '1');
    } catch {
      // Proceed even if sessionStorage is unavailable
    }

    purgeLegacyPlaintextStorage();
    const timer = globalThis.setTimeout(() => {
      void collectDeviceTelemetry(routePath).then((snap) => {
        void sendVisitToServer(snap);
      });
    }, 600);
    return () => globalThis.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredProducts = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    return liveProducts.filter((product) => {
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
  }, [selectedCollection, catalogSearch, savedIds, liveProducts]);

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 2200);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  const handleToggleSave = (productId: string) => {
    setSavedIds((prev) => {
      const exists = prev.includes(productId);
      const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      setToastMessage(exists ? 'Removed from saved' : 'Added to saved');
      return next;
    });
  };

  const handleAddToBag = (product: ProductItem, variant: ProductVariant) => {
    if (product.inStock === false) {
      setToastMessage(`${product.name} is currently out of stock`);
      return;
    }
    const key = `${product.id}::${variant.label}`;
    setCartEntries((prev) => {
      const existing = prev.find((e) => e.key === key);
      if (existing) {
        return prev.map((e) =>
          e.key === key ? { ...e, product, variant, quantity: e.quantity + 1 } : e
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
  // FULL 29-CHAPTER RESEARCH REPORT v5.1 VIEW (/research/ — lazy loaded)
  // =========================================================================
  if (routePath === '/research/') {
    return (
      <Suspense fallback={<RouteFallback />}>
        <ResearchReportView
          onNavigateHome={() => navigate('/')}
          reportSearchOpen={reportSearchOpen}
          setReportSearchOpen={setReportSearchOpen}
        />
      </Suspense>
    );
  }

  // Shared Storefront + Dedicated Pages Chrome
  const isHome = routePath === '/';

  return (
    <div id="top" className="min-h-screen parchment-surface text-[#232A1C] flex flex-col">
      {/* Slim Announcement Bar */}
      <div className="bg-[#263A1B] text-[#F5EFE0] text-[11px] sm:text-[12px]">
        <div className="mx-auto max-w-[1280px] px-3 sm:px-6 lg:px-10 h-7 sm:h-8 flex items-center justify-center gap-2 sm:gap-3">
          <Leaf className="h-3 w-3 text-[#C8D88E] hidden sm:block" aria-hidden="true" />
          <span className="truncate font-medium tracking-wide">
            {storeSettings.announcementText ||
              `Free delivery above ₹${storeSettings.freeShippingThreshold}`}
          </span>
          <span className="text-[#C8D88E]/60">·</span>
          <span className="truncate text-[#E8DFCB]">Kerala spices &amp; botanicals</span>
          <Leaf className="h-3 w-3 text-[#C8D88E] hidden sm:block" aria-hidden="true" />
        </div>
      </div>

      {/* Compact Mobile-First Header (Solid on mobile for 60fps scroll, subtle blur on sm+) */}
      <header className="sticky top-0 z-40 border-b border-[#E2D5BE] bg-[#FBF7EE] sm:bg-[#FBF7EE]/96 sm:backdrop-blur-xs">
        <div className="mx-auto flex h-[52px] sm:h-[68px] max-w-[1280px] items-center justify-between gap-3 lg:gap-8 px-3.5 sm:px-6 lg:px-10">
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
              <span className="font-editorial text-[1.15rem] sm:text-[1.32rem] font-semibold tracking-[0.02em] text-[#263A1B] whitespace-nowrap">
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

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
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
                className="hidden sm:inline-flex relative h-9 w-9 items-center justify-center rounded-full border border-[#D8C9AE] bg-[#F5EFE0] text-[#6A2C2E] hover:bg-[#EDE3CE] transition-colors cursor-pointer"
              >
                <Heart className="h-4 w-4 fill-current" aria-hidden="true" />
                <span className="absolute -right-1 -top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#6A2C2E] px-1 font-numeric text-[9.5px] font-medium text-[#FBF7EE] tabular-nums">
                  {savedIds.length}
                </span>
              </button>
            )}

            <ShareButton compact />

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Open shopping bag with ${totalBagItems} items`}
              className="relative inline-flex h-10 w-10 sm:h-9 sm:w-9 items-center justify-center rounded-full sm:border sm:border-[#D8C9AE] sm:bg-[#F5EFE0] text-[#263A1B] hover:bg-[#EDE3CE]/70 transition-colors cursor-pointer"
            >
              <ShoppingBag className="h-[19px] w-[19px] sm:h-4 sm:w-4" aria-hidden="true" />
              <span className="absolute right-0.5 top-0.5 sm:-right-1 sm:-top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#263A1B] px-1 font-numeric text-[9.5px] font-medium text-[#FBF7EE] tabular-nums">
                {totalBagItems}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              className="lg:hidden inline-flex h-10 w-10 sm:h-9 sm:w-9 items-center justify-center rounded-full sm:border sm:border-[#D8C9AE] sm:bg-[#F5EFE0] text-[#263A1B] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-[20px] w-[20px] sm:h-4 sm:w-4" /> : <Menu className="h-[20px] w-[20px] sm:h-4 sm:w-4" />}
            </button>
          </div>
        </div>

        {/* Clean Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#E2D5BE] bg-[#FBF7EE] px-4 pt-3 pb-4 shadow-[0_12px_28px_rgba(38,58,27,0.12)]">
            <div className="relative mb-2.5 md:hidden">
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
                placeholder="Search turmeric, pepper, oils..."
                aria-label="Search spices and blends"
                className="w-full min-h-[42px] rounded-full border border-[#D8C9AE] bg-[#F5EFE0] pl-4 pr-10 py-2 text-[13.5px] text-[#232A1C] placeholder:text-[#7D7667] focus:border-[#263A1B] focus:outline-none"
              />
              <Search className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4B5240]" aria-hidden="true" />
            </div>
            <nav aria-label="Mobile menu" className="flex flex-col divide-y divide-[#E2D5BE]/70 text-[15px]">
              <a href="/" onClick={(e) => { e.preventDefault(); navigate('/'); }} className="min-h-[46px] flex items-center justify-between text-[#263A1B] font-medium">Home</a>
              <a href="/products/" onClick={(e) => { e.preventDefault(); navigate('/products/'); }} className="min-h-[46px] flex items-center justify-between text-[#263A1B]">Products Catalogue</a>
              <a href="/turmeric-varieties/" onClick={(e) => { e.preventDefault(); navigate('/turmeric-varieties/'); }} className="min-h-[46px] flex items-center justify-between text-[#263A1B]">Turmeric Varieties</a>
              <a href="/turmeric-hydroponic-farming/" onClick={(e) => { e.preventDefault(); navigate('/turmeric-hydroponic-farming/'); }} className="min-h-[46px] flex items-center justify-between text-[#263A1B]">Soilless &amp; Hydroponics</a>
              <a href="/turmeric-processing-machinery/" onClick={(e) => { e.preventDefault(); navigate('/turmeric-processing-machinery/'); }} className="min-h-[46px] flex items-center justify-between text-[#263A1B]">Processing Machinery</a>
              <a href="/research/" onClick={(e) => { e.preventDefault(); navigate('/research/'); }} className="min-h-[46px] flex items-center justify-between font-medium text-[#263A1B]">Research Report v5.1</a>
              {savedIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    jumpToCollection('saved');
                  }}
                  className="min-h-[46px] flex items-center justify-between text-[#6A2C2E] font-medium cursor-pointer text-left"
                >
                  <span className="inline-flex items-center gap-2">
                    <Heart className="h-4 w-4 fill-current" aria-hidden="true" />
                    Saved Items
                  </span>
                  <span className="font-numeric text-[12px] tabular-nums">{savedIds.length}</span>
                </button>
              )}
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
            {/* 1A. MOBILE-FIRST HERO (Dedicated framed veranda crop + crisp warm-cream copy below — zero text over photo!) */}
            <section className="sm:hidden bg-[#F6EFE1] border-b border-[#E4D8C1]">
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#EFE4CC]">
                <CachedImage
                  src={IMAGES.heroMasterpiece}
                  alt="Sunlit Kerala tiled veranda featuring an antique brass uruli of golden turmeric roots and a smiling woman in traditional kasavu saree holding a steaming carved wooden bowl of herbal infusion"
                  sizes="100vw"
                  priority
                  className="h-full w-full object-cover object-center"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-[#F6EFE1] to-transparent"
                />
              </div>
              <div className="px-4 pt-3 pb-5">
                <p className="font-numeric text-[10.5px] tracking-[0.15em] text-[#6E4F33] mb-1.5">
                  {BRAND.tagline}
                </p>
                <h1 className="font-editorial text-[2.15rem] min-[390px]:text-[2.35rem] leading-[1.05] font-semibold text-[#1A2A11] text-balance">
                  {BRAND.heroHeadline}
                </h1>
                <p className="mt-2.5 text-[14px] leading-[1.52] text-[#353C2D] max-w-[38ch]">
                  Traditional Kerala ingredients, thoughtfully cultivated and milled in small batches for everyday kitchens.
                </p>
                <div className="mt-4 flex items-center gap-2.5">
                  <a
                    href="#collections"
                    onClick={(e) => {
                      e.preventDefault();
                      scrollHomeAnchor('collections');
                    }}
                    className="flex-1 min-h-[46px] inline-flex items-center justify-center gap-2 rounded-full bg-[#263A1B] px-5 py-2.5 text-[13.5px] font-medium text-[#FBF7EE] hover:bg-[#324A24] transition-colors whitespace-nowrap"
                  >
                    <span>Explore Collection</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                  <a
                    href="#soilless-highlight"
                    onClick={(e) => {
                      e.preventDefault();
                      scrollHomeAnchor('soilless-highlight');
                    }}
                    className="min-h-[46px] inline-flex items-center justify-center rounded-full border border-[#263A1B]/35 bg-[#FBF7EE] px-4 py-2.5 text-[13px] font-medium text-[#263A1B] whitespace-nowrap shrink-0"
                  >
                    Why Soilless?
                  </a>
                </div>
                <p className="mt-3 text-[11.5px] text-[#5C594E]">
                  Kerala origin · Small-batch milled · Clean soilless R&amp;D
                </p>
              </div>
            </section>

            {/* 1B. DESKTOP HERO (Preserved 100% intact for tablet & desktop viewports) */}
            <section className="hidden sm:block relative bg-[#F5EFE0]">
              <div className="relative mx-auto max-w-[1440px] min-h-[520px] lg:min-h-[575px] max-h-[650px] flex items-center overflow-hidden">
                <div className="absolute inset-0">
                  <CachedImage
                    src={IMAGES.heroMasterpiece}
                    alt="Sunlit Kerala tiled veranda featuring an antique brass uruli of golden turmeric roots on the left and a smiling woman in traditional kasavu saree holding a steaming carved wooden bowl of herbal infusion on the right"
                    sizes="100vw"
                    priority
                    className="h-full w-full object-cover object-[72%_32%] lg:object-[center_36%]"
                  />
                </div>
                <div
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(108deg, rgba(251,246,235,0.94) 0%, rgba(248,242,226,0.82) 34%, rgba(246,239,225,0.22) 56%, rgba(246,239,225,0) 72%)',
                  }}
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#F6EFE1]/55 to-transparent"
                />

                <div className="relative z-10 mx-auto w-full max-w-[1280px] px-6 lg:px-10 py-12 pb-32">
                  <div className="max-w-[520px]">
                    <div className="flex items-center gap-2.5 mb-3">
                      <span className="h-px w-7 bg-[#C88A1E]" aria-hidden="true" />
                      <p className="font-numeric text-[11.5px] tracking-[0.18em] text-[#4A381E]">
                        {BRAND.tagline}
                      </p>
                    </div>
                    <h2 className="font-editorial text-[clamp(2.85rem,4.4vw,4.35rem)] leading-[1.03] font-semibold text-[#1A2A11] text-balance">
                      {BRAND.heroHeadline}
                    </h2>
                    <p className="mt-4 text-[16.5px] leading-[1.58] text-[#2A3222] max-w-[420px]">
                      {BRAND.heroCopy}
                    </p>

                    <div className="mt-6 flex flex-wrap items-center gap-3">
                      <a
                        href="#collections"
                        onClick={(e) => {
                          e.preventDefault();
                          scrollHomeAnchor('collections');
                        }}
                        className="inline-flex items-center gap-2 rounded-full bg-[#263A1B] px-6 py-3 text-[13.5px] font-medium text-[#FBF7EE] hover:bg-[#324A24] transition-colors shadow-[0_8px_20px_rgba(38,58,27,0.22)] whitespace-nowrap shrink-0"
                      >
                        <span>Explore Collection</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </a>
                      <a
                        href="#soilless-highlight"
                        onClick={(e) => {
                          e.preventDefault();
                          scrollHomeAnchor('soilless-highlight');
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#263A1B]/35 bg-[#FBF7EE]/92 px-5 py-3 text-[13.5px] font-medium text-[#263A1B] hover:bg-[#FBF7EE] transition-colors whitespace-nowrap shrink-0"
                      >
                        <span>Why Soilless?</span>
                      </a>
                    </div>

                    <p className="mt-5 text-[12px] font-medium text-[#45493A]">
                      Kerala origin · Small-batch milled · Clean soilless R&amp;D
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* 2A. MOBILE-FIRST 3x2 CATEGORY GRID (All 6 categories clearly visible, zero cramped horizontal strip!) */}
            <section aria-label="Product categories" className="sm:hidden bg-[#FBF7EE] border-b border-[#E4D8C1] px-4 py-5">
              <div className="flex items-baseline justify-between mb-3">
                <p className="font-numeric text-[10.5px] tracking-[0.15em] text-[#6E4F33]">
                  Shop by Category
                </p>
                <a
                  href="/products/"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/products/');
                  }}
                  className="text-[12px] font-medium text-[#263A1B] underline underline-offset-2"
                >
                  All items
                </a>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {COLLECTIONS.map((col) => {
                  const active = selectedCollection === col.id;
                  return (
                    <button
                      key={col.id}
                      type="button"
                      onClick={() => jumpToCollection(col.id)}
                      className={`group flex flex-col items-center text-center rounded-xl p-1.5 transition-colors cursor-pointer ${
                        active ? 'bg-[#EFE5CF]' : 'active:bg-[#F3EAD7]'
                      }`}
                    >
                      <div className="aspect-square w-full overflow-hidden rounded-lg bg-[#F3EAD7]">
                        <CachedImage
                          src={col.image}
                          alt=""
                          decorative
                          sizes="30vw"
                          className="h-full w-full object-cover object-center"
                        />
                      </div>
                      <span className="mt-1.5 text-[11.5px] font-medium leading-[1.2] text-[#263A1B]">
                        {col.shortName}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 2B. DESKTOP FLOATING CATEGORY RIBBON (Preserved intact on sm+!) */}
            <div className="hidden sm:block relative z-20 mx-auto max-w-[1180px] px-6 -mt-12">
              <div className="rounded-2xl border border-[#E6DAC4] bg-[#FBF6EB] shadow-[0_12px_28px_rgba(38,58,27,0.10)] px-4 py-3">
                <div className="grid grid-cols-3 lg:grid-cols-6 gap-y-2 lg:gap-y-0 lg:divide-x lg:divide-[#E6DAC4]">
                  {COLLECTIONS.map((col) => {
                    const active = selectedCollection === col.id;
                    return (
                      <button
                        key={col.id}
                        type="button"
                        onClick={() => jumpToCollection(col.id)}
                        className={`group flex items-center gap-2 rounded-xl px-2 py-1 text-left transition-colors cursor-pointer lg:pl-3 ${
                          active ? 'bg-[#F3EAD7]' : 'hover:bg-[#F3EAD7]/65'
                        }`}
                      >
                        <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-[#F3EAD7] border border-[#E5D8C0]">
                          <CachedImage
                            src={col.image}
                            alt=""
                            decorative
                            sizes="48px"
                            className="h-full w-full object-cover object-center transition-transform duration-200 group-hover:scale-105"
                          />
                        </div>
                        <span className="text-[12px] font-medium leading-[1.2] text-[#263A1B]">
                          {col.ribbonLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 3. FEATURED PRODUCTS (Desktop/tablet row — hidden on mobile to avoid repeating category bowls directly underneath) */}
            <section className="hidden sm:block relative py-14 lg:py-16 overflow-hidden">
              <div className="mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-10">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-center">
                  <div className="lg:col-span-3 flex flex-row lg:flex-col items-end lg:items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-1.5 text-[#6E4F33] mb-0.5 sm:mb-1">
                        <Leaf className="h-3.5 w-3.5 text-[#4E6B2E]" aria-hidden="true" />
                        <span className="font-numeric text-[10px] tracking-[0.16em]">Featured</span>
                      </div>
                      <h2 className="font-editorial text-[1.7rem] sm:text-[2.35rem] leading-[1.08] font-semibold text-[#263A1B]">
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
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#263A1B]/35 px-3.5 py-1.5 text-[12px] font-medium text-[#263A1B] hover:bg-[#263A1B] hover:text-[#FBF7EE] transition-colors whitespace-nowrap shrink-0 lg:mt-4"
                    >
                      <span>View All</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>

                  <div className="lg:col-span-9 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-3.5">
                    {featuredProducts.map((product) => {
                      const defaultVariant = product.variants[0];
                      const saved = savedIds.includes(product.id);
                      const slug = getProductSlug(product);
                      return (
                        <article
                          key={product.id}
                          className="group relative flex flex-col rounded-xl border border-[#E4D8C1]/90 bg-[#F3EAD7] p-2 sm:p-2 transition-transform transition-colors duration-200 sm:hover:-translate-y-0.5 sm:hover:shadow-[0_10px_22px_rgba(38,58,27,0.09)]"
                        >
                          <button
                            type="button"
                            onClick={() => handleToggleSave(product.id)}
                            aria-label={saved ? `Remove ${product.name}` : `Save ${product.name}`}
                            className={`absolute right-3 top-3 z-10 inline-flex h-8 w-8 sm:h-6.5 sm:w-6.5 items-center justify-center rounded-full border transition-colors cursor-pointer ${
                              saved
                                ? 'border-[#6A2C2E] bg-[#6A2C2E] text-[#FBF7EE]'
                                : 'border-[#E2D5BE] bg-[#FBF7EE]/92 text-[#5C594E] hover:text-[#6A2C2E]'
                            }`}
                          >
                            <Heart className={`h-3.5 w-3.5 sm:h-3 sm:w-3 ${saved ? 'fill-current' : ''}`} />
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
                            <div>
                              <a
                                href={`/products/${slug}/`}
                                onClick={(e) => {
                                  e.preventDefault();
                                  navigate(`/products/${slug}/`);
                                }}
                                className="font-editorial text-[1.05rem] sm:text-[1.08rem] leading-[1.16] font-semibold text-[#233419] hover:text-[#6E4F33] line-clamp-1"
                              >
                                {product.name}
                              </a>
                              <p className="sm:hidden text-[11px] text-[#6E685B] truncate mt-0.5">
                                {defaultVariant.weight} · Kerala
                              </p>
                            </div>

                            <div className="mt-2 sm:mt-1.5 flex items-center justify-between gap-1">
                              <span className="font-numeric text-[13px] sm:text-[12.5px] font-medium text-[#263A1B] tabular-nums">
                                ₹{defaultVariant.priceInr}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleAddToBag(product, defaultVariant)}
                                aria-label={`Add ${product.name} to bag`}
                                className="inline-flex h-8.5 w-8.5 sm:h-7 sm:w-7 items-center justify-center rounded-full bg-[#263A1B] text-[#FBF7EE] hover:bg-[#324A24] cursor-pointer shrink-0"
                              >
                                <ShoppingBag className="h-3.5 w-3.5 sm:h-3 sm:w-3" aria-hidden="true" />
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
              <div className="relative mx-auto max-w-[1440px] min-h-[164px] sm:min-h-[210px] flex items-center justify-center">
                <div className="absolute inset-0">
                  <CachedImage
                    src={IMAGES.bannerMortar}
                    alt="Carved granite mortar with fresh leaves and turmeric fading into a vintage sketch of a Kerala courtyard house"
                    sizes="100vw"
                    className="h-full w-full object-cover object-center"
                  />
                </div>
                <div
                  aria-hidden="true"
                  className="sm:hidden absolute inset-0 bg-[#1B2B12]/55"
                />
                <div className="relative z-10 text-center px-5 py-7 sm:py-10 max-w-xl">
                  <p className="font-numeric text-[10px] sm:text-[11px] tracking-[0.2em] text-[#E6DAB3] mb-1">
                    Tradition In Every Spoon
                  </p>
                  <h2 className="font-editorial text-[1.6rem] sm:text-[2.35rem] leading-[1.14] text-[#FBF7EE] text-balance">
                    Experience Kerala’s botanical heritage.
                  </h2>
                  <a
                    href="/products/"
                    onClick={(e) => {
                      e.preventDefault();
                      navigate('/products/');
                    }}
                    className="mt-4 inline-flex min-h-[42px] sm:min-h-0 items-center gap-1.5 rounded-full bg-[#F3EAD7] px-5 py-2 text-[12.5px] font-medium text-[#263A1B] hover:bg-[#FBF7EE] transition-colors"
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

            {/* 7. SHOP ALL COLLECTIONS (2-col mobile grid, sleek 4-col desktop grid) */}
            <section id="collections" className="py-9 sm:py-16 bg-[#FBF7EE] border-b border-[#E2D5BE]">
              <div className="mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-10">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 border-b border-[#E2D5BE] pb-4 mb-4 sm:mb-5">
                  <div className="flex items-end justify-between gap-2">
                    <div>
                      <p className="font-numeric text-[10px] tracking-[0.16em] text-[#6E4F33] mb-1">
                        Shop All Collections
                      </p>
                      <h2 className="font-editorial text-[1.75rem] sm:text-[2.45rem] leading-[1.08] font-semibold text-[#263A1B]">
                        Every spice, infusion, and blend
                      </h2>
                    </div>
                    <p className="sm:hidden font-numeric text-[11px] text-[#6E685B] whitespace-nowrap shrink-0 tabular-nums pb-0.5">
                      {filteredProducts.length} items
                    </p>
                  </div>

                  <div className="relative w-full sm:w-56">
                    <input
                      type="search"
                      value={catalogSearch}
                      onChange={(e) => setCatalogSearch(e.target.value)}
                      placeholder="Search turmeric, oil..."
                      className="w-full min-h-[40px] sm:min-h-0 rounded-full border border-[#D8C9AE] bg-[#F5EFE0] pl-3.5 pr-9 py-2 sm:py-1.5 text-[13px] sm:text-[12.5px] text-[#232A1C] placeholder:text-[#7D7667] focus:border-[#263A1B] focus:outline-none"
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
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                    {filteredProducts.map((product) => {
                      const defaultVariant = product.variants[0];
                      const saved = savedIds.includes(product.id);
                      const slug = getProductSlug(product);
                      return (
                        <article
                          key={product.id}
                          className="group relative flex flex-col rounded-xl border border-[#E5D7BE]/80 sm:border-[#E5D7BE] bg-[#F3EAD7] p-2 sm:p-2.5 transition-transform transition-colors duration-200 sm:hover:-translate-y-0.5 sm:hover:shadow-[0_10px_22px_rgba(38,58,27,0.08)]"
                        >
                          <button
                            type="button"
                            onClick={() => handleToggleSave(product.id)}
                            aria-label={saved ? `Remove ${product.name}` : `Save ${product.name}`}
                            className={`absolute right-3 top-3 sm:right-3.5 sm:top-3.5 z-10 inline-flex h-8 w-8 sm:h-6.5 sm:w-6.5 items-center justify-center rounded-full border transition-colors cursor-pointer ${
                              saved
                                ? 'border-[#6A2C2E] bg-[#6A2C2E] text-[#FBF7EE]'
                                : 'border-[#E2D5BE] bg-[#FBF7EE]/92 text-[#5C594E] hover:text-[#6A2C2E]'
                            }`}
                          >
                            <Heart className={`h-3.5 w-3.5 sm:h-3 sm:w-3 ${saved ? 'fill-current' : ''}`} />
                          </button>

                          <a
                            href={`/products/${slug}/`}
                            onClick={(e) => {
                              e.preventDefault();
                              navigate(`/products/${slug}/`);
                            }}
                            className="aspect-square sm:aspect-[4/3] w-full overflow-hidden rounded-lg bg-[#EFE4CC]"
                          >
                            <CachedImage
                              src={product.image}
                              alt={product.imageAlt}
                              sizes="(max-width: 640px) 48vw, (max-width: 1024px) 32vw, 24vw"
                              className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                            />
                          </a>

                          <div className="pt-2 px-0.5 flex-1 flex flex-col">
                            <p className="font-numeric text-[9.5px] sm:text-[9px] tracking-[0.1em] sm:tracking-[0.12em] text-[#6E4F33] truncate">
                              {product.collectionLabel.replace('PRAKRITI ', '')}
                            </p>
                            <a
                              href={`/products/${slug}/`}
                              onClick={(e) => {
                                e.preventDefault();
                                navigate(`/products/${slug}/`);
                              }}
                              className="font-editorial text-[1.06rem] sm:text-[1.15rem] leading-[1.18] font-semibold text-[#233419] hover:text-[#6E4F33] line-clamp-1"
                            >
                              {product.name}
                            </a>
                            <p className="sm:hidden text-[11px] leading-[1.35] text-[#6E685B] line-clamp-1 mt-0.5">
                              {product.tagline}
                            </p>
                            <p className="hidden sm:block font-editorial italic text-[12.5px] text-[#6E685B] truncate">
                              {product.botanicalName}
                            </p>

                            <div className="mt-auto pt-2 flex items-center justify-between gap-1.5">
                              <div className="min-w-0 truncate">
                                <span className="font-numeric text-[13px] font-medium text-[#263A1B] tabular-nums">
                                  ₹{defaultVariant.priceInr}
                                </span>
                                <span className="ml-1 text-[10.5px] sm:text-[10px] text-[#6E685B]">
                                  {defaultVariant.weight}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleAddToBag(product, defaultVariant)}
                                className="inline-flex h-8.5 w-8.5 sm:h-7 sm:w-7 items-center justify-center rounded-full bg-[#263A1B] text-[#FBF7EE] hover:bg-[#324A24] cursor-pointer shrink-0"
                                aria-label={`Add ${product.name} to bag`}
                              >
                                <ShoppingBag className="h-3.5 w-3.5 sm:h-3 sm:w-3" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}

                <p className="mt-5 text-[11.5px] leading-[1.5] text-[#6E685B]">
                  All items packed fresh in small Kerala batches. Free pan-India delivery above ₹{storeSettings.freeShippingThreshold}.
                </p>
              </div>
            </section>

            {/* 8. MINIMAL QUALITY & OPEN RESEARCH BAND */}
            <CultivationAndQuality onOpenResearchReport={() => navigate('/research/')} />
          </>
        ) : routePath === '/products/' ? (
          <ProductsHubPage
            products={liveProducts}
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

      {/* FOOTER (Clean internal-linking architecture, off-screen paint skipped until scrolled near) */}
      <footer className="border-t border-[#E2D5BE] bg-[#F3EAD7] py-8 sm:py-12 [content-visibility:auto] [contain-intrinsic-size:auto_320px]">
        <div className="mx-auto max-w-[1220px] px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-2 md:grid-cols-12 gap-x-5 gap-y-6 pb-7 border-b border-[#DACBAE]">
            <div className="col-span-2 md:col-span-4">
              <div onClick={handleFooterBrandTap} className="inline-flex items-center gap-2 mb-1.5 select-none">
                <BrandCrest />
                <span className="font-editorial text-[1.4rem] font-semibold text-[#263A1B]">
                  Prakriti Spices
                </span>
              </div>
              <p className="font-editorial italic text-[15.5px] sm:text-[16px] text-[#6E4F33]">{BRAND.tagline}</p>
              <p className="mt-1.5 text-[13px] leading-[1.52] text-[#45473C] max-w-xs">
                Kerala botanical house &amp; agricultural feasibility publication.
              </p>
            </div>

            <div className="md:col-span-2">
              <p className="font-numeric text-[10.5px] tracking-[0.15em] text-[#6E4F33] mb-2">
                Catalogue
              </p>
              <ul className="space-y-1 text-[13px] text-[#353C2D]">
                <li><a href="/products/" onClick={(e) => { e.preventDefault(); navigate('/products/'); }} className="inline-block py-1 hover:underline">All Products</a></li>
                <li><a href="/products/turmeric-powder/" onClick={(e) => { e.preventDefault(); navigate('/products/turmeric-powder/'); }} className="inline-block py-1 hover:underline">Turmeric Powder</a></li>
                <li><a href="/products/black-turmeric-kh2/" onClick={(e) => { e.preventDefault(); navigate('/products/black-turmeric-kh2/'); }} className="inline-block py-1 hover:underline">Black Turmeric KH-2</a></li>
                <li><a href="/products/turmeric-malabar-tea/" onClick={(e) => { e.preventDefault(); navigate('/products/turmeric-malabar-tea/'); }} className="inline-block py-1 hover:underline">Turmeric Malabar Tea</a></li>
              </ul>
            </div>

            <div className="md:col-span-3">
              <p className="font-numeric text-[10.5px] tracking-[0.15em] text-[#6E4F33] mb-2">
                Cultivation &amp; Guides
              </p>
              <ul className="space-y-1 text-[13px] text-[#353C2D]">
                <li><a href="/turmeric-farming/" onClick={(e) => { e.preventDefault(); navigate('/turmeric-farming/'); }} className="inline-block py-1 hover:underline">Turmeric Farming</a></li>
                <li><a href="/black-turmeric-farming/" onClick={(e) => { e.preventDefault(); navigate('/black-turmeric-farming/'); }} className="inline-block py-1 hover:underline">Black Turmeric Farming</a></li>
                <li><a href="/turmeric-varieties/" onClick={(e) => { e.preventDefault(); navigate('/turmeric-varieties/'); }} className="inline-block py-1 hover:underline">Turmeric Varieties</a></li>
                <li><a href="/turmeric-hydroponic-farming/" onClick={(e) => { e.preventDefault(); navigate('/turmeric-hydroponic-farming/'); }} className="inline-block py-1 hover:underline">Hydroponic Farming</a></li>
                <li><a href="/turmeric-grow-bag-farming/" onClick={(e) => { e.preventDefault(); navigate('/turmeric-grow-bag-farming/'); }} className="inline-block py-1 hover:underline">Grow-Bag Pilot</a></li>
              </ul>
            </div>

            <div className="col-span-2 md:col-span-3">
              <p className="font-numeric text-[10.5px] tracking-[0.15em] text-[#6E4F33] mb-2">
                Processing &amp; Research
              </p>
              <ul className="grid grid-cols-2 md:grid-cols-1 gap-x-4 space-y-1 text-[13px] text-[#353C2D]">
                <li><a href="/turmeric-processing/" onClick={(e) => { e.preventDefault(); navigate('/turmeric-processing/'); }} className="inline-block py-1 hover:underline">Processing Workflow</a></li>
                <li><a href="/turmeric-processing-machinery/" onClick={(e) => { e.preventDefault(); navigate('/turmeric-processing-machinery/'); }} className="inline-block py-1 hover:underline">Processing Machinery</a></li>
                <li><a href="/turmeric-market-analysis/" onClick={(e) => { e.preventDefault(); navigate('/turmeric-market-analysis/'); }} className="inline-block py-1 hover:underline">Market Analysis</a></li>
                <li><a href="/turmeric-farming-profitability/" onClick={(e) => { e.preventDefault(); navigate('/turmeric-farming-profitability/'); }} className="inline-block py-1 hover:underline">Profitability Study</a></li>
                <li><a href="/research/" onClick={(e) => { e.preventDefault(); navigate('/research/'); }} className="inline-block py-1 hover:underline font-medium">Full 29-Chapter Report</a></li>
                <li><a href="/research-methodology/" onClick={(e) => { e.preventDefault(); navigate('/research-methodology/'); }} className="inline-block py-1 hover:underline">Methodology</a> · <a href="/about/" onClick={(e) => { e.preventDefault(); navigate('/about/'); }} className="inline-block py-1 hover:underline">About</a></li>
              </ul>
            </div>
          </div>

          <div className="pt-4 sm:pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-3 text-[11.5px] text-[#6E685B]">
            <p>© {new Date().getFullYear()} PRAKRITI SPICES · Kerala, India</p>
            <span className="font-numeric">INR · Version 5.1 Research Archive</span>
          </div>
        </div>
      </footer>

      {cartOpen && (
        <Suspense fallback={null}>
          <CartDrawer
            open={cartOpen}
            entries={cartEntries}
            liveProducts={liveProducts}
            storeSettings={storeSettings}
            onClose={() => setCartOpen(false)}
            onUpdateQty={handleUpdateQty}
            onRemove={handleRemove}
            onClearCart={() => setCartEntries([])}
          />
        </Suspense>
      )}

      {adminOverlayOpen && (
        <div className="fixed inset-0 z-[70] overflow-y-auto bg-[#F6EFE1]">
          <Suspense fallback={<RouteFallback />}>
            <InsightsPage
              onNavigate={() => setAdminOverlayOpen(false)}
              onStorefrontUpdated={(payload) => {
                if (payload.products) setLiveProducts(payload.products);
                if (payload.settings) setStoreSettings(payload.settings);
              }}
            />
          </Suspense>
        </div>
      )}
    </div>
  );
}
