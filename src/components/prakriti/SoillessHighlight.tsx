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
    icon: FlaskConical,
    title: 'Protection from Heavy Metals',
    detail:
      'Open soil can hold leftover lead, chemicals, or dirty runoff from years past. Clean, fresh growing media and pure water help keep harmful heavy metals away from your food — confirmed with real lab checks.',
  },
  {
    icon: ShieldCheck,
    title: 'No Soggy Soil Disease & Fewer Pests',
    detail:
      'Raising plants inside clean, covered houses shields them from insects and wet-soil rot. Because plants stay naturally healthy, they need far fewer chemical sprays.',
  },
  {
    icon: Sprout,
    title: 'Pure, High-Quality Spices',
    detail:
      'Healthy, stress-free roots grow into firm, bright turmeric with rich natural colour and aroma — the kind of clean spice you feel good cooking with every day.',
  },
  {
    icon: Droplets,
    title: 'Right Care Every Single Day',
    detail:
      'Instead of facing heavy monsoon floods or dry heat, every plant receives the exact clean water and gentle nutrition it needs to stay strong from sprout to harvest.',
  },
  {
    icon: ThermometerSun,
    title: 'Cleaner from Root to Kitchen',
    detail:
      'Because roots sit above ground away from weeds, animal waste, and field mud, every harvest starts noticeably cleaner before careful washing and drying.',
  },
];

const REAL_CHALLENGES = [
  {
    icon: Scale,
    title: 'Higher Cost to Start',
    detail:
      'Covered houses, clean grow bags, raised benches, and drip lines cost more upfront than planting straight into open ground.',
  },
  {
    icon: FlaskConical,
    title: 'Lab Checks Still Matter',
    detail:
      'Clean growing reduces risk, but true safety always comes from testing finished spice batches for heavy metals, residues, and freshness.',
  },
  {
    icon: AlertTriangle,
    title: 'Needs Fresh Water Balance',
    detail:
      'Water and plant food must be kept light and balanced so mineral salts do not build up inside the grow bags.',
  },
  {
    icon: Zap,
    title: 'Steady Water & Power',
    detail:
      'Drip watering needs reliable clean water and electricity, with simple manual backup ready during power cuts.',
  },
  {
    icon: RefreshCw,
    title: 'Keeping the Base Fresh',
    detail:
      'After each harvest, the growing base must be carefully cleaned, checked, or replaced so the next crop starts just as pure.',
  },
  {
    icon: Sprout,
    title: 'Daily Hands-On Care',
    detail:
      'Because plants rely on us instead of open nature, growers check airflow, moisture, and leaf health every single day.',
  },
];

const COMPARISON_ROWS = [
  {
    factor: 'Heavy-metal safety',
    soil: 'Depends on past land use & runoff',
    soilless: 'Clean media & pure water lower risk*',
  },
  {
    factor: 'Pests & plant disease',
    soil: 'Open to field insects & wet-soil rot',
    soilless: 'Covered houses keep plants healthier',
  },
  {
    factor: 'Need for chemical sprays',
    soil: 'Often needed during wet seasons',
    soilless: 'Greatly reduced by clean protection',
  },
  {
    factor: 'Spice colour & quality',
    soil: 'Changes with rain, heat & soil',
    soilless: 'More even size, colour & clean aroma',
  },
  {
    factor: 'Cost & daily care',
    soil: 'Lower cost, simple open farming',
    soilless: 'Higher setup cost, daily gentle care',
  },
  {
    factor: 'How Prakriti uses it',
    soil: 'Trusted Kerala farms for core spices',
    soilless: 'Our clean-growing highlight & trial',
  },
];

const TRIAL_GROUPS = [
  { label: 'Everyday Turmeric · Open Soil', plants: 20, role: 'Trusted farm baseline' },
  { label: 'Everyday Turmeric · Clean Bags', plants: 20, role: 'Clean-growing test' },
  { label: 'Black Turmeric · Open Soil', plants: 20, role: 'Rare variety baseline' },
  { label: 'Black Turmeric · Clean Bags', plants: 20, role: 'Clean-growing test' },
];

