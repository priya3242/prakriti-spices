import React from 'react';
import { ArrowRight, ShieldCheck, FlaskConical, Droplets, Leaf } from 'lucide-react';
import { IMAGES, QUALITY_PILLARS } from '../../data/prakritiCatalog';
import { CachedImage } from './CachedImage';

interface CultivationAndQualityProps {
  onOpenResearchReport: () => void;
}

const TRUST_STRIP = [
  { icon: ShieldCheck, title: 'Pest-Smart Growing', note: 'Protected, lower-spray trials' },
  { icon: FlaskConical, title: 'Heavy-Metal Aware', note: 'Clean media & batch checks' },
  { icon: Droplets, title: 'Controlled pH & EC', note: 'Consistent clean quality' },
  { icon: Leaf, title: 'Zero Dyes or Fillers', note: 'Single-origin Kerala spices' },
];

export const TrustFeatureStrip: React.FC = () => (
  <div className="border-b border-[#E2D5BE] bg-[#FBF7EE]">
    <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10 py-4 sm:py-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-0 lg:divide-x lg:divide-[#E2D5BE]">
        {TRUST_STRIP.map(({ icon: Icon, title, note }) => (
          <div key={title} className="flex items-center gap-2.5 sm:gap-3 lg:justify-center lg:px-4">
            <span className="inline-flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-full bg-[#263A1B] text-[#E9C982]">
              <Icon className="h-4 w-4" aria-hidden="true" strokeWidth={1.7} />
            </span>
            <div className="min-w-0">
              <p className="font-editorial text-[0.98rem] sm:text-[1.06rem] font-semibold text-[#263A1B] leading-tight truncate">
                {title}
              </p>
              <p className="text-[11px] sm:text-[12px] text-[#6E685B] leading-snug truncate">
                {note}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

/** Single minimal closing band merging quality assurances + open 29-chapter research study */
export const CultivationAndQuality: React.FC<CultivationAndQualityProps> = ({
  onOpenResearchReport,
}) => {
  return (
    <section
      id="quality"
      className="py-12 sm:py-16 bg-[#F6EFE1] text-[#232A1C] border-b border-[#E2D5BE]"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E2D5BE] pb-5 mb-6 sm:mb-8">
          <div className="max-w-2xl">
            <p className="font-numeric text-[10.5px] sm:text-[11px] tracking-[0.18em] text-[#6E4F33] mb-1">
              Quality &amp; Transparency
            </p>
            <h2 className="font-editorial text-[1.9rem] sm:text-[2.6rem] leading-[1.1] font-semibold text-[#263A1B] text-balance">
              Every jar shows what it is and how it was grown
            </h2>
          </div>
          <p className="text-[13px] sm:text-[14px] text-[#4B4E42] max-w-sm">
            Core spices come from drained Kerala soil farms; soilless lots are clearly labelled research trials.
          </p>
        </div>

        {/* Compact 3x2 Quality Promises */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 mb-8 sm:mb-10">
          {QUALITY_PILLARS.map((item, idx) => (
            <div
              key={item.title}
              className="rounded-xl border border-[#E2D5BE] bg-[#FBF7EE] p-4"
            >
              <div className="flex items-baseline gap-2 mb-1">
                <span className="font-numeric text-[10.5px] font-medium text-[#C88A1E]">
                  0{idx + 1}
                </span>
                <h3 className="font-editorial text-[1.22rem] font-semibold text-[#263A1B] leading-tight">
                  {item.title}
                </h3>
              </div>
              <p className="text-[13px] leading-[1.52] text-[#4B4E42]">
                {item.detail}
              </p>
            </div>
          ))}
        </div>

        {/* Compact Open Research Feature Banner */}
        <div
          id="cultivation"
          className="overflow-hidden rounded-2xl border border-[#D9CBB0] bg-[#F3EAD7] grid grid-cols-1 lg:grid-cols-12 items-stretch"
        >
          <div className="lg:col-span-5 relative aspect-[16/10] lg:aspect-auto lg:min-h-[210px] overflow-hidden bg-[#263A1B]">
            <CachedImage
              src={IMAGES.spiceMacroHook}
              alt="Sunlit antique brass mortar overflowing with fresh golden turmeric, indigo-blue sliced black turmeric, peppercorns, green cardamom, and cinnamon bark"
              sizes="(max-width: 1024px) 100vw, 42vw"
              className="h-full w-full object-cover object-center"
            />
          </div>
          <div className="lg:col-span-7 px-5 py-6 sm:px-8 sm:py-7 flex flex-col justify-center gap-3.5">
            <div>
              <p className="font-numeric text-[10.5px] tracking-[0.16em] text-[#6E4F33] mb-1">
                Open Agricultural Study · Version 5.1
              </p>
              <h3 className="font-editorial text-[1.5rem] sm:text-[1.9rem] font-semibold leading-[1.16] text-[#263A1B] text-balance">
                29-Chapter Turmeric &amp; Black Turmeric Feasibility Report
              </h3>
              <p className="mt-1.5 text-[13.5px] leading-[1.55] text-[#45473C] max-w-xl">
                Yield benchmarks, soil vs. grow-bag economics, KH-2 authentication, and references — published openly with zero marketing hype.
              </p>
            </div>
            <div>
              <button
                type="button"
                onClick={onOpenResearchReport}
                className="inline-flex items-center gap-2 rounded-full bg-[#263A1B] px-5 py-2.5 text-[13px] font-medium text-[#FBF7EE] hover:bg-[#324A24] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Open Full Report</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
