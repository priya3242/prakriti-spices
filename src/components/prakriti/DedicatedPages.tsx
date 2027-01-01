import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  Heart,
  ShoppingBag,
  Check,
  AlertCircle,
  BookOpen,
} from 'lucide-react';
import { PRODUCTS, ProductItem, ProductVariant } from '../../data/prakritiCatalog';
import {
  getProductSlug,
  INPUT_MATERIALS_DIRECTORY,
  LAST_VERIFIED_DATE,
  MACHINERY_DIRECTORY,
  PillarPageEntry,
  SPECIAL_SEO_PRODUCTS,
  VARIETY_DIRECTORY,
} from '../../data/seoDirectory';
import { getImageSeoBySrc } from '../../data/imageSeoCatalog';
import { CachedImage } from './CachedImage';

interface NavProps {
  onNavigate: (path: string) => void;
}

const Breadcrumbs: React.FC<{
  items: { label: string; path?: string }[];
  onNavigate: (path: string) => void;
}> = ({ items, onNavigate }) => (
  <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-1.5 text-[12px] text-[#6E685B]">
    {items.map((item, idx) => (
      <React.Fragment key={item.label}>
        {idx > 0 && <ChevronRight className="h-3.5 w-3.5 text-[#B4A78E]" aria-hidden="true" />}
        {item.path ? (
          <a
            href={item.path}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(item.path!);
            }}
            className="hover:text-[#263A1B] hover:underline whitespace-nowrap"
          >
            {item.label}
          </a>
        ) : (
          <span className="font-medium text-[#263A1B] truncate">{item.label}</span>
        )}
      </React.Fragment>
    ))}
  </nav>
);

const PageShell: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <main className="mx-auto max-w-[1180px] px-4 sm:px-6 lg:px-10 py-6 sm:py-12 min-h-[60vh]">
    {children}
  </main>
);

/** Dedicated SEO Product Detail Page: /products/{slug}/ */
export const ProductDetailPage: React.FC<
  NavProps & {
    product: ProductItem;
    isSaved: boolean;
    onToggleSave: (id: string) => void;
    onAddToBag: (product: ProductItem, variant: ProductVariant) => void;
  }
