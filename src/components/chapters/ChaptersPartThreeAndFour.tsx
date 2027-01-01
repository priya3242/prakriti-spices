import React from 'react';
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
  FreshYieldChart,
  DryRecoveryChart,
  DryOutputChart,
  ProcessingCapacityChart,
  BreakEvenParityChart,
  SoilVsSoillessEvidenceChart,
} from '../ScientificCharts';

const getMeta = (num: number) => CHAPTER_INDEX[num - 1];

export const ChaptersPartThreeAndFour: React.FC = () => {
  const ch18 = REPORT_DATA.ch18CompleteComparison;

  return (
    <>
      <PartDivider
        partLabel={REPORT_PARTS[2]}
        description="Published yield and dry-recovery conversions, domestic and export market structure, value-addition processing chains, and theoretical plant capacity."
      />

      {/* CHAPTER 10: Yield and Dry Recovery */}
      <section id={getMeta(10).id} className="print-chapter-break py-14 sm:py-18 border-b border-[#DCD8CD]">
        <ChapterHeader
          meta={getMeta(10)}
          summary="Side-by-side conversion of published per-hectare research benchmarks into per-acre fresh and calculated dry output equivalents before grading losses."
        />

        <ResearchTable
          caption="Table 10.1 — Corrected conventional soil benchmarks (Version 6.0, acre-based)"
          headers={[
            { label: 'Benchmark crop / Tier' },
            { label: 'Fresh (t/ha)', align: 'right' },
            { label: 'Fresh (t/acre)', align: 'right' },
            { label: 'Dry recovery (%)', align: 'right' },
            { label: 'Dry (t/acre)', align: 'right' },
            { label: 'Vs. normal (dry)', align: 'right' },
          ]}
          rows={[
            [
              <span className="font-semibold text-[#173324]">
                {REPORT_DATA.ch10YieldAndDryRecovery.normalPrathibha.label}
              </span>,
              REPORT_DATA.ch10YieldAndDryRecovery.normalPrathibha.freshTPerHa.toFixed(2),
              REPORT_DATA.ch10YieldAndDryRecovery.normalPrathibha.freshTPerAcre.toFixed(2),
              `${REPORT_DATA.ch10YieldAndDryRecovery.normalPrathibha.dryRecoveryPercent.toFixed(2)}%`,
              REPORT_DATA.ch10YieldAndDryRecovery.normalPrathibha.calculatedDryTPerAcre.toFixed(2),
              '100.00%',
            ],
            [
              <span className="font-semibold text-[#795A3A]">
                {REPORT_DATA.ch10YieldAndDryRecovery.blackKh2Genotype.label}
              </span>,
              REPORT_DATA.ch10YieldAndDryRecovery.blackKh2Genotype.freshTPerHa.toFixed(2),
              REPORT_DATA.ch10YieldAndDryRecovery.blackKh2Genotype.freshTPerAcre.toFixed(2),
              `${REPORT_DATA.ch10YieldAndDryRecovery.blackKh2Genotype.dryRecoveryPercent.toFixed(2)}%`,
              REPORT_DATA.ch10YieldAndDryRecovery.blackKh2Genotype.calculatedDryTPerAcre.toFixed(2),
              <span className="font-semibold text-[#795A3A]">
                {REPORT_DATA.ch10YieldAndDryRecovery.comparison.blackDryAsPercentOfNormal.toFixed(2)}%
              </span>,
            ],
            [
              <span className="text-[#6F6D64] italic">
                {REPORT_DATA.ch10YieldAndDryRecovery.blackMultilocationMean.label}
              </span>,
              <span className="text-[#6F6D64]">{REPORT_DATA.ch10YieldAndDryRecovery.blackMultilocationMean.freshTPerHa.toFixed(2)}</span>,
              <span className="text-[#6F6D64]">{REPORT_DATA.ch10YieldAndDryRecovery.blackMultilocationMean.freshTPerAcre.toFixed(2)}</span>,
              <span className="text-[#6F6D64]">{REPORT_DATA.ch10YieldAndDryRecovery.blackMultilocationMean.dryRecoveryPercent.toFixed(2)}%</span>,
              <span className="text-[#6F6D64]">{REPORT_DATA.ch10YieldAndDryRecovery.blackMultilocationMean.calculatedDryTPerAcre.toFixed(2)}</span>,
              <span className="text-[#6F6D64]">Audit ref. only</span>,
            ],
          ]}
          footnote="All values retained verbatim from Master Report v6.0 JSON (1 acre = 0.404686 ha). Multilocation trial mean (8.03 t/acre fresh, 1.64 t/acre dry) is kept separate and must NOT be labelled as KH-2 genotype-specific."
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 my-8 border-t border-[#DCD8CD] pt-6">
          {REPORT_DATA.ch10YieldAndDryRecovery.formulas.map((f) => (
            <div key={f.name} className="avoid-break">
              <p className="font-sans text-[12px] font-semibold text-[#173324] mb-1">
                {f.name}
              </p>
              <p className="font-numeric text-[13px] leading-[1.5] text-[#252722] bg-[#F1EDE2]/75 border border-[#DCD8CD] px-3 py-2.5 print-subtle-bg">
                {f.expression}
              </p>
            </div>
          ))}
        </div>

        <EditorialNote tone="caution">
          {REPORT_DATA.ch10YieldAndDryRecovery.warning}
        </EditorialNote>
      </section>

      {/* CHAPTER 11: Market Research */}
      <section id={getMeta(11).id} className="print-chapter-break py-14 sm:py-16 border-b border-[#DCD8CD]">
        <ChapterHeader
          meta={getMeta(11)}
          summary="Normal turmeric trades inside established spice procurement networks, while black turmeric enters specialty botanical channels requiring documented buyer validation prior to commercial planting."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-8">
          <div className="border-t-2 border-[#244332] pt-4">
            <p className="font-numeric text-[11px] text-[#244332] mb-1">Normal turmeric</p>
            <h3 className="font-editorial text-[1.25rem] text-[#173324] mb-3">
              {REPORT_DATA.ch11MarketResearch.normal.marketStatus}
            </h3>
            <HairlineList
              title="Established buyer categories"
              items={REPORT_DATA.ch11MarketResearch.normal.buyerCategories}
              columns={2}
            />
          </div>

          <div className="border-t-2 border-[#795A3A] pt-4">
            <p className="font-numeric text-[11px] text-[#795A3A] mb-1">Black turmeric (KH-2)</p>
            <h3 className="font-editorial text-[1.25rem] text-[#173324] mb-3">
              {REPORT_DATA.ch11MarketResearch.black.marketStatus}
            </h3>
            <HairlineList
              title="Buyer categories to investigate"
              items={REPORT_DATA.ch11MarketResearch.black.buyerCategoriesToInvestigate}
            />
          </div>
        </div>

        <div className="border border-[#DCD8CD] bg-[#F1EDE2]/60 p-6 print-subtle-bg">
          <HairlineList
            title="Eleven-point buyer validation checklist (required before scaling)"
            items={REPORT_DATA.ch11MarketResearch.buyerValidation}
            columns={2}
            ordered
          />
        </div>
      </section>

      {/* CHAPTER 12: Export Market */}
      <section id={getMeta(12).id} className="print-chapter-break py-14 sm:py-16 border-b border-[#DCD8CD]">
        <ChapterHeader
          meta={getMeta(12)}
          summary="Reported FY 2024–25 export volume and value for normal turmeric, translated into blended unit value. Separate verified export trade data for black turmeric is not available in the supplied research."
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 my-8">
          <KeyFigure
            label="FY 2024–25 export quantity"
            value={REPORT_DATA.ch12ExportMarket.normal.reportedFy202425ExportQuantityTonnes.toLocaleString()}
            unit="tonnes"
            detail="Reported normal turmeric trade volume"
          />
          <KeyFigure
            label="FY 2024–25 export value"
            value={`$${REPORT_DATA.ch12ExportMarket.normal.reportedFy202425ExportValueUsdMillion.toFixed(2)}`}
            unit="million USD"
            detail="Reported total export value"
          />
          <KeyFigure
            label="Blended unit value (calculated)"
            value={`$${REPORT_DATA.ch12ExportMarket.normal.calculatedBlendedUnitValueUsdPerKg.toFixed(2)}`}
            unit="/ kg"
            accent="earth"
            detail="341.54M ÷ 176,325t (not farmgate price)"
          />
        </div>

        <EditorialNote label="Interpretation Rule" tone="caution">
          {REPORT_DATA.ch12ExportMarket.normal.interpretation} Separate export trade statistics for <em>Curcuma caesia</em> / Jor Lab KH-2 are <strong>not available in supplied research</strong>.
        </EditorialNote>

        <HairlineList
          title="Export compliance & documentation requirements to verify"
          items={REPORT_DATA.ch12ExportMarket.exportRequirementsToCheck}
          columns={2}
          ordered
        />
      </section>

      {/* CHAPTER 13: Value Addition */}
      <section id={getMeta(13).id} className="print-chapter-break py-14 sm:py-16 border-b border-[#DCD8CD]">
        <ChapterHeader
          meta={getMeta(13)}
          summary="Sequential processing chains comparing conventional spice derivatives against authenticated specialty botanical pathways."
        />

        {/* Visual Product Chain Flow Diagrams */}
        <div className="space-y-8 my-8">
          <div className="avoid-break">
            <p className="font-numeric text-[11px] tracking-wider text-[#244332] mb-3">
              Normal turmeric (Curcuma longa) — 11-stage processing chain
            </p>
            <div className="flex flex-wrap gap-2">
              {REPORT_DATA.ch13ValueAddition.normalProductChain.map((step, i) => (
                <div
                  key={step}
                  className="border border-[#DCD8CD] bg-[#F8F7F1] px-3 py-2 text-[13.5px] text-[#252722]"
                >
                  <span className="font-numeric text-[10.5px] text-[#244332] mr-1.5">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  {step}
                </div>
              ))}
            </div>
          </div>

          <div className="avoid-break">
            <p className="font-numeric text-[11px] tracking-wider text-[#795A3A] mb-3">
              Black turmeric (Curcuma caesia Roxb.) — 7-stage specialty botanical chain
            </p>
            <div className="flex flex-wrap gap-2">
              {REPORT_DATA.ch13ValueAddition.blackProductChain.map((step, i) => (
                <div
                  key={step}
                  className="border border-[#C9B9A6] bg-[#F1EDE2]/70 px-3 py-2 text-[13.5px] text-[#252722] print-subtle-bg"
                >
                  <span className="font-numeric text-[10.5px] text-[#795A3A] mr-1.5">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  {step}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mt-6">
          <div className="lg:col-span-7">
            <HairlineList
              title="Black turmeric quality & analytical requirements"
              items={REPORT_DATA.ch13ValueAddition.blackQualityRequirements}
              columns={2}
            />
          </div>
          <div className="lg:col-span-5">
            <EditorialNote label="Essential Oil Yield Caution" tone="caution">
              {REPORT_DATA.ch13ValueAddition.warning}
            </EditorialNote>
          </div>
        </div>
      </section>

      {/* CHAPTER 14: Processing Factory Feasibility */}
      <section id={getMeta(14).id} className="print-chapter-break py-14 sm:py-16 border-b border-[#DCD8CD]">
        <ChapterHeader
          meta={getMeta(14)}
          summary="Theoretical processing-unit parameters illustrating annual raw-material capacity before committing to machinery procurement, building permissions, or working capital."
        />

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 my-6">
          <KeyFigure
            label="Fresh input / day"
            value={String(REPORT_DATA.ch14ProcessingFactory.proposedTheoreticalCapacity.freshInputKgPerDay)}
            unit="kg"
            detail="Proposed theoretical rate"
          />
          <KeyFigure
            label="Operating days / month"
            value={String(REPORT_DATA.ch14ProcessingFactory.proposedTheoreticalCapacity.operatingDaysPerMonth)}
            unit="days"
            detail="Planning assumption"
          />
          <KeyFigure
            label="Operating months / year"
            value={String(REPORT_DATA.ch14ProcessingFactory.proposedTheoreticalCapacity.operatingMonthsPerYear)}
            unit="months"
            detail="Continuous basis"
          />
          <KeyFigure
            label="Annual fresh capacity"
            value={REPORT_DATA.ch14ProcessingFactory.proposedTheoreticalCapacity.theoreticalAnnualFreshInputKg.toLocaleString()}
            unit="kg"
            accent="earth"
            detail="100 × 25 × 12"
          />
        </div>

        <ProcessingCapacityChart />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-6">
          <HairlineList
            title="Candidate product outputs"
            items={REPORT_DATA.ch14ProcessingFactory.productOptions}
          />
          <HairlineList
            title="Factory feasibility requirements"
            items={REPORT_DATA.ch14ProcessingFactory.factoryFeasibilityRequirements}
          />
          <HairlineList
            title="Machinery to evaluate (no price quoted)"
            items={REPORT_DATA.ch14ProcessingFactory.machineryToEvaluate}
          />
        </div>

        <EditorialNote>
          Machinery pricing, installation cost, power tariffs, and civil works quotations are <strong>pending verification</strong>. Commercial calculation pending verified cost and selling-price data.
        </EditorialNote>
      </section>

      <PartDivider
        partLabel={REPORT_PARTS[3]}
        description="Profitability accounting identities, marketing channel spreads, sensitivity frameworks, and the priority Chapter 18 comparative synthesis of normal vs. black turmeric."
      />

      {/* CHAPTER 15: Financial Analysis */}
      <section id={getMeta(15).id} className="print-chapter-break py-14 sm:py-16 border-b border-[#DCD8CD]">
        <ChapterHeader
          meta={getMeta(15)}
          summary="Includes official Kerala DES 2023–24 conventional soil survey cost benchmarks (published 25 February 2026) alongside standard accounting formulas. Complete soilless budgets remain unpopulated until verified Kerala quotes are recorded."
        />

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 my-8 pb-8 border-b border-[#DCD8CD]">
          <KeyFigure
            label="All-Kerala Cost A"
            value={`₹${REPORT_DATA.ch15FinancialAnalysis.keralaDesCostReference.allKeralaAverage.costA.toLocaleString('en-IN')}`}
            unit="/ acre"
            detail="DES 2023–24 soil survey"
          />
          <KeyFigure
            label="All-Kerala Cost B"
            value={`₹${REPORT_DATA.ch15FinancialAnalysis.keralaDesCostReference.allKeralaAverage.costB.toLocaleString('en-IN')}`}
            unit="/ acre"
            detail="DES 2023–24 soil survey"
          />
          <KeyFigure
            label="All-Kerala Cost C"
            value={`₹${REPORT_DATA.ch15FinancialAnalysis.keralaDesCostReference.allKeralaAverage.costC.toLocaleString('en-IN')}`}
            unit="/ acre"
            accent="earth"
            detail="DES 2023–24 soil survey"
          />
          <KeyFigure
            label="Kannur Cost A"
            value={`₹${REPORT_DATA.ch15FinancialAnalysis.keralaDesCostReference.kannur.costA.toLocaleString('en-IN')}`}
            unit="/ acre"
            accent="forest"
            detail="District benchmark"
          />
        </div>

        <EditorialNote label="Kerala DES Survey Scope Warning" tone="caution">
          {REPORT_DATA.ch15FinancialAnalysis.keralaDesCostReference.warning} Source: {REPORT_DATA.ch15FinancialAnalysis.keralaDesCostReference.source} (published {REPORT_DATA.ch15FinancialAnalysis.keralaDesCostReference.publishedDate}).
        </EditorialNote>

        <ResearchTable
          caption="Table 15.1 — Core profitability & return formulas (INR / acre basis)"
          headers={[
            { label: 'Financial metric' },
            { label: 'Standard formula' },
          ]}
          rows={REPORT_DATA.ch15FinancialAnalysis.formulas.map((f) => [
            <span className="font-medium text-[#173324]">{f.metric}</span>,
            <span className="font-numeric text-[13px]">{f.formula}</span>,
          ])}
          footnote="Status: Commercial profitability and ROI calculations pending verified quotes, realized selling prices, and complete soilless capital budgets."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 mt-8">
          <div className="lg:col-span-7">
            <h3 className="text-[13px] font-sans font-semibold tracking-wide text-[#173324] mb-3">
              Required comparison cost &amp; return lines (27 items)
            </h3>
            <p className="text-[14.5px] leading-[1.75] text-[#3E4039]">
              {REPORT_DATA.ch15FinancialAnalysis.comparisonBasis.join(' · ')}.
            </p>
          </div>
          <div className="lg:col-span-5">
            <EditorialNote label="Profitability Integrity Rules" tone="caution">
              <ul className="space-y-1.5 text-[13.5px]">
                {REPORT_DATA.ch15FinancialAnalysis.integrityChecklist.map((rule, i) => (
                  <li key={i}>— {rule}</li>
                ))}
              </ul>
            </EditorialNote>
          </div>
        </div>
      </section>

      {/* CHAPTER 16: Marketing Margin and Price Analysis */}
      <section id={getMeta(16).id} className="print-chapter-break py-14 sm:py-16 border-b border-[#DCD8CD]">
        <ChapterHeader
          meta={getMeta(16)}
          summary="Methodology for separating gross marketing margin, net marketing margin, markup percentage, and consumer price spread across identical product grades."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-8">
            <ResearchTable
              caption="Table 16.1 — Marketing margin & spread formulas"
              headers={[
                { label: 'Measure' },
                { label: 'Formula' },
              ]}
              rows={REPORT_DATA.ch16MarketingMargin.formulas.map((f) => [
                <span className="font-medium text-[#173324]">{f.metric}</span>,
                <span className="font-numeric text-[13px]">{f.formula}</span>,
              ])}
            />
          </div>

          <div className="lg:col-span-4 space-y-6">
            <HairlineList
              title="Market channels"
              items={REPORT_DATA.ch16MarketingMargin.marketingChannels}
              ordered
            />
            <div className="border-t border-[#DCD8CD] pt-4">
              <h3 className="text-[13px] font-sans font-semibold text-[#173324] mb-2">
                Price-change tracking formula
              </h3>
              <p className="font-numeric text-[13px] bg-[#F1EDE2]/75 border border-[#DCD8CD] px-3 py-2 mb-3 print-subtle-bg">
                {REPORT_DATA.ch16MarketingMargin.priceChangeAnalysis.formula}
              </p>
              <p className="text-[13px] text-[#5B5B53] mb-2">
                <strong>Frequency:</strong>{' '}
                {REPORT_DATA.ch16MarketingMargin.priceChangeAnalysis.comparisonFrequency.join(' · ')}
              </p>
              <p className="text-[13px] text-[#5B5B53] mb-2">
                <strong>Price categories:</strong>{' '}
                {REPORT_DATA.ch16MarketingMargin.priceChangeAnalysis.priceCategories.join(' · ')}
              </p>
              <p className="text-[13px] italic text-[#795A3A]">
                {REPORT_DATA.ch16MarketingMargin.priceChangeAnalysis.dataRequirement}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CHAPTER 17: Profitability and Sensitivity */}
      <section id={getMeta(17).id} className="print-chapter-break py-14 sm:py-16 border-b border-[#DCD8CD]">
        <ChapterHeader
          meta={getMeta(17)}
          summary="Structured sensitivity bands and comparative evaluation dimensions prepared for population once actual trial costs, yields, and written quotations are available."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-8">
          <div>
            <ResearchTable
              caption="Table 17.1 — Selling price sensitivity matrix (pending inputs)"
              headers={[
                { label: 'Scenario shift' },
                { label: 'Status' },
              ]}
              rows={REPORT_DATA.ch17ProfitabilitySensitivity.sellingPriceSensitivityPercent.map((pct) => [
                <span className="font-numeric font-medium">
                  {pct > 0 ? `+${pct}%` : `${pct}%`} {pct === 0 ? '(base case)' : ''}
                </span>,
                <span className="text-[13.5px] text-[#77766E]">
                  Pending verified base yield, cost &amp; realized price
                </span>,
              ])}
              footnote={REPORT_DATA.ch17ProfitabilitySensitivity.sellingPriceNote}
            />
          </div>

          <div>
            <ResearchTable
              caption="Table 17.2 — Production cost sensitivity matrix (pending inputs)"
              headers={[
                { label: 'Cost shift' },
                { label: 'Status' },
              ]}
              rows={REPORT_DATA.ch17ProfitabilitySensitivity.productionCostSensitivityPercent.map((pct) => [
                <span className="font-numeric font-medium">
                  {pct > 0 ? `+${pct}%` : `${pct}%`} {pct === 0 ? '(base case)' : ''}
                </span>,
                <span className="text-[13.5px] text-[#77766E]">
                  Pending verified category cost breakdown
                </span>,
              ])}
              footnote={`Cost categories tracked: ${REPORT_DATA.ch17ProfitabilitySensitivity.costCategories.join(', ')}.`}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-6 border-t border-[#DCD8CD]">
          <HairlineList
            title="Soil vs. grow-bag evaluation"
            items={REPORT_DATA.ch17ProfitabilitySensitivity.soilVsGrowBagParameters}
          />
          <HairlineList
            title="Processing profitability metrics"
            items={REPORT_DATA.ch17ProfitabilitySensitivity.processingParameters.slice(0, 8)}
          />
          <HairlineList
            title="Scale profitability (1, 2, 10 acres)"
            items={REPORT_DATA.ch17ProfitabilitySensitivity.scaleParameters}
          />
        </div>
      </section>

      {/* ===================================================================== */}
      {/* PRIORITY CHAPTER 18 — COMPLETE NORMAL VS BLACK TURMERIC COMPARISON    */}
      {/* ===================================================================== */}
      <section
        id={getMeta(18).id}
        className="print-major-break py-16 sm:py-22 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10 bg-[#F1EDE2]/75 border-t-2 border-b-2 border-[#173324] print-surface"
      >
        <div className="mx-auto max-w-[1280px]">
          <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 font-numeric text-[11px] tracking-widest text-[#795A3A]">
            <span>PRIORITY CHAPTER · 18</span>
            <span aria-hidden="true">·</span>
            <span>COMPARISON BASIS: 1 ACRE · KERALA · RESEARCH BENCHMARKS</span>
            <span aria-hidden="true">·</span>
            <span>COMMERCIAL VALIDATION PENDING</span>
          </div>

          <div className="border-b border-[#173324]/30 pb-5 mb-10">
            <h2 className="font-editorial text-[2rem] sm:text-[2.6rem] lg:text-[3rem] leading-[1.14] text-[#173324] text-balance">
              Complete Normal vs. Black Turmeric Comparison
            </h2>
            <p className="mt-4 text-[17px] leading-[1.65] text-[#32342E] reading-measure">
              Comparing established <strong>{ch18.comparisonBasis.normalVariety}</strong> (<em>Curcuma longa</em>) against the <strong>corrected v6.0 genotype-specific</strong> benchmark for <strong>{ch18.comparisonBasis.blackVariety}</strong> (<em>Curcuma caesia Roxb.</em>) on a standardised 1-acre basis — keeping unverified soilless scenarios strictly separate.
            </p>
          </div>

          <ResearchTable
            caption="Table 18.1 — Primary 1-acre corrected soil research benchmark comparison (Version 6.0)"
            headers={[
              { label: 'Parameter' },
              { label: 'Normal (Prathibha)', align: 'right' },
              { label: 'Black KH-2 (genotype)', align: 'right' },
              { label: 'Ratio / Gap', align: 'right' },
            ]}
            rows={[
              [
                <span className="font-semibold text-[#173324]">Fresh yield (t/acre)</span>,
                ch18.freshYield.normalTPerAcre.toFixed(2),
                ch18.freshYield.blackTPerAcre.toFixed(2),
                <span className="text-[#795A3A]">67.05% of normal (−5.22 t)</span>,
              ],
              [
                <span className="font-semibold text-[#173324]">Dry recovery (%)</span>,
                `${ch18.dryRecovery.normalPercent.toFixed(2)}%`,
                `${ch18.dryRecovery.blackPercent.toFixed(2)}%`,
                <span className="text-[#244332]">+7.42 pp advantage</span>,
              ],
              [
                <span className="font-semibold text-[#173324]">Calculated dry output (t/acre)</span>,
                ch18.dryOutput.normalTPerAcre.toFixed(2),
                ch18.dryOutput.blackTPerAcre.toFixed(2),
                <span className="text-[#244332]">93.87% of normal (−0.18 t)</span>,
              ],
            ]}
            footnote="Corrected v6.0 soil research benchmarks (1 acre = 0.404686 ha). Multilocation trial mean (8.03 t/acre fresh, 1.64 t/acre dry) is excluded from this genotype row to prevent mislabelling."
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 my-10">
            <KeyFigure
              label="KH-2 fresh yield vs. normal"
              value={`${ch18.freshYield.blackAsPercentOfNormal.toFixed(2)}%`}
              accent="earth"
              detail="10.61 t/acre vs 15.83 t/acre (soil benchmark)."
            />
            <KeyFigure
              label="KH-2 dry recovery advantage"
              value={`+${ch18.dryRecovery.differencePercentagePoints.toFixed(2)} pp`}
              accent="forest"
              detail="25.92% vs 18.50% (+40.11% relative recovery advantage)."
            />
            <KeyFigure
              label="KH-2 dry output vs. normal"
              value={`${ch18.dryOutput.blackAsPercentOfNormal.toFixed(2)}%`}
              accent="forest"
              detail="2.75 t/acre vs 2.93 t/acre — nearly at dry-volume parity."
            />
          </div>

          <div className="border-t border-b border-[#DCD8CD] py-6 my-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6">
              <p className="font-numeric text-[11px] tracking-wider text-[#244332] mb-2">
                Analytical Takeaway · Version 6.0 Revision Impact
              </p>
              <h3 className="font-editorial text-[1.45rem] leading-[1.3] text-[#173324] mb-3">
                Why the KH-2 genotype correction narrows the price gap from 1.785× to 1.065×
              </h3>
              <p className="text-[15.5px] leading-[1.68] text-[#32342E]">
                Version 5.1 erroneously compared normal turmeric against the multilocation trial mean (1.64 t/acre dry). Using the true <strong>Jor Lab KH-2 genotype-specific</strong> output (<strong>2.75 t/acre</strong> dry from 10.61 t/acre × 25.92%), dry output sits within 6.13% of normal turmeric (<strong>2.93 t/acre</strong>). However, cost differences, authentication, buyer specs, and saleable grade still determine real profit.
              </p>
            </div>
            <div className="lg:col-span-6 border border-[#244332]/25 bg-[#F8F7F1] p-6 print-surface">
              <p className="font-numeric text-[11px] tracking-wider text-[#244332] mb-2">
                Corrected Break-Even Dry Price Relationship
              </p>
              <p className="font-numeric text-[1.15rem] sm:text-[1.3rem] font-medium text-[#173324] leading-[1.4]">
                {ch18.breakEvenFormula}
              </p>
              <p className="mt-2 font-numeric text-[13px] text-[#795A3A]">
                ≡ Normal realized dry price × 1.065 (+6.55% higher realized price per dry kg)
              </p>
              <p className="mt-4 pt-3 border-t border-[#DCD8CD] text-[13.5px] leading-[1.55] text-[#5B5B53]">
                {ch18.breakEvenInterpretation}
              </p>
            </div>
          </div>

          <ResearchTable
            caption="Table 18.1b — Soilless yield scenarios (UNVERIFIED HYPOTHETICAL CLAIMS — NOT FORECASTS)"
            headers={[
              { label: 'Scenario tier' },
              { label: 'Normal (C. longa)', align: 'right' },
              { label: 'Black KH-2 (proportional*)', align: 'right' },
              { label: 'Evidence classification' },
            ]}
            rows={[
              [
                'Reference claim — fresh (t/acre)',
                `${ch18.soillessYieldScenarios.normalReferenceClaimTPerAcre} t/acre`,
                `${ch18.soillessYieldScenarios.blackIllustrativeFreshTPerAcre} t/acre`,
                <span className="text-[#9E4B45] font-medium">Unverified hypothetical</span>,
              ],
              [
                'Implied dry output (at 18.5% / 25.92%)',
                `${ch18.soillessYieldScenarios.normalReferenceDryTPerAcre} t/acre`,
                `${ch18.soillessYieldScenarios.blackIllustrativeDryTPerAcre} t/acre`,
                <span className="text-[#795A3A]">Calculated on claim</span>,
              ],
              [
                'High-yield claim range — fresh (t/acre)',
                `${ch18.soillessYieldScenarios.highYieldClaimRangeNormalTPerAcre[0]}–${ch18.soillessYieldScenarios.highYieldClaimRangeNormalTPerAcre[1]} t/acre`,
                `${ch18.soillessYieldScenarios.highYieldClaimRangeBlackProportionalTPerAcre[0]}–${ch18.soillessYieldScenarios.highYieldClaimRangeBlackProportionalTPerAcre[1]} t/acre`,
                <span className="text-[#9E4B45] font-medium">Unverified hypothetical</span>,
              ],
            ]}
            footnote={`*Black proportional formula: ${ch18.soillessYieldScenarios.blackIllustrativeFormula}. ${ch18.soillessYieldScenarios.warning}`}
          />

          <FreshYieldChart />
          <DryRecoveryChart />
          <DryOutputChart />
          <BreakEvenParityChart />
          <SoilVsSoillessEvidenceChart />

          {/* Comprehensive Matrix Across All Chapter 18 Dimensions */}
          <ResearchTable
            caption="Table 18.2 — Full commercial, agronomic & market comparison"
            headers={[
              { label: 'Dimension' },
              { label: 'Normal turmeric (C. longa)' },
              { label: 'Black turmeric KH-2 (C. caesia)' },
            ]}
            rows={[
              [
                'Botanical identity',
                <em>{ch18.botanical.normal}</em>,
                <em>{ch18.botanical.black}</em>,
              ],
              [
                'Crop duration (benchmark)',
                `${ch18.duration.normalDays} days (IISR Prathibha)`,
                ch18.duration.blackSpeciesMonths,
              ],
              [
                'Planting material availability',
                ch18.plantingMaterial.normal,
                ch18.plantingMaterial.black,
              ],
              [
                'Market product forms',
                ch18.marketProducts.normal.join(', '),
                ch18.marketProducts.black.join(', '),
              ],
              [
                'Value-addition processing ecosystem',
                ch18.valueAddition.normalProcessingMarket,
                ch18.valueAddition.blackProcessingMarket,
              ],
              ...ch18.marketing.map((m) => [m.parameter, m.normal, m.black]),
              [
                'Cultivation cost & pricing data',
                'Commercial calculation pending verified cost and selling-price data',
                'Pending verified cost, authentication testing, and written buyer offers',
              ],
            ]}
            footnote={`Evidence required for price comparison: ${ch18.marketProducts.evidenceRequired}`}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8">
            <div className="lg:col-span-7">
              <ResearchTable
                caption="Table 18.3 — Comparative assessment summary"
                headers={[
                  { label: 'Evaluation criterion' },
                  { label: 'Observed benchmark leader / status' },
                ]}
                rows={ch18.finalSummary.map((row) => [
                  row.criterion,
                  <span
                    className={
                      row.assessment.includes('Black')
                        ? 'font-medium text-[#795A3A]'
                        : 'font-medium text-[#244332]'
                    }
                  >
                    {row.assessment}
                  </span>,
                ])}
              />
            </div>

            <div className="lg:col-span-5">
              <HairlineList
                title="Cost categories requiring side-by-side records"
                items={ch18.cultivationCostCategories}
              />
              <EditorialNote label="Chapter 18 Conclusion" tone="caution">
                {ch18.conclusion}
              </EditorialNote>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