const TABS: { id: SoillessTab; label: string; shortLabel: string }[] = [
  { id: 'uses', label: 'Why It’s Cleaner', shortLabel: 'Why Clean' },
  { id: 'compare', label: 'Soil vs Clean Grown', shortLabel: 'Compare' },
  { id: 'challenges', label: 'Honest Challenges', shortLabel: 'Honest View' },
  { id: 'trial', label: 'Our 80-Plant Trial', shortLabel: 'Our Trial' },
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
      className="py-9 sm:py-16 lg:py-20 bg-[#233419] text-[#FBF7EE] border-b border-[#1A2812] [content-visibility:auto] [contain-intrinsic-size:auto_680px]"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10">
        {/* Highlight Header Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-10 items-center pb-5 sm:pb-9 border-b border-[#FBF7EE]/15">
          <div className="lg:col-span-7">
            <p className="font-numeric text-[10.5px] sm:text-[11px] tracking-[0.16em] text-[#E9C982] mb-1.5 sm:mb-2">
              Why Clean Soilless Growing Matters
            </p>
            <h2 className="font-editorial text-[1.9rem] sm:text-[2.75rem] lg:text-[3.1rem] leading-[1.08] font-semibold text-[#FBF7EE] text-balance">
              Safer from heavy metals. Healthy plants. Pure spice.
            </h2>
            <p className="mt-2.5 sm:mt-3 text-[14px] sm:text-[15.5px] leading-[1.58] text-[#DDD6C7] max-w-2xl">
              Most spices grow in open fields where plants pick up pests, soggy soil disease, and polluted runoff. We champion clean soilless growing inside covered houses — giving every root pure water, clean food, and a safer, higher-quality start from farm to kitchen.
            </p>
          </div>

          <div className="lg:col-span-5">
            <div className="aspect-[16/9] sm:aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[#FBF7EE]/15 bg-[#1B2A13]">
              <CachedImage
                src={IMAGES.story02}
                alt="Sunlit Kerala covered greenhouse showing clean raised benches and protected turmeric grow bags"
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="h-full w-full object-cover object-center"
              />
            </div>
          </div>
        </div>

        {/* Open Editorial Benefit Highlights (plain visitor language, zero boxes) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-5 py-6 sm:py-7 border-b border-[#FBF7EE]/15">
          <div>
            <p className="font-editorial text-[1.35rem] sm:text-[1.55rem] font-semibold text-[#E9C982] leading-tight">
              Lower Metals
            </p>
            <p className="text-[12px] sm:text-[12.5px] text-[#CFC8B6] mt-1 leading-snug">
              Clean water &amp; pure growing base
            </p>
          </div>
          <div>
            <p className="font-editorial text-[1.35rem] sm:text-[1.55rem] font-semibold text-[#E9C982] leading-tight">
              Less Disease
            </p>
            <p className="text-[12px] sm:text-[12.5px] text-[#CFC8B6] mt-1 leading-snug">
              No soggy, infected open soil
            </p>
          </div>
          <div>
            <p className="font-editorial text-[1.35rem] sm:text-[1.55rem] font-semibold text-[#E9C982] leading-tight">
              Fewer Pests
            </p>
            <p className="text-[12px] sm:text-[12.5px] text-[#CFC8B6] mt-1 leading-snug">
              Covered houses, fewer sprays
            </p>
          </div>
          <div>
            <p className="font-editorial text-[1.35rem] sm:text-[1.55rem] font-semibold text-[#E9C982] leading-tight">
              Richer Quality
            </p>
            <p className="text-[12px] sm:text-[12.5px] text-[#CFC8B6] mt-1 leading-snug">
              Bright colour, aroma &amp; purity
            </p>
          </div>
        </div>

        {/* Clean Single-Line Underline Tabs (zero boxes, aligned flush on hairline) */}
        <div
          role="tablist"
          aria-label="Clean growing overview"
          className="flex items-center justify-between sm:justify-start sm:gap-8 border-b border-[#FBF7EE]/15 mt-2 sm:mt-4"
        >
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`-mb-px min-h-[44px] py-3 px-0.5 text-[12.5px] sm:text-[13.5px] font-medium transition-colors border-b-2 whitespace-nowrap cursor-pointer ${
                  active
                    ? 'border-[#E9C982] text-[#FBF7EE]'
                    : 'border-transparent text-[#BDB5A2] hover:text-[#E8DFCB]'
                }`}
              >
                <span className="sm:hidden">{tab.shortLabel}</span>
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Body — Open Editorial Flow */}
        <div className="pt-6 sm:pt-8">
          {activeTab === 'uses' && (
            <div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-0 md:gap-y-8">
                {USES_AND_WHY.map(({ icon: Icon, title, detail }) => (
                  <div
                    key={title}
                    className="py-4 md:py-0 border-b border-[#FBF7EE]/12 md:border-b-0 flex items-start gap-3.5"
                  >
                    <Icon
                      className="h-4.5 w-4.5 shrink-0 text-[#E9C982] mt-1"
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <h3 className="font-editorial text-[1.32rem] sm:text-[1.42rem] leading-tight text-[#FBF7EE]">
                        {title}
                      </h3>
                      <p className="mt-1.5 text-[13.5px] leading-[1.6] text-[#D7D0C0]">
                        {detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 sm:mt-8 pt-5 sm:pt-6 border-t border-[#FBF7EE]/15 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="border-l-2 border-[#E9C982]/80 pl-4 max-w-2xl">
                  <p className="font-numeric text-[10.5px] uppercase tracking-[0.14em] text-[#E9C982] mb-1">
                    Our Honest Promise
                  </p>
                  <p className="text-[13.5px] leading-[1.6] text-[#EAE3D4]">
                    We never make unverified claims. Our everyday spices come from carefully chosen Kerala soil farms, while our clean soilless method is grown side-by-side and checked through real harvests and lab tests before we scale it up.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onOpenResearchReport}
                  className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#E9C982] hover:text-[#FBF7EE] transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[40px]"
                >
                  <span>Read the full study</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          {activeTab === 'challenges' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-0 md:gap-y-8">
              {REAL_CHALLENGES.map(({ icon: Icon, title, detail }) => (
                <div
                  key={title}
                  className="py-4 md:py-0 border-b border-[#FBF7EE]/12 md:border-b-0 flex items-start gap-3.5"
                >
                  <Icon
                    className="h-4.5 w-4.5 shrink-0 text-[#F0B88A] mt-1"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <h3 className="font-editorial text-[1.32rem] sm:text-[1.42rem] leading-tight text-[#FBF7EE]">
                      {title}
                    </h3>
                    <p className="mt-1.5 text-[13.5px] leading-[1.6] text-[#D7D0C0]">
                      {detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'compare' && (
            <div>
              {/* Mobile: Open hairline comparison rows — zero boxes, zero scroll */}
              <div className="sm:hidden divide-y divide-[#FBF7EE]/14">
                {COMPARISON_ROWS.map((row) => (
                  <div key={row.factor} className="py-4 first:pt-1">
                    <h3 className="font-editorial text-[1.24rem] leading-snug text-[#FBF7EE] mb-2.5">
                      {row.factor}
                    </h3>
                    <div className="grid grid-cols-2 divide-x divide-[#FBF7EE]/12">
                      <div className="pr-3.5 min-w-0">
                        <p className="font-numeric text-[10px] uppercase tracking-[0.14em] text-[#A9A292] mb-1">
                          Open Soil
                        </p>
                        <p className="text-[12.5px] leading-[1.5] text-[#CFC8B6]">
                          {row.soil}
                        </p>
                      </div>
                      <div className="pl-3.5 min-w-0">
                        <p className="font-numeric text-[10px] uppercase tracking-[0.14em] text-[#E9C982] mb-1">
                          Clean Grown
                        </p>
                        <p className="text-[12.5px] leading-[1.5] text-[#FBF7EE]">
                          {row.soilless}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop / Tablet: Open hairline 3-column table */}
              <div className="hidden sm:block overflow-x-auto">
                <table className="w-full text-left text-[13.5px]">
                  <thead className="border-b border-[#FBF7EE]/20 text-[10.5px] font-numeric uppercase tracking-[0.14em] text-[#E9C982]">
                    <tr>
                      <th className="py-3 pr-6 font-medium">What Matters</th>
                      <th className="py-3 px-6 font-medium text-[#BDB5A2]">Open Soil</th>
                      <th className="py-3 pl-6 font-medium">Clean Soilless Growing</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#FBF7EE]/12 text-[#E6DFCF]">
                    {COMPARISON_ROWS.map((row) => (
                      <tr key={row.factor}>
                        <td className="py-4 pr-6 font-editorial text-[1.18rem] text-[#FBF7EE] whitespace-nowrap">
                          {row.factor}
                        </td>
                        <td className="py-4 px-6 text-[#C8C0AE]">{row.soil}</td>
                        <td className="py-4 pl-6 text-[#FBF7EE]">{row.soilless}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p className="mt-4 pt-3.5 border-t border-[#FBF7EE]/12 text-[11.5px] leading-[1.55] text-[#BFB8A6]">
                *Lower heavy-metal risk always depends on using pure water, clean growing media, and confirming finished batches with real lab tests.
              </p>
            </div>
          )}

          {activeTab === 'trial' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <div className="lg:col-span-7 divide-y divide-[#FBF7EE]/14">
                {TRIAL_GROUPS.map((g) => (
                  <div
                    key={g.label}
                    className="py-4 first:pt-0 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="font-numeric text-[10px] uppercase tracking-[0.12em] text-[#E9C982]">
                        {g.role}
                      </p>
                      <h3 className="font-editorial text-[1.25rem] sm:text-[1.35rem] leading-snug text-[#FBF7EE] mt-0.5">
                        {g.label}
                      </h3>
                    </div>
                    <p className="font-numeric text-[1.35rem] sm:text-[1.55rem] text-[#F3EAD7] tabular-nums shrink-0 text-right">
                      {g.plants}{' '}
                      <span className="text-[11.5px] text-[#BFB8A6]">plants</span>
                    </p>
                  </div>
                ))}
              </div>

              <div className="lg:col-span-5 border-l-2 border-[#E9C982]/80 pl-5 py-1">
                <p className="font-numeric text-[10.5px] uppercase tracking-[0.14em] text-[#E9C982] mb-2">
                  Prove It First
                </p>
                <p className="font-editorial text-[1.45rem] sm:text-[1.6rem] leading-[1.22] text-[#FBF7EE] mb-3">
                  We test one full harvest side-by-side before promising results.
                </p>
                <p className="text-[13.5px] leading-[1.6] text-[#D7D0C0]">
                  We compare plant health, disease resistance, clean root quality, aroma, and real harvest yield between open soil and clean grow bags — openly documented for every visitor.
                </p>
                <button
                  type="button"
                  onClick={onOpenResearchReport}
                  className="mt-5 inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#F3EAD7] px-5 py-2.5 text-[12.5px] font-medium text-[#1E2F15] hover:bg-[#FBF7EE] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Read Full Trial Plan</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
