import React from 'react';
import { ExternalLink, Phone, Mail, MapPin } from 'lucide-react';
import { CHAPTER_INDEX, REPORT_DATA, REPORT_PARTS } from '../../data/reportData';
import {
  ChapterHeader,
  EditorialNote,
  ResearchTable,
  HairlineList,
  KeyFigure,
  PartDivider,
} from '../EditorialPrimitives';
import { ScaleComparisonChart, SpacingGridDiagram } from '../ScientificCharts';

const getMeta = (num: number) => CHAPTER_INDEX[num - 1];

export const ChaptersPartFive: React.FC = () => {
  return (
    <>
      <PartDivider
        partLabel={REPORT_PARTS[4]}
        description="Planting-material authentication, institutional verification directory, geometric 1-acre spacing, scale economics, quality control, regulatory compliance, risk register, trial roadmap, direction, provisional conclusion, and primary source register."
      />

      {/* CHAPTER 19: Planting Material Authentication */}
      <section id={getMeta(19).id} className="print-chapter-break py-14 sm:py-16 border-b border-[#DCD8CD]">
        <ChapterHeader
          meta={getMeta(19)}
          summary="Because species-level appearance cannot prove Jor Lab KH-2 (INGR 21159) accession identity, commercial procurement requires documented provenance paired with appropriate laboratory verification."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7">
            <HairlineList
              title="Mandatory supplier & provenance documents (9 items)"
              items={REPORT_DATA.ch19Authentication.requiredDocuments}
              columns={2}
              ordered
            />
          </div>
          <div className="lg:col-span-5">
            <ResearchTable
              caption="Table 19.1 — Laboratory verification tiers"
              headers={[
                { label: 'Verification tier' },
                { label: 'Scope & limitation' },
              ]}
              rows={REPORT_DATA.ch19Authentication.laboratoryVerification.map((lab) => [
                <span className="font-semibold text-[#173324] whitespace-nowrap">
                  {lab.method}
                </span>,
                lab.detail,
              ])}
              footnote="Species identification is not proof of KH-2 genotype, and registration reference INGR 21159 is not automatic proof that a seller is an authorised multiplier."
            />
          </div>
        </div>
      </section>

      {/* CHAPTER 20: Institutional Contacts */}
      <section id={getMeta(20).id} className="print-chapter-break py-14 sm:py-16 border-b border-[#DCD8CD]">
        <ChapterHeader
          meta={getMeta(20)}
          summary="Public research institutes and statutory offices referenced for germplasm authentication, technical enquiries, and nursery verification. Contact details must be re-verified directly prior to correspondence."
        />

        <div className="divide-y divide-[#DCD8CD] border-t border-b border-[#DCD8CD]">
          {REPORT_DATA.ch20Contacts.map((contact) => (
            <article
              key={contact.shortCode}
              className="avoid-break py-6 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start"
            >
              <div className="lg:col-span-4">
                <p className="font-numeric text-[11px] tracking-wider text-[#795A3A] mb-1">
                  {contact.shortCode} · Verification: {contact.verification}
                </p>
                <h3 className="font-editorial text-[1.18rem] leading-[1.3] text-[#173324]">
                  {contact.institution}
                </h3>
                <p className="mt-1 inline-flex items-center gap-1.5 text-[13.5px] text-[#5B5B53]">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[#77766E]" aria-hidden="true" />
                  <span>{contact.location}</span>
                </p>
              </div>

              <div className="lg:col-span-4 text-[14px] text-[#32342E]">
                <p className="font-sans font-semibold text-[12px] text-[#77766E] mb-1">
                  Enquiry purpose
                </p>
                <p className="leading-[1.55]">{contact.purpose}</p>
              </div>

              <div className="lg:col-span-4 space-y-1.5 text-[13.5px] font-numeric">
                {contact.phone && (
                  <p className="flex items-center gap-2 text-[#252722]">
                    <Phone className="h-3.5 w-3.5 text-[#77766E] shrink-0" aria-hidden="true" />
                    <a href={`tel:${contact.phone.replace(/\s+/g, '')}`} className="hover:underline">
                      {contact.phone}
                    </a>
                  </p>
                )}
                {contact.emails.map((email) => (
                  <p key={email} className="flex items-center gap-2 text-[#252722] break-all">
                    <Mail className="h-3.5 w-3.5 text-[#77766E] shrink-0" aria-hidden="true" />
                    <a href={`mailto:${email}`} className="hover:underline">
                      {email}
                    </a>
                  </p>
                ))}
                {contact.website && (
                  <p className="pt-0.5">
                    <a
                      href={contact.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[#173324] underline underline-offset-4 hover:text-[#795A3A]"
                    >
                      <span>{contact.website}</span>
                      <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                    </a>
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* CHAPTER 21: One-Acre Planting Calculations */}
      <section id={getMeta(21).id} className="print-chapter-break py-14 sm:py-16 border-b border-[#DCD8CD]">
        <ChapterHeader
          meta={getMeta(21)}
          summary="Theoretical geometric upper bounds per acre (4,046.86 m²) across three reference layouts prior to deducting pathways, borders, bunds, and drainage channels."
        />

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 my-6">
          <KeyFigure
            label="60 cm × 60 cm (KH-2)"
            value={REPORT_DATA.ch21OneAcreCalculations.kh2ResearchSpacing.theoreticalPositions.toLocaleString()}
            unit="positions"
            accent="earth"
            detail="0.36 m² per position"
          />
          <KeyFigure
            label="Kerala raised bed 30×15"
            value={REPORT_DATA.ch21OneAcreCalculations.keralaRaisedBedSpacing.theoreticalPositions.toLocaleString()}
            unit="positions"
            accent="forest"
            detail="0.045 m² theoretical"
          />
          <KeyFigure
            label="Soilless ref. (5/m²)"
            value={REPORT_DATA.ch21OneAcreCalculations.soillessReferenceDensity.theoreticalPlantsPerAcre.toLocaleString()}
            unit="plants"
            accent="ink"
            detail="Antalya ref. density"
          />
          <KeyFigure
            label="Grow bags / acre"
            value="NULL"
            accent="earth"
            detail="Measure actual layout"
          />
        </div>

        <SpacingGridDiagram />

        <EditorialNote label="Layout Deduction Rule">
          {REPORT_DATA.ch21OneAcreCalculations.growBagsNote}
        </EditorialNote>
      </section>

      {/* CHAPTER 22: Commercial Scale Comparison */}
      <section id={getMeta(22).id} className="print-chapter-break py-14 sm:py-16 border-b border-[#DCD8CD]">
        <ChapterHeader
          meta={getMeta(22)}
          summary="Volume arithmetic and operational bottlenecks to assess when scaling cultivation from 1 acre to 2 or 10 acres."
        />

        <ScaleComparisonChart />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mt-6">
          <div className="lg:col-span-8">
            <HairlineList
              title="Twelve operational scale factors"
              items={REPORT_DATA.ch22ScaleComparison.scaleFactors}
              columns={2}
              ordered
            />
          </div>
          <div className="lg:col-span-4">
            <EditorialNote label="Non-Linear Scaling Warning" tone="caution">
              {REPORT_DATA.ch22ScaleComparison.warning}
            </EditorialNote>
          </div>
        </div>
      </section>

      {/* CHAPTER 23: Quality Control */}
      <section id={getMeta(23).id} className="print-chapter-break py-14 sm:py-16 border-b border-[#DCD8CD]">
        <ChapterHeader
          meta={getMeta(23)}
          summary="Stage-by-stage quality inspection parameters across fresh rhizome, dried rhizome, milled powder, and specialized authentication testing for black turmeric."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="border-t-2 border-[#244332] pt-3">
            <HairlineList
              title="Fresh rhizome"
              items={REPORT_DATA.ch23QualityControl.freshRhizome}
            />
          </div>
          <div className="border-t-2 border-[#244332] pt-3">
            <HairlineList
              title="Dried rhizome"
              items={REPORT_DATA.ch23QualityControl.driedRhizome}
            />
          </div>
          <div className="border-t-2 border-[#244332] pt-3">
            <HairlineList
              title="Turmeric powder"
              items={REPORT_DATA.ch23QualityControl.powder}
            />
          </div>
          <div className="border-t-2 border-[#795A3A] pt-3">
            <HairlineList
              title="Black turmeric additions"
              items={REPORT_DATA.ch23QualityControl.blackAdditionalTests}
            />
          </div>
        </div>
      </section>

      {/* CHAPTER 24: Regulatory Requirements */}
      <section id={getMeta(24).id} className="print-chapter-break py-14 sm:py-16 border-b border-[#DCD8CD]">
        <ChapterHeader
          meta={getMeta(24)}
          summary="Indicative statutory compliance categories applicable to food processing, factory operations, export trade, and medicinal-product classifications in India."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {REPORT_DATA.ch24Regulatory.categories.map((cat) => (
            <div key={cat.title} className="border-t border-[#DCD8CD] pt-4">
              <h3 className="font-editorial text-[1.25rem] text-[#173324] mb-2">
                {cat.title}
              </h3>
              <HairlineList items={cat.items} />
            </div>
          ))}
        </div>

        <EditorialNote>
          {REPORT_DATA.ch24Regulatory.note}
        </EditorialNote>
      </section>

      {/* CHAPTER 25: Risk Analysis */}
      <section id={getMeta(25).id} className="print-chapter-break py-14 sm:py-16 border-b border-[#DCD8CD]">
        <ChapterHeader
          meta={getMeta(25)}
          summary="Qualitative risk register separating established cultivation risks in normal turmeric from authentication and market-access risks dominating black turmeric."
        />

        <div className="space-y-8">
          <ResearchTable
            caption="Table 25.1 — Normal turmeric (Curcuma longa) risk register"
            headers={[
              { label: 'Identified risk' },
              { label: 'Impact rating' },
              { label: 'Recommended mitigation' },
            ]}
            rows={REPORT_DATA.ch25RiskAnalysis.normal.map((r) => [
              <span className="font-semibold text-[#173324]">{r.risk}</span>,
              <span className="font-numeric text-[12.5px] font-medium text-[#244332]">
                {r.impact}
              </span>,
              r.mitigation,
            ])}
          />

          <ResearchTable
            caption="Table 25.2 — Black turmeric (Jor Lab KH-2) risk register"
            headers={[
              { label: 'Identified risk' },
              { label: 'Impact rating' },
              { label: 'Recommended mitigation' },
            ]}
            rows={REPORT_DATA.ch25RiskAnalysis.black.map((r) => [
              <span className="font-semibold text-[#173324]">{r.risk}</span>,
              <span
                className={`font-numeric text-[12.5px] font-medium ${
                  r.impact === 'Very high' ? 'text-[#795A3A]' : 'text-[#252722]'
                }`}
              >
                {r.impact}
              </span>,
              r.mitigation,
            ])}
          />
        </div>
      </section>

      {/* CHAPTER 26: Research and Trial Plan */}
      <section id={getMeta(26).id} className="print-chapter-break py-14 sm:py-16 border-b border-[#DCD8CD]">
        <ChapterHeader
          meta={getMeta(26)}
          summary="Five sequential evidence gates centered on the 80-plant Kerala comparative trial (T1–T4, 20 plants each) with 16 mandatory measurements before commercial scaling."
        />

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 my-6">
          {REPORT_DATA.ch26ComparativeTrialSpec.treatments.map((t) => (
            <div key={t.code} className="border border-[#DCD8CD] bg-[#F8F7F1] p-4">
              <p className="font-numeric text-[11px] text-[#795A3A]">{t.code} · {t.plants} plants</p>
              <p className="mt-1 font-semibold text-[14.5px] text-[#173324]">{t.label}</p>
            </div>
          ))}
        </div>

        <div className="my-6 border border-[#DCD8CD] bg-[#F1EDE2]/55 p-6 print-subtle-bg">
          <HairlineList
            title="16 mandatory measurements recorded across T1–T4"
            items={REPORT_DATA.ch26ComparativeTrialSpec.requiredMeasurements}
            columns={2}
            ordered
          />
        </div>

        <EditorialNote label="Commercial Scaling Rule" tone="caution">
          {REPORT_DATA.ch26ComparativeTrialSpec.scalingRule}
        </EditorialNote>

        <div className="divide-y divide-[#DCD8CD] border-t border-b border-[#DCD8CD] mt-8">
          {REPORT_DATA.ch26TrialPlan.map((stage) => (
            <div
              key={stage.phase}
              className="avoid-break py-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-start"
            >
              <div className="md:col-span-4">
                <p className="font-numeric text-[11px] tracking-widest text-[#795A3A] mb-1">
                  {stage.phase}
                </p>
                <h3 className="font-editorial text-[1.25rem] text-[#173324]">
                  {stage.name}
                </h3>
              </div>
              <div className="md:col-span-8">
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-[15px] text-[#252722]">
                  {stage.activities.map((act, i) => (
                    <li key={i} className="flex items-baseline gap-2.5 leading-[1.5]">
                      <span className="font-numeric text-[11px] text-[#77766E] shrink-0">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span>{act}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CHAPTER 27: Final Project Direction */}
      <section id={getMeta(27).id} className="print-chapter-break py-14 sm:py-16 border-b border-[#DCD8CD]">
        <ChapterHeader
          meta={getMeta(27)}
          summary="Disciplined next-step sequencing separating established crop validation from specialty crop trials and sample-scale processing."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="border-t-2 border-[#244332] pt-4">
            <p className="font-numeric text-[11px] text-[#244332] mb-1">01 · Normal turmeric</p>
            <h3 className="font-editorial text-[1.25rem] text-[#173324] mb-2">
              {REPORT_DATA.ch27FinalDirection.normalTurmeric.role}
            </h3>
            <p className="text-[15.5px] leading-[1.65] text-[#32342E]">
              {REPORT_DATA.ch27FinalDirection.normalTurmeric.recommendedNextStep}
            </p>
          </div>

          <div className="border-t-2 border-[#795A3A] pt-4">
            <p className="font-numeric text-[11px] text-[#795A3A] mb-1">02 · Black turmeric (KH-2)</p>
            <h3 className="font-editorial text-[1.25rem] text-[#173324] mb-2">
              {REPORT_DATA.ch27FinalDirection.blackTurmeric.role}
            </h3>
            <p className="text-[15.5px] leading-[1.65] text-[#32342E]">
              {REPORT_DATA.ch27FinalDirection.blackTurmeric.recommendedNextStep}
            </p>
          </div>

          <div className="border-t border-[#DCD8CD] pt-4">
            <p className="font-numeric text-[11px] text-[#77766E] mb-1">03 · Processing unit</p>
            <p className="text-[15.5px] leading-[1.65] text-[#32342E]">
              {REPORT_DATA.ch27FinalDirection.processing.recommendedNextStep}
            </p>
          </div>

          <div className="border-t border-[#DCD8CD] pt-4">
            <p className="font-numeric text-[11px] text-[#77766E] mb-1">04 · Commercial expansion &amp; DPR</p>
            <p className="text-[15.5px] leading-[1.65] text-[#32342E]">
              {REPORT_DATA.ch27FinalDirection.commercialExpansion.recommendedNextStep}
            </p>
          </div>
        </div>
      </section>

      {/* CHAPTER 28: Preliminary Conclusion */}
      <section
        id={getMeta(28).id}
        className="print-chapter-break py-16 sm:py-20 border-b border-[#DCD8CD] bg-[#F1EDE2]/55 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10 print-surface"
      >
        <div className="mx-auto max-w-[1280px]">
          <ChapterHeader meta={getMeta(28)} />

          <div className="max-w-3xl">
            <p className="font-editorial text-[1.35rem] sm:text-[1.6rem] leading-[1.55] text-[#173324] mb-6">
              Normal turmeric {REPORT_DATA.ch28PreliminaryConclusion.normalTurmeric.toLowerCase()} Black turmeric {REPORT_DATA.ch28PreliminaryConclusion.blackTurmeric.toLowerCase()}
            </p>
            <p className="text-[16.5px] leading-[1.7] text-[#32342E] border-t border-[#DCD8CD] pt-5">
              <strong>Provisional decision basis:</strong> {REPORT_DATA.ch28PreliminaryConclusion.reason}
            </p>
          </div>
        </div>
      </section>

      {/* CHAPTER 29: Sources and References */}
      <section id={getMeta(29).id} className="print-chapter-break py-14 sm:py-18">
        <ChapterHeader
          meta={getMeta(29)}
          summary="Primary source register updated for Version 6.0. Peer-reviewed scientific research and official government surveys are distinguished from private case-study journalism."
        />

        <ResearchTable
          caption={`Table 29.1 — Verified source register (${REPORT_DATA.ch29Sources.length} references)`}
          headers={[
            { label: 'No.', align: 'right' },
            { label: 'Source / Publication' },
            { label: 'Classification' },
            { label: 'Subject & link' },
          ]}
          rows={REPORT_DATA.ch29Sources.map((src, i) => [
            <span className="font-numeric text-[#795A3A]">{String(i + 1).padStart(2, '0')}</span>,
            <span className="font-semibold text-[#173324]">{src.source}</span>,
            <span className="text-[13.5px] text-[#5B5B53]">{src.category}</span>,
            <div className="space-y-1">
              <p className="text-[14px] text-[#252722]">{src.subject}</p>
              {src.url ? (
                <a
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-numeric text-[12px] text-[#244332] underline underline-offset-4 hover:text-[#795A3A] break-all"
                >
                  <span>{src.url}</span>
                  <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                </a>
              ) : (
                <span className="font-numeric text-[11.5px] text-[#77766E]">Bibliographic entry — URL not supplied</span>
              )}
            </div>,
          ])}
          footnote="All URLs reproduced verbatim from Master Report v6.0 without fabrication."
        />
      </section>
    </>
  );
};
