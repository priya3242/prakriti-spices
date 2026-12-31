import React from 'react';
import {
  Droplets,
  ShieldCheck,
  Sprout,
  AlertTriangle,
  Scale,
  FlaskConical,
  ArrowRight,
  Zap,
  ThermometerSun,
  RefreshCw,
} from 'lucide-react';
import { IMAGES } from '../../data/prakritiCatalog';
import { usePersistentState } from '../../utils/storageAndCache';
import { CachedImage } from './CachedImage';

type SoillessTab = 'uses' | 'challenges' | 'compare' | 'trial';

interface SoillessHighlightProps {
  onOpenResearchReport: () => void;
}

const USES_AND_WHY = [
  {
    icon: ShieldCheck,
    title: 'Pest & Disease Prevention',
    detail:
      'Protected polyhouses and isolated grow bags physically shield crops from many open-field pests and soil-borne fungal or bacterial rot — cutting reliance on heavy chemical sprays.',
  },
  {
    icon: FlaskConical,
    title: 'Lower Heavy-Metal Risk',
    detail:
      'Open soil can absorb legacy heavy metals (like lead, arsenic, or cadmium) and runoff residues. Clean, washed cocopeat/perlite media and monitored water greatly reduce that exposure, backed by lab screening.',
  },
  {
    icon: Sprout,
    title: 'Cleaner Culinary Quality',
    detail:
      'Consistent moisture, balanced nutrition, and clean root zones support uniform rhizome size, rich colour, aroma, and low-residue spices suited for health-conscious everyday kitchens.',
  },
  {
    icon: Droplets,
    title: 'Controlled Environment',
    detail:
      'Growers actively guide pH, EC, irrigation, airflow, and drainage — keeping crops steady instead of leaving roots exposed to Kerala monsoon floods, dry spells, or unknown soil chemistry.',
  },
  {
    icon: ThermometerSun,
    title: 'Reduced Contamination',
    detail:
      'Because roots sit above ground in clean containers rather than open fields, crops avoid animal waste, mixed farm runoff, and unwanted weeds — making harvest washing cleaner and simpler.',
  },
];

const REAL_CHALLENGES = [
  {
    icon: Scale,
    title: 'Higher Initial Cost',
    detail:
      'Grow bags, washed cocopeat, perlite, benches, controllers, drip lines, and polyhouse framing cost noticeably more upfront than conventional raised soil beds.',
  },
  {
    icon: FlaskConical,
    title: 'Lab Testing Still Essential',
    detail:
      'Soilless growing lowers contamination risk, yet clean food claims still require real batch testing for heavy metals, pesticide residues, moisture, and microbial safety.',
  },
  {
    icon: AlertTriangle,
    title: 'Salt Accumulation Risk',
    detail:
      'Without checking both irrigation-water EC and drainage runoff EC, dissolved salts quietly build up inside the bag and stress roots.',
  },
  {
    icon: Zap,
    title: 'Water & Power Dependency',
    detail:
      'Automated dosing controllers and drip irrigation depend on uninterrupted clean water and electricity — power cuts require quick manual backup.',
  },
  {
    icon: RefreshCw,
    title: 'Substrate Replacement',
    detail:
      'After harvest, media cannot be reused blindly; it must be flushed, tested, sanitized, or replaced, adding recurring material cost.',
  },
  {
    icon: Sprout,
    title: 'Daily Management Discipline',
    detail:
      'Tighter control demands closer daily monitoring of pH, EC, airflow, drainage volume, and monsoon humidity inside protected structures.',
  },
];

const COMPARISON_ROWS = [
  {
    factor: 'Pest & rot prevention',
    soil: 'Exposed to open-field pests & wet soil rot',
    soilless: 'Protected netting + isolated clean root zones',
  },
  {
    factor: 'Heavy-metal & residue risk',
    soil: 'Depends on land history & field runoff',
    soilless: 'Lower risk via tested media & clean water*',
  },
  {
    factor: 'Growing control (pH/EC)',
    soil: 'Weather & soil variability hard to adjust',
    soilless: 'Active controller-guided water & nutrients',
  },
  {
    factor: 'Spice quality consistency',
    soil: 'Varies across rain, soil pockets & season',
    soilless: 'More uniform size, moisture & clean harvest',
  },
  {
    factor: 'Upfront cost & power need',
    soil: 'Lower cost & minimal electricity',
    soilless: 'Higher setup cost + pump/controller power',
  },
  {
    factor: 'Role at Prakriti Spices',
    soil: 'Commercial baseline for core spices',
    soilless: 'Active highlight & R&D comparison trial',
  },
];

const TRIAL_GROUPS = [
  { label: 'Normal Turmeric · Soil', plants: 20, role: 'Baseline control' },
  { label: 'Normal Turmeric · Grow Bag', plants: 20, role: 'Soilless media test' },
  { label: 'Black KH-2 · Soil', plants: 20, role: 'Specialty soil control' },
  { label: 'Black KH-2 · Grow Bag', plants: 20, role: 'Specialty media test' },
];

