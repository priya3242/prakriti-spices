import React, { useMemo, useState, useEffect } from 'react';
import { Search, Printer, Menu, X, Link2, Check, ArrowUp } from 'lucide-react';
import { CHAPTER_INDEX, REPORT_DATA, REPORT_PARTS, ChapterMeta } from '../data/reportData';

interface TopNavProps {
  onOpenSearch: () => void;
  onPrint: () => void;
  activeChapterId: string;
}

const PRIMARY_NAV = [
  { label: 'Overview', href: '#ch-01-overview' },
  { label: 'Cultivation', href: '#ch-06-soil-cultivation' },
  { label: 'Processing', href: '#ch-13-value-addition' },
  { label: 'Comparison', href: '#ch-18-complete-comparison' },
  { label: 'References', href: '#ch-29-sources-references' },
];

export const TopNavigation: React.FC<TopNavProps> = ({ onOpenSearch, onPrint, activeChapterId }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="no-print sticky top-0 z-40 border-b border-[#DCD8CD] bg-[#F8F7F1] sm:bg-[#F8F7F1]/96 sm:backdrop-blur-xs">
      <div className="mx-auto flex h-14 max-w-[1280px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-10">
        {/* Zone 1: Single-element brand wordmark */}
        <a
          href="#top"
          className="font-editorial text-[15px] sm:text-[16px] font-bold tracking-tight text-[#173324] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#244332]"
        >
          Turmeric Project Study
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav aria-label="Primary report sections" className="hidden md:flex items-center gap-6">
          {PRIMARY_NAV.map((item) => {
            const isActive = `#${activeChapterId}` === item.href;
            return (
              <a
                key={item.href}
                href={item.href}
                className={`text-[14px] whitespace-nowrap shrink-0 transition-colors border-b py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#244332] ${
                  isActive
                    ? 'border-[#244332] text-[#173324] font-semibold'
                    : 'border-transparent text-[#454740] hover:text-[#173324] hover:border-[#DCD8CD]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action (desktop) / compact toggle (mobile) */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onPrint}
            className="hidden sm:inline-flex items-center gap-2 bg-[#244332] px-4 py-2 text-[13px] font-medium text-[#F8F7F1] hover:bg-[#173324] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#173324]"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Print PDF</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex h-10 w-10 items-center justify-center border border-[#DCD8CD] text-[#252722] hover:bg-[#F1EDE2] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#244332]"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Compact mobile menu drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#DCD8CD] bg-[#F8F7F1] px-4 py-4">
          <nav aria-label="Mobile section navigation" className="flex flex-col divide-y divide-[#DCD8CD]/70">
            {PRIMARY_NAV.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="py-2.5 text-[15px] text-[#173324] hover:text-[#795A3A]"
              >
                {item.label}
              </a>
            ))}
            <a
              href="#table-of-contents"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2.5 text-[15px] text-[#173324] hover:text-[#795A3A]"
            >
              All 29 Chapters
            </a>
          </nav>
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenSearch();
              }}
              className="flex-1 inline-flex items-center justify-center gap-2 border border-[#DCD8CD] bg-[#F1EDE2] px-4 py-2.5 text-[14px] text-[#252722] cursor-pointer"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              <span>Search Report</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onPrint();
              }}
              className="flex-1 inline-flex items-center justify-center gap-2 bg-[#244332] px-4 py-2.5 text-[14px] text-[#F8F7F1] cursor-pointer"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              <span>Print PDF</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

interface SearchDialogProps {
  open: boolean;
  onClose: () => void;
}

export const SearchDialog: React.FC<SearchDialogProps> = ({ open, onClose }) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  const matches = useMemo<ChapterMeta[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CHAPTER_INDEX;
    return CHAPTER_INDEX.filter(
      (ch) =>
        ch.title.toLowerCase().includes(q) ||
        ch.part.toLowerCase().includes(q) ||
        ch.evidenceLabel.toLowerCase().includes(q) ||
        ch.searchKeywords.toLowerCase().includes(q) ||
        String(ch.number).padStart(2, '0').includes(q)
    );
  }, [query]);

  if (!open) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-start justify-center bg-[#173324]/40 px-4 pt-16 sm:pt-24"
      role="dialog"
      aria-modal="true"
      aria-label="Search report chapters"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl border border-[#252722]/20 bg-[#F8F7F1] shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[#DCD8CD] px-4 py-3">
          <Search className="h-4 w-4 text-[#77766E] shrink-0" aria-hidden="true" />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search chapters, varieties, metrics, formulas, contacts (e.g. KH-2, 2928, FSSAI)..."
            className="w-full bg-transparent text-[15px] text-[#252722] placeholder:text-[#77766E] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="p-1 text-[#77766E] hover:text-[#173324] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto px-2 py-2">
          <p className="px-3 py-1.5 font-numeric text-[11px] text-[#77766E]">
            {matches.length} {matches.length === 1 ? 'chapter' : 'chapters'} matching
          </p>
          {matches.length === 0 ? (
            <p className="px-3 py-8 text-center text-[15px] text-[#77766E]">
              No matching chapters found. Try searching for &ldquo;KH-2&rdquo;, &ldquo;yield&rdquo;, &ldquo;export&rdquo;, or &ldquo;risk&rdquo;.
            </p>
          ) : (
            <ul className="divide-y divide-[#DCD8CD]/70">
              {matches.map((ch) => (
                <li key={ch.id}>
                  <a
                    href={`#${ch.id}`}
                    onClick={onClose}
                    className="flex items-baseline justify-between gap-4 px-3 py-3 hover:bg-[#F1EDE2] transition-colors"
                  >
                    <div className="flex items-baseline gap-3 min-w-0">
                      <span className="font-numeric text-[12px] text-[#795A3A] shrink-0">
                        {String(ch.number).padStart(2, '0')}
                      </span>
                      <div className="min-w-0">
                        <p className="font-editorial text-[15px] text-[#173324] truncate">
                          {ch.title}
                        </p>
                        <p className="text-[12px] text-[#77766E] truncate">
                          {ch.evidenceLabel}
                        </p>
                      </div>
                    </div>
                    <span className="hidden sm:inline font-numeric text-[11px] text-[#77766E] shrink-0">
                      {ch.part.split('·')[0].trim()}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

interface ShareButtonProps {
  className?: string;
}

export const ShareReportButton: React.FC<ShareButtonProps> = ({ className = '' }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard fallback not permitted in some sandboxes
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`inline-flex items-center gap-2 border border-[#DCD8CD] px-3.5 py-2 text-[13px] text-[#252722] hover:bg-[#F1EDE2] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#244332] ${className}`}
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-[#244332]" aria-hidden="true" />
          <span className="text-[#244332]">Link copied</span>
        </>
      ) : (
        <>
          <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Copy link</span>
        </>
      )}
    </button>
  );
};

export const BackToTopButton: React.FC = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 900);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Back to top"
      className="no-print fixed bottom-5 right-5 z-30 inline-flex items-center gap-1.5 border border-[#252722]/25 bg-[#F8F7F1] px-3.5 py-2 text-[12px] font-numeric text-[#173324] hover:bg-[#F1EDE2] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#244332]"
    >
      <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
      <span>Top</span>
    </button>
  );
};

