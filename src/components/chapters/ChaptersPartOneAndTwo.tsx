import React from 'react';
import { ExternalLink } from 'lucide-react';
import { CHAPTER_INDEX, REPORT_DATA, REPORT_PARTS } from '../../data/reportData';
import {
  ChapterHeader,
  EditorialNote,
  ResearchTable,
  HairlineList,
  KeyFigure,
  PartDivider,
} from '../EditorialPrimitives';
import {
  CropDurationChart,
  SoilSubstrateCrossSection,
  TrialGroupChart,
} from '../ScientificCharts';
import keralaRaisedBedImg from '../../assets/images/kerala_raised_bed_turmeric_1798780007991.jpg';
import soillessSubstrateImg from '../../assets/images/soilless_substrate_growbag_1798780008096.jpg';
import polyhouseBagsImg from '../../assets/images/polyhouse_turmeric_bags_1798780007457.jpg';

const getMeta = (num: number) => CHAPTER_INDEX[num - 1];

export const ChaptersPartOneAndTwo: React.FC = () => {
  return (
    <>
      <PartDivider
        partLabel={REPORT_PARTS[0]}
        description="Project scope, evidence discipline, botanical distinction between species, published normal varieties, and CSIR-NEIST research context for Jor Lab KH-2."
      />

      {/* CHAPTER 01: Project Overview */}
      <section id={getMeta(1).id} className="print-chapter-break py-14 sm:py-16 border-b border-[#DCD8CD]">
        <ChapterHeader meta={getMeta(1)} />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-7">
            <p className="drop-cap text-[17.5px] leading-[1.72] text-[#252722] reading-measure mb-5">
              {REPORT_DATA.meta.primaryObjective}
            </p>
            <p className="text-[16px] leading-[1.7] text-[#3E4039] reading-measure mb-8">
              This publication serves strictly as an informational feasibility report. Every numerical benchmark, botanical identifier, and methodological requirement is grounded in the supplied Version {REPORT_DATA.meta.version} dataset, separating published research from unverified commercial assumptions.
            </p>

            <ResearchTable
              caption="Table 1.1 — Primary crops under evaluation"
              headers={[
                { label: 'Common name' },
                { label: 'Botanical name' },
                { label: 'Preferred material / Ref.' },
              ]}
              rows={REPORT_DATA.ch01Objectives.primaryCrops.map((crop) => [
                <span className="font-semibold text-[#173324]">{crop.name}</span>,
                <em className="font-editorial">{crop.botanicalName}</em>,
                crop.preferredMaterial ? (
                  <span className="font-numeric text-[13px]">
                    {crop.preferredMaterial} ({crop.registrationReference})
                  </span>
                ) : (
                  <span className="text-[#77766E]">Established varieties evaluated</span>
                ),
              ])}
            />

            <HairlineList
              title="Core study objectives (13 items)"
              items={REPORT_DATA.ch01Objectives.objectives}
              columns={2}
              ordered
            />
          </div>

          <div className="lg:col-span-5 lg:border-l lg:border-[#DCD8CD] lg:pl-10">
            <h3 className="font-editorial text-[1.2rem] text-[#173324] mb-3">
              Data Integrity Policy
            </h3>
            <p className="text-[15.5px] leading-[1.65] text-[#252722] mb-5">
              {REPORT_DATA.dataIntegrity.policy}
            </p>

            <HairlineList
              title="Recognised record types"
              items={REPORT_DATA.dataIntegrity.requiredRecordTypes}
            />

            <EditorialNote label="Key analytical distinctions" tone="caution">
              <ul className="space-y-1.5 text-[14px]">
                {REPORT_DATA.dataIntegrity.importantDistinctions.map((item, idx) => (
                  <li key={idx}>— {item}</li>
                ))}
              </ul>
            </EditorialNote>

            <div className="mt-6 border-t border-[#DCD8CD] pt-4">
              <p className="font-numeric text-[11px] tracking-wider text-[#795A3A] mb-2">
                Parameters never invented in this report
              </p>
              <p className="text-[14px] leading-[1.65] text-[#5B5B53]">
                {REPORT_DATA.dataIntegrity.neverInvent.join(' · ')}.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CHAPTER 02: Botanical Identity */}
      <section id={getMeta(2).id} className="print-chapter-break py-16 sm:py-20 bg-[#F1EDE2]/40 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10 border-b border-[#DCD8CD] print-surface">
        <div className="mx-auto max-w-[1280px]">
          <ChapterHeader
            meta={getMeta(2)}
            summary="Normal turmeric and black turmeric belong to the same botanical family (Zingiberaceae) but are distinct species with separate market channels, processing requirements, and authentication standards."
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-16">
            {/* Normal turmeric column */}
            <div className="border-t-2 border-[#244332] pt-5">
              <p className="font-numeric text-[11px] tracking-wider text-[#244332] mb-1">
                Species A · Established spice crop
              </p>
              <h3 className="font-editorial text-[1.6rem] text-[#173324] mb-1">
                {REPORT_DATA.ch02BotanicalIdentity.normal.name}
              </h3>
              <p className="font-editorial italic text-[17px] text-[#5B5B53] mb-6">
                {REPORT_DATA.ch02BotanicalIdentity.normal.botanicalName}
              </p>

              <dl className="divide-y divide-[#DCD8CD] text-[15px] mb-6">
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#77766E]">Family</dt>
                  <dd className="font-medium text-[#252722]">{REPORT_DATA.ch02BotanicalIdentity.normal.family}</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#77766E]">Commercial status</dt>
                  <dd className="text-right text-[#252722]">{REPORT_DATA.ch02BotanicalIdentity.normal.commercialStatus}</dd>
                </div>
              </dl>

              <HairlineList
                title="Primary products"
                items={REPORT_DATA.ch02BotanicalIdentity.normal.primaryProducts}
                columns={2}
              />
            </div>

            {/* Black turmeric column */}
            <div className="border-t-2 border-[#795A3A] pt-5">
              <p className="font-numeric text-[11px] tracking-wider text-[#795A3A] mb-1">
                Species B · Specialty botanical crop
              </p>
              <h3 className="font-editorial text-[1.6rem] text-[#173324] mb-1">
                {REPORT_DATA.ch02BotanicalIdentity.black.name}
              </h3>
              <p className="font-editorial italic text-[17px] text-[#5B5B53] mb-6">
                {REPORT_DATA.ch02BotanicalIdentity.black.botanicalName}
              </p>

              <dl className="divide-y divide-[#DCD8CD] text-[15px] mb-6">
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#77766E]">Family</dt>
                  <dd className="font-medium text-[#252722]">{REPORT_DATA.ch02BotanicalIdentity.black.family}</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#77766E]">Preferred genotype</dt>
                  <dd className="font-numeric text-[#252722]">{REPORT_DATA.ch02BotanicalIdentity.black.preferredGenotype}</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#77766E]">Registration number</dt>
                  <dd className="font-numeric text-[#252722]">{REPORT_DATA.ch02BotanicalIdentity.black.registrationNumber}</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#77766E]">Commercial status</dt>
                  <dd className="text-right text-[#252722]">{REPORT_DATA.ch02BotanicalIdentity.black.commercialStatus}</dd>
                </div>
              </dl>

              <HairlineList
                title="Primary products"
                items={REPORT_DATA.ch02BotanicalIdentity.black.primaryProducts}
                columns={2}
              />
            </div>
          </div>

          <EditorialNote label="Botanical Identity Warning" tone="caution">
            {REPORT_DATA.ch02BotanicalIdentity.black.identityWarning}
          </EditorialNote>
        </div>
      </section>

      {/* CHAPTER 03: Normal Turmeric Varieties */}
      <section id={getMeta(3).id} className="print-chapter-break py-14 sm:py-18 border-b border-[#DCD8CD]">
        <ChapterHeader
          meta={getMeta(3)}
          summary="Published agronomic profiles for three ICAR-IISR released varieties alongside additional commercial types noted for evaluation without published numeric parameters in the supplied dataset."
        />

        <ResearchTable
          caption="Table 3.1 — Normal turmeric varieties recorded in Version 6.0"
          headers={[
            { label: 'Variety / Type' },
            { label: 'Duration (days)', align: 'right' },
            { label: 'Fresh yield (t/ha)', align: 'right' },
            { label: 'Dry recovery (%)', align: 'right' },
            { label: 'Curcumin (%)', align: 'right' },
            { label: 'Evidence classification' },
          ]}
          rows={REPORT_DATA.ch03NormalVarieties.varieties.map((v) => [
            <span className="font-semibold text-[#173324]">{v.name}</span>,
            v.cropDurationDays !== null ? String(v.cropDurationDays) : '—',
            v.freshYieldTPerHa !== null ? (
              <span>
                {v.freshYieldTPerHa.toFixed(2)}
                {v.reportedHigherYieldTPerHa ? (
                  <span className="block text-[11px] text-[#77766E]">
                    Higher reported: {v.reportedHigherYieldTPerHa} t/ha
                  </span>
                ) : null}
              </span>
            ) : (
              '—'
            ),
            v.dryRecoveryPercent !== null ? `${v.dryRecoveryPercent.toFixed(2)}%` : '—',
            v.curcuminPercent !== null ? `${v.curcuminPercent.toFixed(1)}%` : '—',
            <span className="text-[13px] text-[#5B5B53]">{v.evidenceType}</span>,
          ])}
          footnote="Values marked '—' are not available in supplied research and have not been substituted with external estimates. IISR Pragati carries an additional reported higher yield of 52 t/ha in the supplied JSON."
        />

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5">
            <h3 className="font-editorial text-[1.25rem] text-[#173324] mb-2">
              Variety selection criteria
            </h3>
            <p className="text-[15px] leading-[1.6] text-[#5B5B53]">
              Variety choice in Kerala must balance fresh yield with dry recovery, buyer chemical specification, disease resilience, and verified planting-material supply rather than headline tonnage alone.
            </p>
          </div>
          <div className="lg:col-span-7">
            <HairlineList
              items={REPORT_DATA.ch03NormalVarieties.selectionCriteria}
              columns={2}
              ordered
            />
          </div>
        </div>
      </section>

      {/* CHAPTER 04: Black Turmeric KH-2 Research (Corrected in Version 6.0) */}
      <section id={getMeta(4).id} className="print-chapter-break py-16 sm:py-20 border-b border-[#DCD8CD]">
        <ChapterHeader
          meta={getMeta(4)}
          summary="Version 6.0 separates corrected Jor Lab KH-2 genotype-specific performance from the separate multilocation trial mean. Both originate from the peer-reviewed Genes 2022 study."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-8">
            <p className="text-[16.5px] leading-[1.7] text-[#252722] reading-measure mb-6">
              Published germplasm research led by{' '}
              <strong className="font-semibold text-[#173324]">
                {REPORT_DATA.ch04Kh2Research.researchInstitution}
              </strong>{' '}
              and reported in <em>{REPORT_DATA.ch04Kh2Research.researchReference.journal}</em> ({REPORT_DATA.ch04Kh2Research.researchReference.year},{' '}
              <span className="font-numeric">
                {REPORT_DATA.ch04Kh2Research.researchReference.volume}({REPORT_DATA.ch04Kh2Research.researchReference.issue}), {REPORT_DATA.ch04Kh2Research.researchReference.article}
              </span>) evaluated{' '}
              <span className="font-numeric">{REPORT_DATA.ch04Kh2Research.accessionsEvaluated}</span>{' '}
              <em>{REPORT_DATA.ch04Kh2Research.botanicalName}</em> accessions, documenting registered genotype{' '}
              <span className="font-numeric">{REPORT_DATA.ch04Kh2Research.genotype}</span> ({REPORT_DATA.ch04Kh2Research.registration}).
            </p>

            <p className="font-numeric text-[11px] tracking-wider text-[#244332] mb-2">
              A. Corrected KH-2 genotype-specific results (Published research + acre conversion)
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 my-4 pb-6 border-b border-[#DCD8CD]">
              <KeyFigure
                label="Fresh rhizome yield"
                value={REPORT_DATA.ch04Kh2Research.correctedGenotypeResults.freshRhizomeYieldTPerAcre.toFixed(2)}
                unit="t/acre"
                accent="earth"
                detail={`${REPORT_DATA.ch04Kh2Research.correctedGenotypeResults.freshRhizomeYieldTPerHa} t/ha source`}
              />
              <KeyFigure
                label="Dry rhizome recovery"
                value={REPORT_DATA.ch04Kh2Research.correctedGenotypeResults.dryRhizomeRecoveryPercent.toFixed(2)}
                unit="%"
                accent="earth"
                detail="KH-2 genotype-specific"
              />
              <KeyFigure
                label="Calculated dry output"
                value={REPORT_DATA.ch04Kh2Research.correctedGenotypeResults.calculatedDryOutputTPerAcre.toFixed(2)}
                unit="t/acre"
                accent="forest"
                detail="10.61 × 25.92%"
              />
              <KeyFigure
                label="Essential oil"
                value={REPORT_DATA.ch04Kh2Research.correctedGenotypeResults.essentialOilPercent.toFixed(2)}
                unit="%"
                accent="ink"
                detail="Published KH-2 figure"
              />
            </div>

            <div className="my-6 border border-[#DCD8CD] bg-[#F1EDE2]/70 p-5 print-subtle-bg">
              <p className="font-numeric text-[11px] tracking-wider text-[#795A3A] mb-2">
                B. Separate multilocation trial mean (Do NOT label as KH-2 genotype-specific)
              </p>
              <div className="grid grid-cols-3 gap-4 text-[14px] tabular-nums mb-2">
                <div>
                  <span className="text-[#77766E] block text-[11.5px]">Fresh yield</span>
                  <strong className="font-numeric text-[#252722]">
                    {REPORT_DATA.ch04Kh2Research.separateMultilocationTrialMean.freshYieldTPerAcre.toFixed(2)} t/acre
                  </strong>
                  <span className="block text-[11px] text-[#77766E]">
                    ({REPORT_DATA.ch04Kh2Research.separateMultilocationTrialMean.freshYieldTPerHa} t/ha)
                  </span>
                </div>
                <div>
                  <span className="text-[#77766E] block text-[11.5px]">Dry recovery</span>
                  <strong className="font-numeric text-[#252722]">
                    {REPORT_DATA.ch04Kh2Research.separateMultilocationTrialMean.dryRecoveryPercent.toFixed(2)}%
                  </strong>
                </div>
                <div>
                  <span className="text-[#77766E] block text-[11.5px]">Calculated dry</span>
                  <strong className="font-numeric text-[#252722]">
                    {REPORT_DATA.ch04Kh2Research.separateMultilocationTrialMean.calculatedDryOutputTPerAcre.toFixed(2)} t/acre
                  </strong>
                </div>
              </div>
              <p className="text-[13px] text-[#6E4F33] leading-[1.5]">
                {REPORT_DATA.ch04Kh2Research.separateMultilocationTrialMean.warning}
              </p>
            </div>

            <a
              href={REPORT_DATA.ch04Kh2Research.researchReference.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 border-b border-[#244332] pb-0.5 text-[14.5px] font-medium text-[#173324] hover:text-[#795A3A] hover:border-[#795A3A] transition-colors"
            >
              <span>Read original research: Genes 2022, 13(10), 1807 (mdpi.com)</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          <div className="lg:col-span-4">
            <EditorialNote label="Research Limitations & v6.0 Correction" tone="caution">
              <ul className="space-y-2.5 text-[14px]">
                {REPORT_DATA.ch04Kh2Research.limitations.map((lim, i) => (
                  <li key={i} className="leading-[1.5]">
                    {String(i + 1).padStart(2, '0')}. {lim}
                  </li>
                ))}
              </ul>
            </EditorialNote>
          </div>
        </div>
      </section>

      <PartDivider
        partLabel={REPORT_PARTS[1]}
        description="Crop durations, Kerala monsoon climate suitability, field soil operations, experimental soilless substrate management, the 80-plant trial protocol, and the CV Hydro private case study."
      />

      {/* CHAPTER 05: Crop Duration and Kerala Suitability */}
      <section id={getMeta(5).id} className="print-chapter-break py-14 sm:py-18 border-b border-[#DCD8CD]">
        <ChapterHeader
          meta={getMeta(5)}
          summary="Both species yield one main harvest per crop cycle. Actual annual cycles depend on variety duration, land preparation, planting schedule, and harvest timing under Kerala’s monsoon climate."
        />

        <CropDurationChart />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mt-8">
          <div className="border-t border-[#244332]/40 pt-4">
            <h3 className="font-editorial text-[1.25rem] text-[#173324] mb-1">
              Normal turmeric — Kerala suitability
            </h3>
            <p className="text-[14.5px] text-[#5B5B53] mb-4">
              {REPORT_DATA.ch05DurationAndSuitability.keralaSuitability.normal.suitability}. One main harvest per crop cycle.
            </p>
            <HairlineList
              title="Main agronomic risks in Kerala"
              items={REPORT_DATA.ch05DurationAndSuitability.keralaSuitability.normal.mainRisks}
            />
          </div>

          <div className="border-t border-[#795A3A]/40 pt-4">
            <h3 className="font-editorial text-[1.25rem] text-[#173324] mb-1">
              Black turmeric — Kerala suitability
            </h3>
            <p className="text-[14.5px] text-[#5B5B53] mb-4">
              {REPORT_DATA.ch05DurationAndSuitability.keralaSuitability.black.suitability}
            </p>
            <HairlineList
              title="Main agronomic & commercial risks"
              items={REPORT_DATA.ch05DurationAndSuitability.keralaSuitability.black.mainRisks}
            />
          </div>
        </div>

        <div className="mt-8 bg-[#F1EDE2]/60 border border-[#DCD8CD] p-6 print-subtle-bg">
          <HairlineList
            title="Recommended Kerala site management practices"
            items={REPORT_DATA.ch05DurationAndSuitability.keralaSuitability.recommendedSiteManagement}
            columns={2}
          />
          <p className="mt-4 text-[13px] text-[#5B5B53]">
            Annual cycle rule: {REPORT_DATA.ch05DurationAndSuitability.duration.harvestCycles.annualCycles}
          </p>
        </div>
      </section>

      {/* CHAPTER 06: Conventional Soil Cultivation */}
      <section id={getMeta(6).id} className="print-chapter-break py-14 sm:py-16 border-b border-[#DCD8CD]">
        <ChapterHeader
          meta={getMeta(6)}
          summary="Standard field operations sequenced from pre-planting soil testing through post-harvest drying and storage, accompanied by mandatory input-cost recording fields."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-8">
            <h3 className="text-[13px] font-sans font-semibold tracking-wide text-[#173324] mb-4">
              Sequential field operations (18 steps)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-0 border-t border-[#DCD8CD]">
              {REPORT_DATA.ch06SoilCultivation.operations.map((op, idx) => (
                <div
                  key={op}
                  className="flex items-baseline gap-2.5 py-2.5 border-b border-[#DCD8CD]/80 text-[14.5px] text-[#252722]"
                >
                  <span className="font-numeric text-[11px] text-[#795A3A] w-5 shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span>{op}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 border-t border-[#244332] pt-4 lg:border-t-0 lg:border-l lg:border-[#DCD8CD] lg:pl-8 lg:pt-0">
            <HairlineList
              title="Mandatory inputs to record"
              items={REPORT_DATA.ch06SoilCultivation.inputsToRecord}
            />
          </div>
        </div>

        <figure className="my-8 border border-[#DCD8CD] bg-[#F8F7F1] overflow-hidden avoid-break">
          <div className="aspect-[16/9] max-h-[380px] w-full overflow-hidden bg-[#E7E1D3]">
            <img
              src={keralaRaisedBedImg}
              alt="Traditional Kerala raised-bed turmeric farm with drainage channels and organic leaf mulch."
              className="h-full w-full object-cover"
              referrerPolicy="no-referrer"
              loading="lazy"
              decoding="async"
            />
          </div>
          <figcaption className="px-4 py-2.5 text-[12.5px] text-[#5B5B53]">
            Fig. 6.1 — Traditional Kerala raised-bed soil layout designed to prevent monsoon waterlogging and rhizome rot. <em>Illustrative field photograph.</em>
          </figcaption>
        </figure>

        <SoilSubstrateCrossSection />
      </section>

      {/* CHAPTER 07: Soilless and Substrate Cultivation */}
      <section id={getMeta(7).id} className="print-chapter-break py-14 sm:py-16 border-b border-[#DCD8CD]">
        <ChapterHeader
          meta={getMeta(7)}
          summary="Peer-reviewed 2025 Antalya, Türkiye substrate study data alongside the proposed experimental Kerala comparison (70/30 vs 75/25 cocopeat/perlite). Per-plant extrapolations are arithmetic only."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-8">
          <div className="lg:col-span-6">
            <figure className="border border-[#DCD8CD] bg-[#F8F7F1] overflow-hidden">
              <div className="aspect-[16/9] w-full overflow-hidden bg-[#E7E1D3]">
                <img
                  src={soillessSubstrateImg}
                  alt="Close-up of brown cocopeat mixed with white perlite granules inside a UV grow bag with a healthy turmeric shoot and black drip emitter."
                  className="h-full w-full object-cover"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <figcaption className="px-4 py-2.5 text-[12.5px] text-[#5B5B53]">
                Fig. 7.1 — Cocopeat + perlite substrate inside a UV grow bag with drip fertigation emitter. <em>Illustrative field photograph.</em>
              </figcaption>
            </figure>
          </div>

          <div className="lg:col-span-6">
            <div className="border border-[#DCD8CD] bg-[#F1EDE2]/70 p-6 print-subtle-bg">
              <p className="font-numeric text-[11px] tracking-wider text-[#244332] mb-2">
                Published Research · 2025 Antalya, Türkiye Study
              </p>
              <p className="text-[14px] text-[#3E4039] mb-4">
                Best-performing substrate: <strong>{REPORT_DATA.ch07SoillessSubstrate.publishedStudy2025.bestSubstrate}</strong> at <strong>{REPORT_DATA.ch07SoillessSubstrate.publishedStudy2025.irrigationRegime}</strong>.
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-[13.5px] tabular-nums pb-4 border-b border-[#DCD8CD]">
                <div>
                  <span className="text-[#77766E] block text-[11px]">2022 best fresh/plant</span>
                  <strong className="font-numeric text-[#173324]">0.8267 kg</strong>
                </div>
                <div>
                  <span className="text-[#77766E] block text-[11px]">2022 best dry/plant</span>
                  <strong className="font-numeric text-[#173324]">0.1866 kg</strong>
                </div>
                <div>
                  <span className="text-[#77766E] block text-[11px]">2022 curcumin</span>
                  <strong className="font-numeric text-[#173324]">1.28%</strong>
                </div>
                <div>
                  <span className="text-[#77766E] block text-[11px]">Main-effect mean</span>
                  <strong className="font-numeric text-[#252722]">0.5214 kg/plant</strong>
                </div>
                <div>
                  <span className="text-[#77766E] block text-[11px]">Ref. density (5/m²)</span>
                  <strong className="font-numeric text-[#252722]">20,234 plants/ac</strong>
                </div>
                <div>
                  <span className="text-[#77766E] block text-[11px]">Extrapolated fresh*</span>
                  <strong className="font-numeric text-[#795A3A]">16.73 / 10.55 t/ac</strong>
                </div>
              </div>
              <p className="mt-3 text-[12.5px] leading-[1.5] text-[#6E4F33]">
                * {REPORT_DATA.ch07SoillessSubstrate.publishedStudy2025.warning}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start mb-8">
          <div className="lg:col-span-5">
            <div className="border border-[#DCD8CD] bg-[#F8F7F1] p-6 print-subtle-bg">
              <p className="font-numeric text-[11px] tracking-wider text-[#795A3A] mb-2">
                Proposed Kerala Experimental Trial
              </p>
              <div className="space-y-2 text-[15px] text-[#173324] font-semibold">
                <p>Mix A: 70% cocopeat + 30% perlite</p>
                <p>Mix B: 75% cocopeat + 25% perlite</p>
              </div>
              <p className="mt-3 pt-3 border-t border-[#DCD8CD] text-[13px] leading-[1.55] text-[#5B5B53]">
                {REPORT_DATA.ch07SoillessSubstrate.experimentalInitialMix.status}.
              </p>
            </div>

            <div className="mt-6">
              <HairlineList
                title="Candidate horticultural substrates"
                items={REPORT_DATA.ch07SoillessSubstrate.possibleSubstrates}
              />
            </div>
          </div>

          <div className="lg:col-span-7">
            <HairlineList
              title="Measurement requirements (12 parameters)"
              items={REPORT_DATA.ch07SoillessSubstrate.measurementRequirements}
              columns={2}
              ordered
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 mt-6 pt-6 border-t border-[#DCD8CD]">
              <HairlineList
                title="Advantages to test"
                items={REPORT_DATA.ch07SoillessSubstrate.advantagesToTest}
              />
              <HairlineList
                title="Disadvantages to test"
                items={REPORT_DATA.ch07SoillessSubstrate.disadvantagesToTest}
              />
            </div>
          </div>
        </div>
      </section>

      {/* CHAPTER 08: Hydroponic and Grow-Bag Trial */}
      <section id={getMeta(8).id} className="print-chapter-break py-14 sm:py-16 border-b border-[#DCD8CD]">
        <ChapterHeader
          meta={getMeta(8)}
          summary="Controlled 80-plant comparative trial separating crop species effects from growing-system effects before any capital commitment to commercial acreage."
        />

        <TrialGroupChart />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mt-6">
          <HairlineList
            title="Experimental integrity requirements"
            items={REPORT_DATA.ch08GrowBagTrial.experimentalRequirements}
          />
          <HairlineList
            title="Recorded trial parameters (13 metrics)"
            items={REPORT_DATA.ch08GrowBagTrial.parameters}
            columns={2}
          />
        </div>

        <EditorialNote label="Commercial Scaling Gate">
          {REPORT_DATA.ch08GrowBagTrial.commercialScaleRecommendation}
        </EditorialNote>
      </section>

      {/* CHAPTER 09: CV Hydro Case Study */}
      <section id={getMeta(9).id} className="print-chapter-break py-14 sm:py-16 border-b border-[#DCD8CD]">
        <ChapterHeader
          meta={getMeta(9)}
          summary="Media-reported private grow-bag case study. Highest reported bag weight (8.17 kg/bag) is NOT a verified average, and commercial yield per acre remains NULL pending 6 required audit records."
        />

        <figure className="my-6 border border-[#DCD8CD] bg-[#F8F7F1] overflow-hidden avoid-break">
          <div className="aspect-[16/9] max-h-[360px] w-full overflow-hidden bg-[#E7E1D3]">
            <img
              src={polyhouseBagsImg}
              alt="Symmetrical rows of white UV-stabilized grow bags inside a bright agricultural polyhouse with drip lines growing turmeric."
              className="h-full w-full object-cover"
              referrerPolicy="no-referrer"
              loading="lazy"
              decoding="async"
            />
          </div>
          <figcaption className="px-4 py-2.5 text-[12.5px] text-[#5B5B53]">
            Fig. 9.1 — Illustrative polyhouse grow-bag layout. <em>Not a photograph of the CV Hydro facility.</em>
          </figcaption>
        </figure>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 my-6">
              <KeyFigure
                label="Highest reported / bag"
                value={REPORT_DATA.ch09CvHydro.reportedInformation.freshYieldPerBagKg.toFixed(2)}
                unit="kg"
                accent="earth"
                detail="Max reported, NOT avg."
              />
              <KeyFigure
                label="Reported curcumin"
                value={REPORT_DATA.ch09CvHydro.reportedInformation.curcuminPercent.toFixed(2)}
                unit="%"
                accent="ink"
              />
              <KeyFigure
                label="Crop duration"
                value={String(REPORT_DATA.ch09CvHydro.reportedInformation.cropDurationMonths)}
                unit="months"
                accent="ink"
              />
              <KeyFigure
                label="Commercial t/acre"
                value="NULL"
                detail="Unverified records"
                accent="earth"
              />
            </div>

            <HairlineList
              title="6 records required before converting bag weight to commercial tonnes/acre"
              items={REPORT_DATA.ch09CvHydro.acreConversionRequirements}
              columns={2}
              ordered
            />

            <div className="mt-6">
              <a
                href={REPORT_DATA.ch09CvHydro.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border-b border-[#244332] pb-0.5 text-[14.5px] font-medium text-[#173324] hover:text-[#795A3A] hover:border-[#795A3A] transition-colors"
              >
                <span>Source: The Better India — CV Hydro soilless turmeric article</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <EditorialNote label="Evidence Classification · Commercial Reported" tone="caution">
              {REPORT_DATA.ch09CvHydro.interpretation}
            </EditorialNote>
          </div>
        </div>
      </section>
    </>
  );
};