> = ({ product, isSaved, onToggleSave, onAddToBag, onNavigate }) => {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const variant = product.variants[selectedIdx] ?? product.variants[0];
  const related = PRODUCTS.filter(
    (p) => p.id !== product.id && (p.collection === product.collection || p.featured)
  ).slice(0, 4);

  return (
    <PageShell>
      <Breadcrumbs
        onNavigate={onNavigate}
        items={[
          { label: 'Home', path: '/' },
          { label: 'Products', path: '/products/' },
          { label: product.name },
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-start">
        {/* Product Image Card */}
        <figure className="lg:col-span-5">
          <div className="aspect-square overflow-hidden rounded-2xl border border-[#E2D5BE] bg-[#F3EAD7]">
            <CachedImage
              src={product.image}
              alt={product.imageAlt}
              sizes="(max-width: 1024px) 100vw, 42vw"
              priority
              className="h-full w-full object-cover object-center"
            />
          </div>
          <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#6E685B] font-numeric">
            <span>{getImageSeoBySrc(product.image)?.image_caption ?? product.cultivationBasis}</span>
            <span>Updated {LAST_VERIFIED_DATE}</span>
          </figcaption>
        </figure>

        {/* Product Info */}
        <div className="lg:col-span-7">
          <p className="font-numeric text-[11px] tracking-[0.16em] text-[#6E4F33] mb-1.5">
            {product.collectionLabel} · {product.availabilityNote}
          </p>
          <h1 className="font-editorial text-[2.2rem] sm:text-[2.85rem] leading-[1.08] font-semibold text-[#263A1B] text-balance">
            {product.name}
          </h1>
          <p className="mt-1 font-editorial italic text-[17px] text-[#6E685B]">
            {product.botanicalName}
          </p>
          <p className="mt-3.5 text-[15px] leading-[1.6] text-[#3B4232] max-w-xl">
            {product.tagline}
          </p>

          {/* Variant & Actions */}
          <div className="mt-5 sm:mt-6 rounded-xl sm:rounded-2xl border border-[#E2D5BE] bg-[#FBF7EE] p-4 sm:p-5">
            <div className="flex items-baseline justify-between gap-4 mb-3">
              <span className="font-numeric text-[11px] tracking-wider text-[#6E685B]">
                Select pack size
              </span>
              <span className="font-numeric text-[1.4rem] sm:text-[1.5rem] font-medium text-[#263A1B] tabular-nums">
                ₹{variant.priceInr.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="flex flex-wrap gap-2 mb-4">
              {product.variants.map((v, idx) => (
                <button
                  key={v.label}
                  type="button"
                  onClick={() => setSelectedIdx(idx)}
                  className={`min-h-[40px] rounded-full px-4 py-2 text-[12.5px] font-medium border transition-colors cursor-pointer ${
                    idx === selectedIdx
                      ? 'border-[#263A1B] bg-[#263A1B] text-[#FBF7EE]'
                      : 'border-[#D8C9AE] bg-[#F5EFE0] text-[#263A1B] hover:border-[#263A1B]'
                  }`}
                >
                  {v.label} — ₹{v.priceInr}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => onAddToBag(product, variant)}
                className="flex-1 min-w-[170px] min-h-[46px] rounded-full inline-flex items-center justify-center gap-2 bg-[#263A1B] px-6 py-3 text-[13.5px] font-medium text-[#FBF7EE] hover:bg-[#324A24] transition-colors cursor-pointer"
              >
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                <span>Add to Bag</span>
              </button>
              <button
                type="button"
                onClick={() => onToggleSave(product.id)}
                className={`min-h-[46px] rounded-full inline-flex items-center justify-center gap-1.5 px-5 py-3 text-[13px] font-medium border transition-colors cursor-pointer ${
                  isSaved
                    ? 'border-[#6A2C2E] bg-[#6A2C2E] text-[#FBF7EE]'
                    : 'border-[#D8C9AE] bg-[#F5EFE0] text-[#263A1B] hover:bg-[#EAE0C8]'
                }`}
              >
                <Heart className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
                <span>{isSaved ? 'Saved' : 'Save'}</span>
              </button>
            </div>
          </div>

          {/* Specification Table */}
          <dl className="mt-6 divide-y divide-[#E2D5BE] border-t border-b border-[#E2D5BE] text-[13.5px]">
            {[
              ['Ingredients', product.ingredients.join(' · ')],
              ['Origin & Sourcing', product.originAndSourcing],
              ['Processing', product.processingDetails],
              ['Culinary Usage', product.usage],
              ['Storage', product.storage],
              ['Food-Use Notice', product.regulatoryInfo],
            ].map(([label, val]) => (
              <div key={label} className="py-3 flex flex-col gap-0.5 sm:grid sm:grid-cols-12 sm:gap-3">
                <dt className="sm:col-span-4 font-medium text-[#263A1B]">{label}</dt>
                <dd className="sm:col-span-8 text-[#454740] leading-[1.55]">{val}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-5 flex flex-wrap gap-3 text-[13px]">
            <a
              href="/turmeric-varieties/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/turmeric-varieties/');
              }}
              className="text-[#263A1B] underline underline-offset-4 hover:text-[#6E4F33]"
            >
              Compare Turmeric Varieties
            </a>
            <span className="text-[#C8B99E]">·</span>
            <a
              href="/research/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/research/');
              }}
              className="text-[#263A1B] underline underline-offset-4 hover:text-[#6E4F33]"
            >
              Read 29-Chapter Research Study
            </a>
          </div>
        </div>
      </div>

      {/* Related Products (compact 4-col row) */}
      <section className="mt-14 pt-8 border-t border-[#E2D5BE]">
        <h2 className="font-editorial text-[1.65rem] font-semibold text-[#263A1B] mb-5">
          Related from the Pantry
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {related.map((item) => (
            <a
              key={item.id}
              href={`/products/${getProductSlug(item)}/`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(`/products/${getProductSlug(item)}/`);
              }}
              className="group rounded-xl border border-[#E2D5BE] bg-[#F3EAD7] p-2.5 hover:border-[#C88A1E] transition-colors"
            >
              <div className="aspect-[4/3] overflow-hidden rounded-lg bg-[#EFE4CC]">
                <CachedImage
                  src={item.image}
                  alt={item.imageAlt}
                  sizes="(max-width: 1024px) 48vw, 24vw"
                  className="h-full w-full object-cover object-center group-hover:scale-[1.03] transition-transform"
                />
              </div>
              <p className="mt-2 font-editorial text-[1.05rem] font-semibold text-[#263A1B] truncate">
                {item.name}
              </p>
              <p className="font-numeric text-[12px] text-[#6E4F33] tabular-nums">
                ₹{item.variants[0].priceInr} / {item.variants[0].weight}
              </p>
            </a>
          ))}
        </div>
      </section>
    </PageShell>
  );
};

/** Unverified / Reference Product Page (e.g. Turmeric Malabar Tea — zero invented pricing!) */
export const SpecialProductPage: React.FC<NavProps & { slug: string }> = ({
  slug,
  onNavigate,
}) => {
  const entry = SPECIAL_SEO_PRODUCTS.find((p) => p.slug === slug);
  if (!entry) return <NotFoundPage onNavigate={onNavigate} />;

  return (
    <PageShell>
      <Breadcrumbs
        onNavigate={onNavigate}
        items={[
          { label: 'Home', path: '/' },
          { label: 'Products', path: '/products/' },
          { label: entry.name },
        ]}
      />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 aspect-[4/3] overflow-hidden rounded-2xl border border-[#E2D5BE] bg-[#F3EAD7]">
          <CachedImage
            src={entry.image}
            alt={entry.imageAlt}
            sizes="(max-width: 1024px) 100vw, 42vw"
            className="h-full w-full object-cover object-center"
          />
        </div>
        <div className="lg:col-span-7">
          <p className="inline-flex items-center gap-1.5 font-numeric text-[11px] text-[#6A2C2E] mb-2">
            <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{entry.dataStatus}</span>
          </p>
          <h1 className="font-editorial text-[2.2rem] sm:text-[2.7rem] font-semibold text-[#263A1B] leading-tight">
            {entry.name}
          </h1>
          <p className="mt-3 text-[15px] leading-[1.6] text-[#3B4232]">
            {entry.summary}
          </p>
          <dl className="mt-6 divide-y divide-[#E2D5BE] border-t border-b border-[#E2D5BE] text-[13.5px]">
            {entry.specs.map((s) => (
              <div key={s.label} className="py-3 flex flex-col gap-0.5 sm:grid sm:grid-cols-12 sm:gap-3">
                <dt className="sm:col-span-5 font-medium text-[#263A1B]">{s.label}</dt>
                <dd className="sm:col-span-7 text-[#454740]">{s.value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-6 rounded-xl border border-[#E2D5BE] bg-[#F3EAD7] p-4">
            <p className="font-medium text-[13px] text-[#263A1B] mb-1.5">Data Integrity Notes</p>
            <ul className="space-y-1 text-[13px] text-[#4B4E42]">
              {entry.limitations.map((l) => (
                <li key={l}>· {l}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </PageShell>
  );
};

/** Full Products Directory Hub: /products/ */
export const ProductsHubPage: React.FC<
  NavProps & {
    products?: ProductItem[];
    savedIds: string[];
    onToggleSave: (id: string) => void;
    onAddToBag: (product: ProductItem, variant: ProductVariant) => void;
  }
> = ({ products = PRODUCTS, savedIds, onToggleSave, onAddToBag, onNavigate }) => (
  <PageShell>
    <Breadcrumbs
      onNavigate={onNavigate}
      items={[{ label: 'Home', path: '/' }, { label: 'Products & Reference Catalogue' }]}
    />
    <header className="border-b border-[#E2D5BE] pb-5 mb-6 sm:mb-8">
      <p className="font-numeric text-[11px] tracking-[0.16em] text-[#6E4F33] mb-1">
        Prakriti Spices · Collection &amp; Reference Index
      </p>
      <h1 className="font-editorial text-[2rem] sm:text-[2.9rem] font-semibold text-[#263A1B] leading-tight">
        Turmeric Products, Botanicals &amp; Reference Index
      </h1>
      <p className="mt-2.5 text-[14px] sm:text-[14.5px] text-[#45473C] max-w-2xl">
        Browse every Prakriti Spices item alongside variety profiles, processing machinery, and agricultural input notes. Listings awaiting verification are marked openly without placeholder prices.
      </p>
    </header>

    <section className="mb-12">
      <h2 className="font-editorial text-[1.6rem] font-semibold text-[#263A1B] mb-4">
        Pantry Collection
      </h2>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
        {products.map((p) => {
          const saved = savedIds.includes(p.id);
          const slug = getProductSlug(p);
          return (
            <article
              key={p.id}
              className="group relative flex flex-col rounded-xl border border-[#E2D5BE] bg-[#F3EAD7] p-2.5"
            >
              <button
                type="button"
                onClick={() => onToggleSave(p.id)}
                aria-label={saved ? `Remove ${p.name}` : `Save ${p.name}`}
                className={`absolute right-3.5 top-3.5 z-10 inline-flex h-8 w-8 items-center justify-center rounded-full border cursor-pointer ${
                  saved
                    ? 'border-[#6A2C2E] bg-[#6A2C2E] text-[#FBF7EE]'
                    : 'border-[#E2D5BE] bg-[#FBF7EE]/92 text-[#5C594E]'
                }`}
              >
                <Heart className={`h-3.5 w-3.5 ${saved ? 'fill-current' : ''}`} />
              </button>
              <a
                href={`/products/${slug}/`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`/products/${slug}/`);
                }}
                className="aspect-square sm:aspect-[4/3] overflow-hidden rounded-lg bg-[#EFE4CC]"
              >
                <CachedImage
                  src={p.image}
                  alt={p.imageAlt}
                  sizes="(max-width: 640px) 48vw, (max-width: 1024px) 32vw, 24vw"
                  className="h-full w-full object-cover object-center group-hover:scale-[1.03] transition-transform"
                />
              </a>
              <a
                href={`/products/${slug}/`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`/products/${slug}/`);
                }}
                className="mt-2 font-editorial text-[1.05rem] sm:text-[1.08rem] font-semibold text-[#263A1B] truncate hover:text-[#6E4F33]"
              >
                {p.name}
              </a>
              <div className="mt-1.5 flex items-center justify-between gap-2">
                <span className="font-numeric text-[13px] text-[#263A1B] tabular-nums">
                  ₹{p.variants[0].priceInr}
                  <span className="ml-1 text-[10.5px] text-[#6E685B]">{p.variants[0].weight}</span>
                </span>
                <button
                  type="button"
                  onClick={() => onAddToBag(p, p.variants[0])}
                  aria-label={`Add ${p.name} to bag`}
                  className="inline-flex h-9 w-9 sm:h-7 sm:w-7 items-center justify-center rounded-full bg-[#263A1B] text-[#FBF7EE] cursor-pointer shrink-0"
                >
                  <ShoppingBag className="h-3.5 w-3.5 sm:h-3 sm:w-3" />
                </button>
              </div>
            </article>
          );
        })}
        {SPECIAL_SEO_PRODUCTS.map((sp) => (
          <a
            key={sp.slug}
            href={`/products/${sp.slug}/`}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(`/products/${sp.slug}/`);
            }}
            className="flex flex-col rounded-xl border border-dashed border-[#CBB99B] bg-[#FBF7EE] p-2.5 hover:border-[#263A1B]"
          >
            <div className="aspect-[4/3] overflow-hidden rounded-lg bg-[#EFE4CC]">
              <CachedImage
                src={sp.image}
                alt={sp.imageAlt}
                sizes="(max-width: 640px) 48vw, (max-width: 1024px) 32vw, 24vw"
                className="h-full w-full object-cover object-center opacity-85"
              />
            </div>
            <p className="mt-2 font-editorial text-[1.08rem] font-semibold text-[#263A1B] truncate">
              {sp.name}
            </p>
            <p className="text-[11px] text-[#6A2C2E] mt-0.5 truncate">{sp.dataStatus}</p>
          </a>
        ))}
      </div>
    </section>

    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-[#E2D5BE] pt-8">
      <a
        href="/turmeric-varieties/"
        onClick={(e) => {
          e.preventDefault();
          onNavigate('/turmeric-varieties/');
        }}
        className="rounded-xl border border-[#E2D5BE] bg-[#FBF7EE] p-4 hover:border-[#263A1B]"
      >
        <p className="font-numeric text-[10.5px] text-[#6E4F33]">7 Entries</p>
        <p className="font-editorial text-[1.35rem] font-semibold text-[#263A1B] mt-0.5">
          Turmeric Varieties
        </p>
        <p className="text-[12.5px] text-[#4B4E42] mt-1">
          IISR Prathibha, Lakadong, Alleppey Supreme, Salem &amp; KH-2.
        </p>
      </a>
      <a
        href="/turmeric-processing-machinery/"
        onClick={(e) => {
          e.preventDefault();
          onNavigate('/turmeric-processing-machinery/');
        }}
        className="rounded-xl border border-[#E2D5BE] bg-[#FBF7EE] p-4 hover:border-[#263A1B]"
      >
        <p className="font-numeric text-[10.5px] text-[#6E4F33]">9 Entries</p>
        <p className="font-editorial text-[1.35rem] font-semibold text-[#263A1B] mt-0.5">
          Processing Machinery
        </p>
        <p className="text-[12.5px] text-[#4B4E42] mt-1">
          Washers, slicers, tray/solar dryers, pulverizers &amp; QA meters.
        </p>
      </a>
      <a
        href="/agricultural-inputs/cocopeat/"
        onClick={(e) => {
          e.preventDefault();
          onNavigate('/agricultural-inputs/cocopeat/');
        }}
        className="rounded-xl border border-[#E2D5BE] bg-[#FBF7EE] p-4 hover:border-[#263A1B]"
      >
        <p className="font-numeric text-[10.5px] text-[#6E4F33]">5 Entries</p>
        <p className="font-editorial text-[1.35rem] font-semibold text-[#263A1B] mt-0.5">
          Agricultural Inputs
        </p>
        <p className="text-[12.5px] text-[#4B4E42] mt-1">
          Cocopeat, perlite, grow bags, drip lines &amp; seed rhizomes.
        </p>
      </a>
    </div>
  </PageShell>
);

/** Varieties Hub: /turmeric-varieties/ */
export const VarietiesHubPage: React.FC<NavProps> = ({ onNavigate }) => (
  <PageShell>
    <Breadcrumbs
      onNavigate={onNavigate}
      items={[{ label: 'Home', path: '/' }, { label: 'Turmeric Varieties' }]}
    />
    <header className="border-b border-[#E2D5BE] pb-5 mb-7">
      <p className="font-numeric text-[11px] tracking-[0.16em] text-[#6E4F33] mb-1">
        Cultivar Reference · Version 6.0
      </p>
      <h1 className="font-editorial text-[2.2rem] sm:text-[2.85rem] font-semibold text-[#263A1B]">
        Turmeric &amp; Black Turmeric Varieties
      </h1>
      <p className="mt-2 text-[14.5px] text-[#45473C] max-w-2xl">
        Seven documented cultivars spanning everyday Curcuma longa and authenticated Jor Lab KH-2 black turmeric (Curcuma caesia Roxb.).
      </p>
    </header>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {VARIETY_DIRECTORY.map((v) => (
        <a
          key={v.slug}
          href={`/turmeric-varieties/${v.slug}/`}
          onClick={(e) => {
            e.preventDefault();
            onNavigate(`/turmeric-varieties/${v.slug}/`);
          }}
          className="group rounded-2xl border border-[#E2D5BE] bg-[#FBF7EE] p-4 hover:border-[#263A1B] transition-colors flex flex-col justify-between"
        >
          <div>
            <p className="font-numeric text-[10.5px] text-[#6E4F33] mb-1">{v.dataStatus}</p>
            <h2 className="font-editorial text-[1.45rem] font-semibold text-[#263A1B]">
              {v.name}
            </h2>
            <p className="font-editorial italic text-[14px] text-[#6E685B]">{v.botanicalName}</p>
            <p className="mt-2 text-[13px] leading-[1.52] text-[#45473C]">{v.summary}</p>
          </div>
          <span className="mt-4 inline-flex items-center gap-1 text-[12.5px] font-medium text-[#263A1B]">
            <span>Read variety notes</span>
            <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
          </span>
        </a>
      ))}
    </div>
  </PageShell>
);

/** Dedicated Variety Detail Page: /turmeric-varieties/{slug}/ */
export const VarietyDetailPage: React.FC<NavProps & { slug: string }> = ({
  slug,
  onNavigate,
}) => {
  const v = VARIETY_DIRECTORY.find((item) => item.slug === slug);
  if (!v) return <NotFoundPage onNavigate={onNavigate} />;
  return (
    <PageShell>
      <Breadcrumbs
        onNavigate={onNavigate}
        items={[
          { label: 'Home', path: '/' },
          { label: 'Turmeric Varieties', path: '/turmeric-varieties/' },
          { label: v.name },
        ]}
      />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <figure className="lg:col-span-5">
          <div className="aspect-square overflow-hidden rounded-2xl border border-[#E2D5BE] bg-[#F3EAD7]">
            <CachedImage
              src={v.image}
              alt={v.imageAlt}
              sizes="(max-width: 1024px) 100vw, 42vw"
              priority
              className="h-full w-full object-cover object-center"
            />
          </div>
          <figcaption className="mt-2.5 text-[12px] text-[#6E685B]">
            {getImageSeoBySrc(v.image)?.image_caption ?? `${v.name} (${v.botanicalName}) reference imagery.`}
          </figcaption>
        </figure>
        <div className="lg:col-span-7">
          <p className="font-numeric text-[11px] tracking-[0.14em] text-[#6E4F33] mb-1">
            {v.dataStatus} · {v.origin}
          </p>
          <h1 className="font-editorial text-[2.2rem] sm:text-[2.85rem] font-semibold text-[#263A1B] leading-tight">
            {v.name}
          </h1>
          <p className="font-editorial italic text-[17px] text-[#6E685B]">{v.botanicalName}</p>
          <p className="mt-3.5 text-[15px] leading-[1.6] text-[#3B4232]">{v.summary}</p>
          <dl className="mt-5 divide-y divide-[#E2D5BE] border-t border-b border-[#E2D5BE] text-[13.5px]">
            {v.specs.map((s) => (
              <div key={s.label} className="py-2.5 flex flex-col gap-0.5 sm:grid sm:grid-cols-12 sm:gap-3">
                <dt className="sm:col-span-5 font-medium text-[#263A1B]">{s.label}</dt>
                <dd className="sm:col-span-7 text-[#454740] font-numeric">{s.value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl border border-[#E2D5BE] bg-[#FBF7EE] p-4">
              <h2 className="font-editorial text-[1.2rem] font-semibold text-[#263A1B] mb-2">
                Strengths
              </h2>
              <ul className="space-y-1.5 text-[13px] text-[#454740]">
                {v.advantages.map((a) => (
                  <li key={a} className="flex items-start gap-2">
                    <Check className="h-3.5 w-3.5 mt-0.5 shrink-0 text-[#4E6B2E]" />
                    <span>{a}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-[#E2D5BE] bg-[#F3EAD7] p-4">
              <h2 className="font-editorial text-[1.2rem] font-semibold text-[#6A2C2E] mb-2">
                Limitations &amp; Checks
              </h2>
              <ul className="space-y-1.5 text-[13px] text-[#454740]">
                {v.limitations.map((l) => (
                  <li key={l}>· {l}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </PageShell>
  );
};

/** Machinery Hub: /turmeric-processing-machinery/ */
export const MachineryHubPage: React.FC<NavProps> = ({ onNavigate }) => (
  <PageShell>
    <Breadcrumbs
      onNavigate={onNavigate}
      items={[{ label: 'Home', path: '/' }, { label: 'Processing Machinery' }]}
    />
    <header className="border-b border-[#E2D5BE] pb-5 mb-7">
      <p className="font-numeric text-[11px] tracking-[0.16em] text-[#6E4F33] mb-1">
        Equipment Reference · Quote on Request
      </p>
      <h1 className="font-editorial text-[2rem] sm:text-[2.85rem] font-semibold text-[#263A1B]">
        Turmeric Processing Machinery
      </h1>
      <p className="mt-2 text-[14.5px] text-[#45473C] max-w-2xl">
        Practical specs, hygiene factors, and honest limitations for every processing stage from washing to moisture QA. Vendor quotes are requested directly before publishing prices.
      </p>
    </header>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {MACHINERY_DIRECTORY.map((m) => (
        <a
          key={m.slug}
          href={`/machinery/${m.slug}/`}
          onClick={(e) => {
            e.preventDefault();
            onNavigate(`/machinery/${m.slug}/`);
          }}
          className="group rounded-2xl border border-[#E2D5BE] bg-[#FBF7EE] p-4 hover:border-[#263A1B] flex flex-col justify-between"
        >
          <div>
            <p className="font-numeric text-[10.5px] text-[#6E4F33] mb-1">{m.category}</p>
            <h2 className="font-editorial text-[1.4rem] font-semibold text-[#263A1B]">{m.name}</h2>
            <p className="mt-1.5 text-[13px] leading-[1.52] text-[#45473C]">{m.summary}</p>
          </div>
          <span className="mt-4 inline-flex items-center gap-1 text-[12.5px] font-medium text-[#263A1B]">
            <span>View specs &amp; limits</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </a>
      ))}
    </div>
  </PageShell>
);

/** Dedicated Machinery or Agricultural Input Detail Page */
export const EquipmentOrInputPage: React.FC<
  NavProps & { kind: 'machinery' | 'input'; slug: string }
> = ({ kind, slug, onNavigate }) => {
  const list = kind === 'machinery' ? MACHINERY_DIRECTORY : INPUT_MATERIALS_DIRECTORY;
  const item = list.find((e) => e.slug === slug);
  if (!item) return <NotFoundPage onNavigate={onNavigate} />;

  return (
    <PageShell>
      <Breadcrumbs
        onNavigate={onNavigate}
        items={[
          { label: 'Home', path: '/' },
          kind === 'machinery'
            ? { label: 'Processing Machinery', path: '/turmeric-processing-machinery/' }
            : { label: 'Cultivation Methods', path: '/cultivation-methods/' },
          { label: item.name },
        ]}
      />
      <div className="max-w-3xl">
        <p className="font-numeric text-[11px] tracking-[0.14em] text-[#6E4F33] mb-1">
          {item.category} · {item.dataStatus}
        </p>
        <h1 className="font-editorial text-[2.2rem] sm:text-[2.85rem] font-semibold text-[#263A1B] leading-tight">
          {item.name}
        </h1>
        <p className="mt-3 text-[15px] leading-[1.6] text-[#3B4232]">{item.summary}</p>
        <dl className="mt-6 divide-y divide-[#E2D5BE] border-t border-b border-[#E2D5BE] text-[13.5px]">
          {item.specs.map((s) => (
            <div key={s.label} className="py-3 flex flex-col gap-0.5 sm:grid sm:grid-cols-12 sm:gap-3">
              <dt className="sm:col-span-5 font-medium text-[#263A1B]">{s.label}</dt>
              <dd className="sm:col-span-7 text-[#454740]">{s.value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-xl border border-[#E2D5BE] bg-[#FBF7EE] p-4">
            <h2 className="font-editorial text-[1.2rem] font-semibold text-[#263A1B] mb-2">
              Advantages
            </h2>
            <ul className="space-y-1.5 text-[13px] text-[#454740]">
              {item.advantages.map((a) => (
                <li key={a}>· {a}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl border border-[#E2D5BE] bg-[#F3EAD7] p-4">
            <h2 className="font-editorial text-[1.2rem] font-semibold text-[#6A2C2E] mb-2">
              Limitations
            </h2>
            <ul className="space-y-1.5 text-[13px] text-[#454740]">
              {item.limitations.map((l) => (
                <li key={l}>· {l}</li>
              ))}
            </ul>
          </div>
        </div>
        {kind === 'input' && (
          <div className="mt-8 pt-6 border-t border-[#E2D5BE]">
            <p className="font-numeric text-[10.5px] tracking-wider text-[#6E4F33] mb-3">
              All Agricultural Inputs
            </p>
            <div className="flex flex-wrap gap-2">
              {INPUT_MATERIALS_DIRECTORY.map((m) => (
                <a
                  key={m.slug}
                  href={`/agricultural-inputs/${m.slug}/`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(`/agricultural-inputs/${m.slug}/`);
                  }}
                  className={`rounded-full px-3.5 py-1.5 text-[12.5px] border ${
                    m.slug === slug
                      ? 'border-[#263A1B] bg-[#263A1B] text-[#FBF7EE]'
                      : 'border-[#D8C9AE] bg-[#FBF7EE] text-[#263A1B]'
                  }`}
                >
                  {m.name}
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </PageShell>
  );
};

/** SEO Pillar Topic Page (/turmeric-farming/, /black-turmeric-farming/, etc.) */
export const PillarTopicPage: React.FC<NavProps & { page: PillarPageEntry }> = ({
  page,
  onNavigate,
}) => (
  <PageShell>
    <Breadcrumbs
      onNavigate={onNavigate}
      items={[{ label: 'Home', path: '/' }, { label: page.title }]}
    />
    <article className="max-w-3xl">
      <p className="font-numeric text-[11px] tracking-[0.16em] text-[#6E4F33] mb-1.5">
        {page.kicker} · Updated {LAST_VERIFIED_DATE}
      </p>
      <h1 className="font-editorial text-[2.25rem] sm:text-[3rem] font-semibold text-[#263A1B] leading-[1.08] text-balance">
        {page.title}
      </h1>
      <p className="mt-4 text-[16px] leading-[1.65] text-[#353C2D]">{page.lead}</p>

      <div className="mt-8 space-y-7 border-t border-[#E2D5BE] pt-7">
        {page.sections.map((sec) => (
          <section key={sec.heading}>
            <h2 className="font-editorial text-[1.6rem] font-semibold text-[#263A1B] mb-2">
              {sec.heading}
            </h2>
            <p className="text-[14.5px] leading-[1.65] text-[#45473C]">{sec.body}</p>
            {sec.bullets && (
              <ul className="mt-3 space-y-1.5 text-[14px] text-[#3B4232]">
                {sec.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-2">
                    <Check className="h-4 w-4 mt-0.5 shrink-0 text-[#4E6B2E]" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      <div className="mt-10 rounded-2xl border border-[#E2D5BE] bg-[#F3EAD7] p-5">
        <p className="font-numeric text-[10.5px] tracking-wider text-[#6E4F33] mb-3">
          Continue Exploring
        </p>
        <div className="flex flex-wrap gap-2.5">
          {page.relatedLinks.map((lnk) => (
            <a
              key={lnk.path}
              href={lnk.path}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(lnk.path);
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#CDBE9F] bg-[#FBF7EE] px-4 py-2 text-[12.5px] font-medium text-[#263A1B] hover:bg-[#263A1B] hover:text-[#FBF7EE] transition-colors"
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{lnk.label}</span>
            </a>
          ))}
        </div>
      </div>
    </article>
  </PageShell>
);

/** Custom 404 Page */
export const NotFoundPage: React.FC<NavProps> = ({ onNavigate }) => (
  <PageShell>
    <div className="py-16 text-center max-w-lg mx-auto">
      <p className="font-numeric text-[12px] tracking-[0.2em] text-[#6E4F33] mb-2">404</p>
      <h1 className="font-editorial text-[2.4rem] font-semibold text-[#263A1B] mb-3">
        Page not found
      </h1>
      <p className="text-[14.5px] text-[#4B4E42] mb-7">
        The requested URL does not match a published Prakriti Spices page. Explore the main collection or research archive instead.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#263A1B] px-6 py-2.5 text-[13.5px] font-medium text-[#FBF7EE] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back Home</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('/products/')}
          className="rounded-full border border-[#263A1B]/40 px-5 py-2.5 text-[13.5px] font-medium text-[#263A1B] cursor-pointer"
        >
          Browse Products
        </button>
      </div>
    </div>
  </PageShell>
);