/**
 * Full 29-Chapter Table of Contents (both screen interactive and print layout)
 */
export const TableOfContentsSection: React.FC = () => {
  return (
    <section
      id="table-of-contents"
      aria-label="Table of contents"
      className="print-toc-page border-t border-b border-[#DCD8CD] bg-[#F1EDE2]/55 py-12 sm:py-16 print-surface"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#252722]/20 pb-5 mb-10">
          <div>
            <p className="font-numeric text-[11px] tracking-widest text-[#795A3A] mb-2">
              Report Index · 29 Chapters
            </p>
            <h2 className="font-editorial text-[1.75rem] sm:text-[2.1rem] text-[#173324]">
              Table of Contents
            </h2>
          </div>
          <p className="text-[13px] text-[#5B5B53] max-w-md">
            Structured from Master Report JSON Version {REPORT_DATA.meta.version}. Source keys are retained inside each chapter header for full traceability.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-8">
          {REPORT_PARTS.map((part) => {
            const chapters = CHAPTER_INDEX.filter((c) => c.part === part);
            return (
              <div key={part} className="avoid-break">
                <h3 className="font-numeric text-[11px] tracking-wider text-[#244332] font-medium border-b border-[#DCD8CD] pb-2 mb-3">
                  {part}
                </h3>
                <ol className="space-y-1.5">
                  {chapters.map((ch) => (
                    <li key={ch.id}>
                      <a
                        href={`#${ch.id}`}
                        className="group flex items-baseline gap-2.5 py-1 text-[14.5px] leading-[1.4] text-[#252722] hover:text-[#173324]"
                      >
                        <span className="font-numeric text-[11px] text-[#795A3A] shrink-0 w-5">
                          {String(ch.number).padStart(2, '0')}
                        </span>
                        <span className="group-hover:underline underline-offset-4 decoration-[#244332]/40">
                          {ch.title}
                        </span>
                        {ch.number === 18 && (
                          <span className="ml-auto font-numeric text-[10px] text-[#795A3A] shrink-0">
                            Priority
                          </span>
                        )}
                      </a>
                    </li>
                  ))}
                </ol>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

/**
 * Print-Only Formal Cover Page (hidden on screen, first page in PDF/Print)
 */
export const PrintCoverPage: React.FC = () => (
  <div className="print-only print-cover-page pt-10 pb-6">
    <div>
      <p className="font-numeric text-[10px] tracking-[0.2em] text-[#795A3A] mb-3">
        AGRICULTURAL RESEARCH · CULTIVATION · PROCESSING · COMMERCIAL FEASIBILITY
      </p>
      <div className="border-t-2 border-[#173324] pt-6">
        <p className="font-numeric text-[11px] tracking-widest text-[#244332] mb-6">
          TURMERIC PROJECT STUDY · PROJECT REPORT · VERSION {REPORT_DATA.meta.version}
        </p>
        <h1 className="font-editorial text-[34pt] leading-[1.15] text-[#173324] mb-5">
          {REPORT_DATA.meta.displayTitle}
        </h1>
        <p className="text-[13pt] leading-[1.5] text-[#32342E] max-w-[90%]">
          {REPORT_DATA.meta.subtitle}
        </p>
      </div>
      <p className="mt-10 font-editorial italic text-[11pt] text-[#5B5B53]">
        &ldquo;{REPORT_DATA.meta.epigraph}&rdquo;
      </p>
    </div>

    <div className="border-t border-[#DCD8CD] pt-6">
      <div className="grid grid-cols-4 gap-6 font-numeric text-[9.5pt]">
        <div>
          <p className="text-[#77766E] mb-1">Report Title</p>
          <p className="text-[#252722]">Master Report v{REPORT_DATA.meta.version}</p>
        </div>
        <div>
          <p className="text-[#77766E] mb-1">Prepared Date</p>
          <p className="text-[#252722]">{REPORT_DATA.meta.preparedDateFormatted}</p>
        </div>
        <div>
          <p className="text-[#77766E] mb-1">Project Location</p>
          <p className="text-[#252722]">{REPORT_DATA.meta.location}</p>
        </div>
        <div>
          <p className="text-[#77766E] mb-1">Currency / Area</p>
          <p className="text-[#252722]">{REPORT_DATA.meta.currency} · per {REPORT_DATA.meta.areaUnit}</p>
        </div>
      </div>
      <p className="mt-6 text-[8.5pt] text-[#5B5B53]">
        Data integrity statement: {REPORT_DATA.dataIntegrity.policy} Research benchmarks are not guaranteed farm yields, and gross revenue is not profit.
      </p>
    </div>
  </div>
);

export const PublicationFooter: React.FC<{ onPrint: () => void }> = ({ onPrint }) => (
  <footer className="border-t border-[#252722]/20 bg-[#F1EDE2]/75 py-12 print-surface">
    <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-[#DCD8CD]">
        <div className="md:col-span-6">
          <p className="font-editorial text-[1.25rem] text-[#173324] mb-2">
            Turmeric Project Study — Version {REPORT_DATA.meta.version}
          </p>
          <p className="text-[14px] leading-[1.6] text-[#5B5B53] max-w-lg">
            {REPORT_DATA.meta.title}. Prepared for {REPORT_DATA.meta.location} ({REPORT_DATA.meta.preparedDateFormatted}). Digital research publication for informational and feasibility review only.
          </p>
        </div>
        <div className="md:col-span-3 text-[13px]">
          <p className="font-numeric text-[11px] tracking-wider text-[#795A3A] mb-2.5">
            Publication Sections
          </p>
          <ul className="space-y-1.5 text-[#32342E]">
            <li><a href="#ch-01-overview" className="hover:underline">01. Project Overview</a></li>
            <li><a href="#ch-10-yield-recovery" className="hover:underline">10. Yield &amp; Dry Recovery</a></li>
            <li><a href="#ch-18-complete-comparison" className="hover:underline">18. Normal vs Black Comparison</a></li>
            <li><a href="#ch-28-preliminary-conclusion" className="hover:underline">28. Preliminary Conclusion</a></li>
            <li><a href="#ch-29-sources-references" className="hover:underline">29. Sources &amp; References</a></li>
          </ul>
        </div>
        <div className="md:col-span-3 text-[13px]">
          <p className="font-numeric text-[11px] tracking-wider text-[#795A3A] mb-2.5">
            Publication Tools
          </p>
          <div className="flex flex-col items-start gap-2.5 no-print">
            <button
              type="button"
              onClick={onPrint}
              className="inline-flex items-center gap-2 border border-[#244332] bg-[#244332] px-4 py-2 text-[13px] text-[#F8F7F1] hover:bg-[#173324] cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Print / Save PDF</span>
            </button>
            <ShareReportButton />
          </div>
          <p className="mt-3 font-numeric text-[11px] text-[#77766E]">
            Currency: {REPORT_DATA.meta.currency} · Area unit: {REPORT_DATA.meta.areaUnit}
          </p>
        </div>
      </div>

      <div className="pt-6 flex flex-wrap items-center justify-between gap-4 text-[12px] text-[#77766E]">
        <p>
          Source basis: Supplied Master Report JSON v{REPORT_DATA.meta.version}. No unverified commercial figures or quotations invented.
        </p>
        <p className="font-numeric">
          {REPORT_DATA.meta.preparedDate} · {REPORT_DATA.meta.location}
        </p>
      </div>
    </div>
  </footer>
);
