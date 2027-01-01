import React from 'react';
import { ArrowLeft, Printer, Search } from 'lucide-react';
import { CHAPTER_INDEX, REPORT_DATA } from '../data/reportData';
import {
  SearchDialog,
  ShareReportButton,
  BackToTopButton,
  TableOfContentsSection,
  PrintCoverPage,
  PublicationFooter,
} from './PublicationChrome';
import { ChaptersPartOneAndTwo } from './chapters/ChaptersPartOneAndTwo';
import { ChaptersPartThreeAndFour } from './chapters/ChaptersPartThreeAndFour';
import { ChaptersPartFive } from './chapters/ChaptersPartFive';
import goldenVsBlackImg from '../assets/images/golden_vs_black_rhizomes_1798780008953.jpg';
import keralaRaisedBedImg from '../assets/images/kerala_raised_bed_turmeric_1798780007991.jpg';
import polyhouseBagsImg from '../assets/images/polyhouse_turmeric_bags_1798780007457.jpg';

interface ResearchReportViewProps {
  onNavigateHome: () => void;
  reportSearchOpen: boolean;
  setReportSearchOpen: (open: boolean) => void;
}

/** Lazy-loaded 29-Chapter Research Report v6.0 so storefront visitors download 0 KB of report data on '/' */
const ResearchReportView: React.FC<ResearchReportViewProps> = ({
  onNavigateHome,
  reportSearchOpen,
  setReportSearchOpen,
}) => {
  return (
    <div id="top" className="min-h-screen bg-[#FAF8F2] text-[#232520]">
      <PrintCoverPage />

      <header className="no-print sticky top-0 z-40 border-b border-[#DDD6C7] bg-[#FAF8F2] sm:bg-[#FAF8F2]/96 sm:backdrop-blur-xs">
        <div className="mx-auto flex h-14 max-w-[1280px] items-center justify-between gap-6 px-4 sm:px-6 lg:px-10">
          <button
            type="button"
            onClick={onNavigateHome}
            className="inline-flex items-center gap-2 font-editorial text-[1.15rem] font-semibold text-[#263A1B] hover:text-[#6E4F33] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>PRAKRITI SPICES</span>
          </button>

          <nav className="hidden md:flex items-center gap-6 text-[13.5px] text-[#454740]">
            <a href="#ch-01-overview" className="hover:text-[#173324] whitespace-nowrap shrink-0">Overview</a>
            <a href="#ch-04-kh2-research" className="hover:text-[#173324] whitespace-nowrap shrink-0">KH-2 Data</a>
            <a href="#ch-07-soilless-substrate" className="hover:text-[#173324] whitespace-nowrap shrink-0">Soilless</a>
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
            <div className="lg:col-span-6 flex flex-col justify-between">
              <div>
                <p className="font-numeric text-[11px] text-[#6E4F33] mb-3">
                  Kerala, India · INR · Acre-based reporting (1 ac = 0.404686 ha)
                </p>
                <h1 className="font-editorial text-[2.3rem] sm:text-[3.2rem] leading-[1.08] text-[#173324] text-balance">
                  {REPORT_DATA.meta.displayTitle}
                </h1>
                <p className="mt-5 text-[16.5px] leading-[1.65] text-[#3E4039] reading-measure">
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

            <div className="lg:col-span-6 flex flex-col gap-3">
              <figure className="h-full flex flex-col border border-[#DCD8CD] bg-[#F1EDE2] overflow-hidden">
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#E7E1D3]">
                  <img
                    src={goldenVsBlackImg}
                    alt="Side-by-side botanical comparison of freshly sliced golden Curcuma longa normal turmeric rhizome and deep slate-indigo Curcuma caesia black turmeric rhizome."
                    className="h-full w-full object-cover"
                    referrerPolicy="no-referrer"
                    loading="eager"
                    decoding="async"
                  />
                </div>
                <figcaption className="px-4 py-3 text-[12.5px] leading-[1.5] text-[#5B5B53] flex flex-wrap items-baseline justify-between gap-2">
                  <span>
                    <strong className="text-[#173324]">Left:</strong> <em>Curcuma longa</em> (golden normal) ·{' '}
                    <strong className="text-[#6E4F33]">Right:</strong> <em>Curcuma caesia</em> (slate-indigo black)
                  </span>
                  <span className="font-numeric text-[10.5px] text-[#77766E]">Illustrative field plate</span>
                </figcaption>
              </figure>
            </div>
          </div>

          {/* At-a-glance v6.0 Corrected Soil Benchmarks Strip */}
          <div className="mt-10 pt-8 border-t border-[#DDD6C7] grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <p className="font-numeric text-[11px] text-[#6F6D64] mb-1">Normal Soil · IISR Prathibha</p>
              <p className="font-editorial text-[1.75rem] leading-none text-[#173324] tabular-nums">15.83 t/ac</p>
              <p className="mt-1 text-[12.5px] text-[#5B5B53]">2.93 t/ac dry (18.50% recovery)</p>
            </div>
            <div>
              <p className="font-numeric text-[11px] text-[#6E4F33] mb-1">Black KH-2 · Corrected v6.0</p>
              <p className="font-editorial text-[1.75rem] leading-none text-[#6E4F33] tabular-nums">10.61 t/ac</p>
              <p className="mt-1 text-[12.5px] text-[#5B5B53]">2.75 t/ac dry (25.92% recovery)</p>
            </div>
            <div>
              <p className="font-numeric text-[11px] text-[#6F6D64] mb-1">Dry Output Ratio (KH-2 vs Normal)</p>
              <p className="font-editorial text-[1.75rem] leading-none text-[#173324] tabular-nums">93.87%</p>
              <p className="mt-1 text-[12.5px] text-[#5B5B53]">Parity price ratio: 1.065× (+6.55%)</p>
            </div>
            <div>
              <p className="font-numeric text-[11px] text-[#6F6D64] mb-1">Kerala DES 2023–24 Soil Cost A</p>
              <p className="font-editorial text-[1.75rem] leading-none text-[#173324] tabular-nums">₹64,545/ac</p>
              <p className="mt-1 text-[12.5px] text-[#5B5B53]">Kannur: ₹75,029 · Not soilless budget</p>
            </div>
          </div>

          {/* Real Field Visual Comparison Pair: Soil vs Soilless */}
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
            <figure className="border border-[#DCD8CD] bg-[#F8F7F1] overflow-hidden">
              <div className="aspect-[16/9] w-full overflow-hidden bg-[#E7E1D3]">
                <img
                  src={keralaRaisedBedImg}
                  alt="Traditional Kerala raised-bed soil turmeric cultivation with drainage trenches and green leaf mulch."
                  className="h-full w-full object-cover"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <figcaption className="px-4 py-3 text-[13px] text-[#3E4039] leading-[1.5]">
                <span className="font-semibold text-[#173324]">Conventional soil cultivation</span> — Kerala raised beds with monsoon drainage trenches.{' '}
                <span className="font-numeric text-[11px] text-[#77766E]">Illustrative field photograph</span>
              </figcaption>
            </figure>

            <figure className="border border-[#DCD8CD] bg-[#F8F7F1] overflow-hidden">
              <div className="aspect-[16/9] w-full overflow-hidden bg-[#E7E1D3]">
                <img
                  src={polyhouseBagsImg}
                  alt="Modern Kerala polyhouse with rows of white UV grow bags holding lush turmeric plants irrigated via black drip lines."
                  className="h-full w-full object-cover"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <figcaption className="px-4 py-3 text-[13px] text-[#3E4039] leading-[1.5]">
                <span className="font-semibold text-[#173324]">Soilless polyhouse grow-bags</span> — Cocopeat + perlite substrate with precision drip fertigation.{' '}
                <span className="font-numeric text-[11px] text-[#77766E]">Illustrative field photograph</span>
              </figcaption>
            </figure>
          </div>

          {/* Evidence Classification Legend (Zero-pill clean editorial typography) */}
          <div className="mt-8 pt-6 border-t border-[#DDD6C7]">
            <p className="font-numeric text-[11px] tracking-wider text-[#6F6D64] mb-3">
              Evidence Classification Policy (Version 6.0)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 text-[12.5px] leading-[1.45]">
              {REPORT_DATA.evidencePolicy.classifications.map((c) => (
                <div key={c.tier} className="border-t border-[#DCD8CD] pt-2">
                  <p className="font-semibold text-[#173324]">{c.tier}</p>
                  <p className="text-[#5B5B53] mt-0.5">{c.definition}</p>
                </div>
              ))}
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
};

export default ResearchReportView;
