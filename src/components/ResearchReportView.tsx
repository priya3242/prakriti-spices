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
import { BotanicalComparisonPlate } from './ScientificCharts';
import { ChaptersPartOneAndTwo } from './chapters/ChaptersPartOneAndTwo';
import { ChaptersPartThreeAndFour } from './chapters/ChaptersPartThreeAndFour';
import { ChaptersPartFive } from './chapters/ChaptersPartFive';

interface ResearchReportViewProps {
  onNavigateHome: () => void;
  reportSearchOpen: boolean;
  setReportSearchOpen: (open: boolean) => void;
}

/** Lazy-loaded 29-Chapter Research Report v5.1 so storefront visitors download 0 KB of report data on '/' */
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
};

export default ResearchReportView;