const TABS: { id: SoillessTab; label: string }[] = [
  { id: 'uses', label: 'Quality & Safety' },
  { id: 'challenges', label: 'Real Challenges' },
  { id: 'compare', label: 'Soil vs Soilless' },
  { id: 'trial', label: '80-Plant Trial' },
];

export const SoillessHighlight: React.FC<SoillessHighlightProps> = ({
  onOpenResearchReport,
}) => {
  const [activeTab, setActiveTab] = usePersistentState<SoillessTab>(
    'soilless_tab',
    'uses'
  );

  return (
    <section
      id="soilless-highlight"
      className="py-12 sm:py-16 lg:py-20 bg-[#233419] text-[#FBF7EE] border-b border-[#1A2812]"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10">
        {/* Highlight Header Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center pb-7 sm:pb-9 border-b border-[#FBF7EE]/15">
          <div className="lg:col-span-7">
            <p className="font-numeric text-[11px] tracking-[0.18em] text-[#E9C982] mb-2">
              Our Cultivation Highlight · Clean, Controlled Growing
            </p>
            <h2 className="font-editorial text-[2rem] sm:text-[2.75rem] lg:text-[3.1rem] leading-[1.08] font-semibold text-[#FBF7EE] text-balance">
              Cleaner quality, fewer pests &amp; lower heavy-metal risk
            </h2>
            <p className="mt-3 text-[14.5px] sm:text-[15.5px] leading-[1.6] text-[#DDD6C7] max-w-2xl">
              That is why soilless and hydroponic trials are our highlight: clean, tested growing media, protected pest prevention, and controlled pH/EC nutrition reduce contamination risks like heavy metals and soil-borne rot — helping grow cleaner, health-conscious spices backed by honest lab checks.
            </p>
          </div>

          <div className="lg:col-span-5">
            <div className="aspect-[16/9] sm:aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[#FBF7EE]/15 bg-[#1B2A13]">
              <CachedImage
                src={IMAGES.story02}
                alt="Illustrated sunlit Kerala polyhouse greenhouse showcasing raised hydroponic benches and clean white grow bags"
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="h-full w-full object-cover object-center"
              />
            </div>
          </div>
        </div>

        {/* Compact Key Snapshot Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 py-6 border-b border-[#FBF7EE]/15">
          <div className="rounded-xl bg-[#1B2A13]/75 border border-[#FBF7EE]/10 px-3.5 py-3">
            <p className="font-numeric text-[1.15rem] sm:text-[1.35rem] font-medium text-[#E9C982] tabular-nums">
              70 / 30
            </p>
            <p className="text-[11.5px] sm:text-[12px] text-[#DDD6C7] mt-0.5 leading-snug">
              Cocopeat to perlite starting trial mix
            </p>
          </div>
          <div className="rounded-xl bg-[#1B2A13]/75 border border-[#FBF7EE]/10 px-3.5 py-3">
            <p className="font-numeric text-[1.15rem] sm:text-[1.35rem] font-medium text-[#E9C982] tabular-nums">
              80 plants
            </p>
            <p className="text-[11.5px] sm:text-[12px] text-[#DDD6C7] mt-0.5 leading-snug">
              4-group soil vs. grow-bag pilot design
            </p>
          </div>
          <div className="rounded-xl bg-[#1B2A13]/75 border border-[#FBF7EE]/10 px-3.5 py-3">
            <p className="font-numeric text-[1.15rem] sm:text-[1.35rem] font-medium text-[#E9C982] tabular-nums">
              pH &amp; EC
            </p>
            <p className="text-[11.5px] sm:text-[12px] text-[#DDD6C7] mt-0.5 leading-snug">
              Irrigation &amp; drainage runoff tracked
            </p>
          </div>
          <div className="rounded-xl bg-[#1B2A13]/75 border border-[#FBF7EE]/10 px-3.5 py-3">
            <p className="font-numeric text-[1.15rem] sm:text-[1.35rem] font-medium text-[#E9C982]">
              No hype
            </p>
            <p className="text-[11.5px] sm:text-[12px] text-[#DDD6C7] mt-0.5 leading-snug">
              Soil stays commercial baseline for now
            </p>
          </div>
        </div>

        {/* Interactive Phone-Friendly Segmented Tabs */}
        <div className="mt-6 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-full px-4 py-2 text-[12.5px] sm:text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#F3EAD7] text-[#1E2F15]'
                    : 'border border-[#FBF7EE]/20 bg-[#1B2A13]/55 text-[#E8DFCB] hover:bg-[#1B2A13]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab Body */}
        <div className="mt-5">
          {activeTab === 'uses' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
              {USES_AND_WHY.map(({ icon: Icon, title, detail }) => (
                <div
                  key={title}
                  className="rounded-xl border border-[#FBF7EE]/14 bg-[#1B2A13]/65 p-4 sm:p-5"
                >
                  <div className="flex items-center gap-2.5 mb-2">
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#324A24] text-[#E9C982]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <h3 className="font-editorial text-[1.25rem] sm:text-[1.35rem] leading-tight text-[#FBF7EE]">
                      {title}
                    </h3>
                  </div>
                  <p className="text-[13.5px] leading-[1.55] text-[#DDD6C7]">
                    {detail}
                  </p>
                </div>
              ))}
              <div className="rounded-xl border border-[#E9C982]/35 bg-[#2B3F1F] p-4 sm:p-5 flex flex-col justify-between">
                <div>
                  <p className="font-numeric text-[10.5px] tracking-wider text-[#E9C982] mb-1">
                    Case Study Context
                  </p>
                  <p className="text-[13.5px] leading-[1.55] text-[#FBF7EE]">
                    A published CV Hydro case study (Salem turmeric, grow bags, 9 months) reported <strong className="font-numeric text-[#E9C982]">8.17 kg</strong> fresh yield per bag and <strong className="font-numeric text-[#E9C982]">5.91%</strong> curcumin — inspiring our trials while reminding us private case studies are not independently replicated proof.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onOpenResearchReport}
                  className="mt-4 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#E9C982] hover:underline cursor-pointer w-fit"
                >
                  <span>Read Ch. 07–09 in full report</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          {activeTab === 'challenges' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
              {REAL_CHALLENGES.map(({ icon: Icon, title, detail }) => (
                <div
                  key={title}
                  className="rounded-xl border border-[#FBF7EE]/14 bg-[#1B2A13]/65 p-4 sm:p-5"
                >
                  <div className="flex items-center gap-2.5 mb-2">
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#6A2C2E]/45 text-[#F3C9A2]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <h3 className="font-editorial text-[1.25rem] sm:text-[1.35rem] leading-tight text-[#FBF7EE]">
                      {title}
                    </h3>
                  </div>
                  <p className="text-[13.5px] leading-[1.55] text-[#DDD6C7]">
                    {detail}
                  </p>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'compare' && (
            <div className="overflow-hidden rounded-xl border border-[#FBF7EE]/15 bg-[#1B2A13]/60">
              <div className="table-scroll">
                <table className="w-full text-left text-[13px] sm:text-[13.5px] min-w-[540px]">
                  <thead className="border-b border-[#FBF7EE]/15 text-[11px] font-numeric tracking-wider text-[#E9C982]">
                    <tr>
                      <th className="px-4 py-3 font-medium">Factor</th>
                      <th className="px-4 py-3 font-medium">Traditional Soil</th>
                      <th className="px-4 py-3 font-medium">Soilless / Grow Bag</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#FBF7EE]/10 text-[#E6DFCF]">
                    {COMPARISON_ROWS.map((row) => (
                      <tr key={row.factor}>
                        <td className="px-4 py-3 font-medium text-[#FBF7EE]">
                          {row.factor}
                        </td>
                        <td className="px-4 py-3 text-[#CFC8B6]">{row.soil}</td>
                        <td className="px-4 py-3 text-[#F3EAD7]">{row.soilless}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="border-t border-[#FBF7EE]/10 px-4 py-2.5 text-[11.5px] text-[#CFC8B6]">
                *Lower heavy-metal &amp; residue risk requires clean input water, washed/tested growing media, and verified batch lab testing — never assumed automatically.
              </p>
            </div>
          )}

          {activeTab === 'trial' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {TRIAL_GROUPS.map((g) => (
                  <div
                    key={g.label}
                    className="rounded-xl border border-[#FBF7EE]/14 bg-[#1B2A13]/70 p-4 flex flex-col justify-between"
                  >
                    <div>
                      <p className="font-numeric text-[11px] text-[#E9C982] mb-1">
                        {g.role}
                      </p>
                      <h3 className="font-editorial text-[1.25rem] text-[#FBF7EE]">
                        {g.label}
                      </h3>
                    </div>
                    <p className="mt-3 font-numeric text-[1.5rem] text-[#F3EAD7] tabular-nums">
                      {g.plants} <span className="text-[12px] text-[#CFC8B6]">plants</span>
                    </p>
                  </div>
                ))}
              </div>
              <div className="lg:col-span-5 rounded-xl border border-[#E9C982]/30 bg-[#2B3F1F] p-5 flex flex-col justify-between">
                <div>
                  <p className="font-numeric text-[10.5px] tracking-wider text-[#E9C982] mb-2">
                    Scaling Principle
                  </p>
                  <p className="font-editorial text-[1.45rem] leading-[1.25] text-[#FBF7EE] mb-2.5">
                    Complete at least one full crop cycle before scaling commercially.
                  </p>
                  <p className="text-[13px] leading-[1.55] text-[#DDD6C7]">
                    Every group tracks sprouting days, leaf count, tillering, disease incidence, water &amp; nutrient use, fresh weight, dry recovery %, and real cost per kg.
                  </p>
                </div>
                <div className="mt-4">
                  <button
                    type="button"
                    onClick={onOpenResearchReport}
                    className="inline-flex items-center gap-2 rounded-full bg-[#F3EAD7] px-5 py-2.5 text-[12.5px] font-medium text-[#1E2F15] hover:bg-[#FBF7EE] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>Explore Full Trial Spec</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
