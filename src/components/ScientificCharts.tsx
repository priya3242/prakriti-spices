import React from 'react';

interface FigureFrameProps {
  figNumber: string;
  title: string;
  unit?: string;
  classification: string;
  interpretation: string;
  children: React.ReactNode;
}

const FigureFrame: React.FC<FigureFrameProps> = ({
  figNumber,
  title,
  unit,
  classification,
  interpretation,
  children,
}) => (
  <figure className="avoid-break my-8 border-t border-b border-[#DCD8CD] py-6 bg-[#F8F7F1] print-surface">
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 mb-5">
      <div>
        <span className="font-numeric text-[11px] tracking-wider text-[#795A3A] mr-2.5">
          {figNumber}
        </span>
        <span className="font-editorial text-[16px] sm:text-[17px] text-[#173324]">
          {title}
        </span>
      </div>
      <div className="font-numeric text-[11px] text-[#77766E]">
        {unit ? `${unit} · ` : ''}
        {classification}
      </div>
    </div>
    <div className="w-full">{children}</div>
    <figcaption className="mt-4 pt-3 border-t border-[#DCD8CD]/70 text-[13px] leading-[1.55] text-[#5B5B53]">
      {interpretation}
    </figcaption>
  </figure>
);

/**
 * Illustrative botanical line plate for the opening editorial cover.
 * Clearly labeled as an illustrative scientific diagram (not a photograph).
 */
export const BotanicalComparisonPlate: React.FC = () => (
  <figure className="avoid-break border border-[#DCD8CD] bg-[#F1EDE2] p-5 sm:p-7 print-subtle-bg">
    <div className="flex items-center justify-between text-[11px] font-numeric text-[#77766E] border-b border-[#DCD8CD] pb-2.5 mb-5">
      <span>Plate 01 · Comparative Morphology Schema</span>
      <span>Illustrative Diagram</span>
    </div>
    <svg
      viewBox="0 0 560 320"
      className="w-full h-auto"
      role="img"
      aria-label="Illustrative botanical comparison diagram of Curcuma longa normal turmeric rhizome and Curcuma caesia Roxb. Jor Lab KH-2 black turmeric rhizome cross-section."
    >
      {/* Background drafting grid */}
      <defs>
        <pattern id="botGrid" width="28" height="28" patternUnits="userSpaceOnUse">
          <path d="M 28 0 L 0 0 0 28" fill="none" stroke="#DCD8CD" strokeWidth="0.6" />
        </pattern>
      </defs>
      <rect x="0" y="0" width="560" height="320" fill="url(#botGrid)" opacity="0.55" />

      {/* Center vertical hairline */}
      <line x1="280" y1="16" x2="280" y2="296" stroke="#C7C1B2" strokeWidth="1" strokeDasharray="3 4" />

      {/* LEFT: Curcuma longa */}
      <g transform="translate(26, 22)">
        <text x="0" y="14" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#244332" fontWeight="500">
          A. CURCUMA LONGA
        </text>
        <text x="0" y="29" fontFamily="Source Sans 3, sans-serif" fontSize="11" fill="#77766E">
          Normal turmeric · Ref. IISR Prathibha
        </text>

        {/* Stylized botanical leaf shoots */}
        <path
          d="M 110 148 C 102 108, 72 68, 42 54 C 70 84, 92 114, 102 152"
          fill="none"
          stroke="#244332"
          strokeWidth="1.4"
        />
        <path
          d="M 114 148 C 118 98, 128 60, 146 42 C 136 74, 126 112, 120 152"
          fill="none"
          stroke="#244332"
          strokeWidth="1.4"
        />
        <path
          d="M 122 152 C 142 112, 174 86, 204 82 C 172 106, 144 130, 128 156"
          fill="none"
          stroke="#244332"
          strokeWidth="1.2"
        />

        {/* Rhizome cluster schematic (fingers + mother rhizome) */}
        <path
          d="M 74 176 C 72 158, 95 148, 122 152 C 145 156, 162 172, 152 190 C 140 206, 98 206, 74 176 Z"
          fill="#E5DCCB"
          stroke="#244332"
          strokeWidth="1.5"
        />
        {/* Primary finger */}
        <path
          d="M 148 174 C 176 172, 204 182, 212 196 C 216 206, 198 214, 172 204 C 156 198, 146 192, 148 174 Z"
          fill="#E5DCCB"
          stroke="#244332"
          strokeWidth="1.35"
        />
        {/* Secondary finger */}
        <path
          d="M 88 190 C 70 204, 48 214, 44 226 C 42 234, 62 238, 86 222 C 100 212, 102 202, 88 190 Z"
          fill="#E5DCCB"
          stroke="#244332"
          strokeWidth="1.35"
        />
        {/* Rhizome rings */}
        <path d="M 96 156 C 98 172, 98 184, 96 194" fill="none" stroke="#244332" strokeWidth="0.7" opacity="0.6" />
        <path d="M 118 153 C 120 172, 120 186, 118 198" fill="none" stroke="#244332" strokeWidth="0.7" opacity="0.6" />
        <path d="M 176 176 C 178 186, 176 196, 174 202" fill="none" stroke="#244332" strokeWidth="0.7" opacity="0.6" />

        {/* Cross-section inset */}
        <circle cx="176" cy="242" r="24" fill="#D9B15F" fillOpacity="0.32" stroke="#244332" strokeWidth="1.3" />
        <circle cx="176" cy="242" r="14" fill="#D9B15F" fillOpacity="0.45" stroke="#244332" strokeWidth="0.8" strokeDasharray="2 2" />
        <line x1="176" y1="208" x2="176" y2="218" stroke="#77766E" strokeWidth="0.8" />
        <text x="20" y="242" fontFamily="IBM Plex Mono, monospace" fontSize="9.5" fill="#252722">
          Fresh: 15.83 t/acre
        </text>
        <text x="20" y="257" fontFamily="IBM Plex Mono, monospace" fontSize="9.5" fill="#244332">
          Dry: 2.93 t/acre (18.50%)
        </text>
        <text x="20" y="272" fontFamily="IBM Plex Mono, monospace" fontSize="9" fill="#77766E">
          Curcumin: 6.2% (published)
        </text>
      </g>

      {/* RIGHT: Curcuma caesia Roxb. */}
      <g transform="translate(304, 22)">
        <text x="0" y="14" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#795A3A" fontWeight="500">
          B. CURCUMA CAESIA ROXB.
        </text>
        <text x="0" y="29" fontFamily="Source Sans 3, sans-serif" fontSize="11" fill="#77766E">
          Black turmeric · Jor Lab KH-2 (INGR 21159)
        </text>

        {/* Stylized narrower shoots */}
        <path
          d="M 106 150 C 98 112, 82 78, 60 64 C 82 88, 96 120, 102 152"
          fill="none"
          stroke="#795A3A"
          strokeWidth="1.4"
        />
        <path
          d="M 110 150 C 114 106, 122 72, 134 52 C 128 84, 120 116, 116 152"
          fill="none"
          stroke="#795A3A"
          strokeWidth="1.4"
        />
        {/* Characteristic central midrib line accent */}
        <path
          d="M 116 152 C 134 118, 160 96, 184 94 C 158 114, 136 134, 122 156"
          fill="none"
          stroke="#795A3A"
          strokeWidth="1.2"
        />

        {/* Compact branched rhizome schema */}
        <path
          d="M 78 178 C 76 160, 96 150, 118 154 C 138 158, 152 174, 144 192 C 132 206, 98 206, 78 178 Z"
          fill="#DFD8CB"
          stroke="#795A3A"
          strokeWidth="1.5"
        />
        <path
          d="M 140 178 C 162 178, 180 188, 186 200 C 188 208, 172 214, 152 204 C 142 198, 138 190, 140 178 Z"
          fill="#DFD8CB"
          stroke="#795A3A"
          strokeWidth="1.35"
        />
        <path
          d="M 92 190 C 78 202, 62 210, 60 220 C 58 228, 72 232, 92 218 C 102 210, 102 200, 92 190 Z"
          fill="#DFD8CB"
          stroke="#795A3A"
          strokeWidth="1.35"
        />
        <path d="M 98 158 C 100 172, 100 184, 98 194" fill="none" stroke="#795A3A" strokeWidth="0.7" opacity="0.6" />
        <path d="M 120 156 C 122 172, 122 184, 120 198" fill="none" stroke="#795A3A" strokeWidth="0.7" opacity="0.6" />

        {/* Cross-section inset (muted bluish-slate interior representation) */}
        <circle cx="176" cy="242" r="24" fill="#4B4F5C" fillOpacity="0.28" stroke="#795A3A" strokeWidth="1.3" />
        <circle cx="176" cy="242" r="14" fill="#3D404D" fillOpacity="0.45" stroke="#795A3A" strokeWidth="0.8" strokeDasharray="2 2" />
        <line x1="176" y1="210" x2="176" y2="218" stroke="#77766E" strokeWidth="0.8" />

        <text x="16" y="242" fontFamily="IBM Plex Mono, monospace" fontSize="9.5" fill="#252722">
          Fresh: 10.61 t/acre
        </text>
        <text x="16" y="257" fontFamily="IBM Plex Mono, monospace" fontSize="9.5" fill="#795A3A">
          Dry: 2.75 t/acre (25.92%)
        </text>
        <text x="16" y="272" fontFamily="IBM Plex Mono, monospace" fontSize="9" fill="#77766E">
          Ess. oil: 0.80% (KH-2)
        </text>
      </g>

      {/* Bottom baseline scale legend */}
      <text x="26" y="308" fontFamily="IBM Plex Mono, monospace" fontSize="8.5" fill="#77766E">
        NOTE: SCHEMATIC ONLY — NOT TO BOTANICAL SCALE. CORRECTED KH-2 BENCHMARKS FROM REPORT V6.0 (PER ACRE, RESEARCH-DERIVED).
      </text>
    </svg>
    <figcaption className="mt-3 text-[12px] leading-[1.5] text-[#77766E]">
      Illustrative morphological schematic prepared for comparative reference. Not a field or specimen photograph; species verification requires documented provenance and laboratory testing.
    </figcaption>
  </figure>
);

/**
 * Chart 1, 2, 3: Individual publication-grade horizontal bar charts for Chapter 10 / 18.
 */
export const FreshYieldChart: React.FC = () => {
  const maxVal = 18;
  const xStart = 200;
  const barWidth = 390;
  const normalW = (15.83 / maxVal) * barWidth;
  const blackKh2W = (10.61 / maxVal) * barWidth;
  const blackMeanW = (8.03 / maxVal) * barWidth;

  return (
    <FigureFrame
      figNumber="Figure 1"
      title="Fresh rhizome yield benchmark per acre (conventional soil)"
      unit="tonnes/acre"
      classification="Published research & calculated acre conversion"
      interpretation="Corrected v6.0 benchmark: Normal turmeric (IISR Prathibha, 39.12 t/ha → 15.83 t/acre) vs. KH-2 genotype-specific (26.23 t/ha → 10.61 t/acre, 67.05% of normal). The separate multilocation trial mean (8.03 t/acre) is shown muted for audit clarity and must not be labelled as KH-2."
    >
      <svg
        viewBox="0 0 700 208"
        className="w-full h-auto"
        role="img"
        aria-label="Bar chart comparing fresh yield benchmark per acre: Normal Prathibha 15.83 t/acre, Black KH-2 genotype 10.61 t/acre (67.05%), and separate multilocation mean 8.03 t/acre."
      >
        {[0, 4, 8, 12, 16].map((tick) => {
          const x = xStart + (tick / maxVal) * barWidth;
          return (
            <g key={tick}>
              <line x1={x} y1={18} x2={x} y2={166} stroke="#DCD8CD" strokeWidth="1" />
              <text x={x} y={184} textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#77766E">
                {tick} t
              </text>
            </g>
          );
        })}

        <text x={xStart - 12} y={48} textAnchor="end" fontFamily="Source Sans 3, sans-serif" fontSize="13" fill="#252722" fontWeight="600">
          Normal (Prathibha)
        </text>
        <text x={xStart - 12} y={63} textAnchor="end" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#77766E">
          39.12 t/ha
        </text>
        <rect x={xStart} y={32} width={normalW} height={28} fill="#244332" />
        <text x={xStart + normalW + 10} y={51} fontFamily="IBM Plex Mono, monospace" fontSize="11.5" fontWeight="600" fill="#173324">
          15.83 t/acre
        </text>

        <text x={xStart - 12} y={96} textAnchor="end" fontFamily="Source Sans 3, sans-serif" fontSize="13" fill="#252722" fontWeight="600">
          Black (KH-2 genotype)
        </text>
        <text x={xStart - 12} y={111} textAnchor="end" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#77766E">
          26.23 t/ha · v6.0
        </text>
        <rect x={xStart} y={80} width={blackKh2W} height={28} fill="#795A3A" />
        <text x={xStart + blackKh2W + 10} y={99} fontFamily="IBM Plex Mono, monospace" fontSize="11.5" fontWeight="600" fill="#795A3A">
          10.61 t/acre (67.05%)
        </text>

        <text x={xStart - 12} y={144} textAnchor="end" fontFamily="Source Sans 3, sans-serif" fontSize="12" fill="#6F6D64">
          Multilocation mean*
        </text>
        <text x={xStart - 12} y={158} textAnchor="end" fontFamily="IBM Plex Mono, monospace" fontSize="9.5" fill="#8C897E">
          19.85 t/ha (not KH-2)
        </text>
        <rect x={xStart} y={130} width={blackMeanW} height={22} fill="#C6BEB0" />
        <text x={xStart + blackMeanW + 10} y={146} fontFamily="IBM Plex Mono, monospace" fontSize="10.5" fill="#6F6D64">
          8.03 t/acre (audit ref.)
        </text>

        <text x={xStart + barWidth / 2} y={202} textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="9.5" fill="#77766E">
          Fresh rhizome benchmark (tonnes / acre · 1 acre = 0.404686 ha)
        </text>
      </svg>
    </FigureFrame>
  );
};

export const DryRecoveryChart: React.FC = () => {
  const maxVal = 30;
  const xStart = 200;
  const barWidth = 390;
  const normalW = (18.5 / maxVal) * barWidth;
  const blackKh2W = (25.92 / maxVal) * barWidth;
  const blackMeanW = (20.42 / maxVal) * barWidth;

  return (
    <FigureFrame
      figNumber="Figure 2"
      title="Dry recovery percentage benchmark"
      unit="%"
      classification="Published research (Genes 2022 corrected)"
      interpretation="Corrected KH-2 genotype-specific dry recovery (25.92%) is 7.42 percentage points higher than normal turmeric (18.50%), lifting KH-2 dry output nearly to parity with normal turmeric. Multilocation trial mean (20.42%) is shown separately."
    >
      <svg
        viewBox="0 0 700 208"
        className="w-full h-auto"
        role="img"
        aria-label="Bar chart comparing dry recovery percentages: Normal turmeric 18.50%, Black KH-2 genotype 25.92%, and separate multilocation mean 20.42%."
      >
        {[0, 5, 10, 15, 20, 25, 30].map((tick) => {
          const x = xStart + (tick / maxVal) * barWidth;
          return (
            <g key={tick}>
              <line x1={x} y1={18} x2={x} y2={166} stroke="#DCD8CD" strokeWidth="1" />
              <text x={x} y={184} textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#77766E">
                {tick}%
              </text>
            </g>
          );
        })}

        <text x={xStart - 12} y={51} textAnchor="end" fontFamily="Source Sans 3, sans-serif" fontSize="13" fill="#252722" fontWeight="600">
          Normal (Prathibha)
        </text>
        <rect x={xStart} y={32} width={normalW} height={28} fill="#244332" />
        <text x={xStart + normalW + 10} y={51} fontFamily="IBM Plex Mono, monospace" fontSize="11.5" fontWeight="600" fill="#173324">
          18.50%
        </text>

        <text x={xStart - 12} y={99} textAnchor="end" fontFamily="Source Sans 3, sans-serif" fontSize="13" fill="#252722" fontWeight="600">
          Black (KH-2 genotype)
        </text>
        <rect x={xStart} y={80} width={blackKh2W} height={28} fill="#795A3A" />
        <text x={xStart + blackKh2W + 10} y={99} fontFamily="IBM Plex Mono, monospace" fontSize="11.5" fontWeight="600" fill="#795A3A">
          25.92% (+7.42 pp)
        </text>

        <text x={xStart - 12} y={145} textAnchor="end" fontFamily="Source Sans 3, sans-serif" fontSize="12" fill="#6F6D64">
          Multilocation mean*
        </text>
        <rect x={xStart} y={130} width={blackMeanW} height={22} fill="#C6BEB0" />
        <text x={xStart + blackMeanW + 10} y={146} fontFamily="IBM Plex Mono, monospace" fontSize="10.5" fill="#6F6D64">
          20.42% (not KH-2)
        </text>

        <text x={xStart + barWidth / 2} y={202} textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="9.5" fill="#77766E">
          Dry rhizome weight as % of fresh rhizome weight
        </text>
      </svg>
    </FigureFrame>
  );
};

export const DryOutputChart: React.FC = () => {
  const maxVal = 3.5;
  const xStart = 200;
  const barWidth = 390;
  const normalW = (2.93 / maxVal) * barWidth;
  const blackKh2W = (2.75 / maxVal) * barWidth;
  const blackMeanW = (1.64 / maxVal) * barWidth;

  return (
    <FigureFrame
      figNumber="Figure 3"
      title="Calculated dry rhizome output per acre (conventional soil)"
      unit="tonnes/acre"
      classification="Calculated (fresh × dry recovery)"
      interpretation="With corrected KH-2 genotype-specific figures (10.61 t × 25.92%), black turmeric reaches 2.75 t/acre dry — 93.87% of normal turmeric’s 2.93 t/acre dry output (a narrow 0.18 t/acre gap). The separate multilocation mean (1.64 t/acre) is kept distinct."
    >
      <svg
        viewBox="0 0 700 208"
        className="w-full h-auto"
        role="img"
        aria-label="Bar chart comparing calculated dry output per acre: Normal Prathibha 2.93 t/acre, Black KH-2 genotype 2.75 t/acre (93.87%), and separate multilocation mean 1.64 t/acre."
      >
        {[0, 0.7, 1.4, 2.1, 2.8, 3.5].map((tick) => {
          const x = xStart + (tick / maxVal) * barWidth;
          return (
            <g key={tick}>
              <line x1={x} y1={18} x2={x} y2={166} stroke="#DCD8CD" strokeWidth="1" />
              <text x={x} y={184} textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#77766E">
                {tick.toFixed(1)} t
              </text>
            </g>
          );
        })}

        <text x={xStart - 12} y={48} textAnchor="end" fontFamily="Source Sans 3, sans-serif" fontSize="13" fill="#252722" fontWeight="600">
          Normal (Prathibha)
        </text>
        <text x={xStart - 12} y={63} textAnchor="end" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#77766E">
          15.83 × 18.50%
        </text>
        <rect x={xStart} y={32} width={normalW} height={28} fill="#244332" />
        <text x={xStart + normalW + 10} y={51} fontFamily="IBM Plex Mono, monospace" fontSize="11.5" fontWeight="600" fill="#173324">
          2.93 t/acre
        </text>

        <text x={xStart - 12} y={96} textAnchor="end" fontFamily="Source Sans 3, sans-serif" fontSize="13" fill="#252722" fontWeight="600">
          Black (KH-2 genotype)
        </text>
        <text x={xStart - 12} y={111} textAnchor="end" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#77766E">
          10.61 × 25.92%
        </text>
        <rect x={xStart} y={80} width={blackKh2W} height={28} fill="#795A3A" />
        <text x={xStart + blackKh2W + 10} y={99} fontFamily="IBM Plex Mono, monospace" fontSize="11.5" fontWeight="600" fill="#795A3A">
          2.75 t/acre (93.87%)
        </text>

        <text x={xStart - 12} y={144} textAnchor="end" fontFamily="Source Sans 3, sans-serif" fontSize="12" fill="#6F6D64">
          Multilocation mean*
        </text>
        <text x={xStart - 12} y={158} textAnchor="end" fontFamily="IBM Plex Mono, monospace" fontSize="9.5" fill="#8C897E">
          8.03 × 20.42%
        </text>
        <rect x={xStart} y={130} width={blackMeanW} height={22} fill="#C6BEB0" />
        <text x={xStart + blackMeanW + 10} y={146} fontFamily="IBM Plex Mono, monospace" fontSize="10.5" fill="#6F6D64">
          1.64 t/acre (not KH-2)
        </text>

        <text x={xStart + barWidth / 2} y={202} textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="9.5" fill="#77766E">
          Calculated dry output before grading / processing loss (tonnes / acre)
        </text>
      </svg>
    </FigureFrame>
  );
};

/**
 * Chart 4: Crop Duration Comparison (Days / Months Range)
 */
export const CropDurationChart: React.FC = () => {
  const maxDays = 320;
  const xStart = 200;
  const w = 420;
  const toX = (days: number) => xStart + (days / maxDays) * w;

  const rows = [
    { label: 'IISR Pragati (normal)', start: 0, end: 180, text: '180 days', color: '#244332', range: false },
    { label: 'IISR Prabha (normal)', start: 0, end: 205, text: '205 days', color: '#244332', range: false },
    { label: 'IISR Prathibha (normal)', start: 0, end: 225, text: '225 days', color: '#173324', range: false },
    { label: 'Normal general range', start: 180, end: 240, text: '6–8 months (≈180–240 d)', color: '#6E8274', range: true },
    { label: 'CV Hydro case (Salem)*', start: 0, end: 270, text: '9 months (≈270 d)', color: '#8A8B7E', range: false },
    { label: 'Black species estimate', start: 240, end: 300, text: '8–10 months (≈240–300 d)', color: '#795A3A', range: true },
  ];

  return (
    <FigureFrame
      figNumber="Figure 4"
      title="Reported crop duration across varieties and species"
      unit="days / approx. months"
      classification="Published variety info & species estimates"
      interpretation="Both crops produce one main harvest per cycle. Ranges (6–8 and 8–10 months) indicate general species spans converted at 30 days/month for visual comparison. *CV Hydro is a private case study, not a replicated trial."
    >
      <svg
        viewBox="0 0 700 250"
        className="w-full h-auto"
        role="img"
        aria-label="Timeline chart comparing crop durations: IISR Pragati 180 days, Prabha 205 days, Prathibha 225 days, normal general range 6 to 8 months, CV Hydro 9 months, and black turmeric species estimate 8 to 10 months."
      >
        {[0, 60, 120, 180, 240, 300].map((d) => (
          <g key={d}>
            <line x1={toX(d)} y1={16} x2={toX(d)} y2={206} stroke="#DCD8CD" strokeWidth="1" />
            <text x={toX(d)} y={224} textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#77766E">
              {d}d ({d / 30}m)
            </text>
          </g>
        ))}

        {rows.map((r, i) => {
          const y = 28 + i * 30;
          const barX = toX(r.start);
          const barW = toX(r.end) - toX(r.start);
          return (
            <g key={r.label}>
              <text
                x={xStart - 12}
                y={y + 13}
                textAnchor="end"
                fontFamily="Source Sans 3, sans-serif"
                fontSize="12.5"
                fill="#252722"
              >
                {r.label}
              </text>
              {r.range ? (
                <>
                  <line x1={toX(0)} y1={y + 9} x2={barX} y2={y + 9} stroke={r.color} strokeWidth="2" strokeDasharray="3 3" opacity="0.55" />
                  <rect x={barX} y={y + 1} width={barW} height={16} fill={r.color} />
                </>
              ) : (
                <rect x={barX} y={y + 1} width={barW} height={16} fill={r.color} />
              )}
              <text
                x={toX(r.end) + 8}
                y={y + 13}
                fontFamily="IBM Plex Mono, monospace"
                fontSize="10"
                fill={r.range ? '#5B5B53' : '#252722'}
              >
                {r.text}
              </text>
            </g>
          );
        })}

        <text x={xStart + w / 2} y={244} textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="9.5" fill="#77766E">
          Elapsed crop cycle duration (exact days where published; approximate 30-day months for ranges)
        </text>
      </svg>
    </FigureFrame>
  );
};

/**
 * Chart 5: Experimental Group Distribution (80-plant trial)
 */
export const TrialGroupChart: React.FC = () => {
  const groups = [
    { name: 'Normal · Soil', plants: 20, fill: '#244332' },
    { name: 'Normal · Grow Bag', plants: 20, fill: '#4A6957' },
    { name: 'Black KH-2 · Soil', plants: 20, fill: '#795A3A' },
    { name: 'Black KH-2 · Grow Bag', plants: 20, fill: '#9E7D5A' },
  ];

  return (
    <FigureFrame
      figNumber="Figure 5"
      title="Balanced 2×2 experimental trial allocation"
      unit="80 plants total"
      classification="Proposed experimental design"
      interpretation="Each treatment arm contains 20 plants (25% of the total trial) using authenticated, comparable planting material under synchronized planting dates and measurement protocols."
    >
      <svg
        viewBox="0 0 680 185"
        className="w-full h-auto"
        role="img"
        aria-label="Unit allocation diagram of 80 trial plants divided equally into 4 groups of 20 plants each: Normal soil, Normal grow bag, Black KH-2 soil, and Black KH-2 grow bag."
      >
        {groups.map((g, gIdx) => {
          const yTop = 18 + gIdx * 40;
          return (
            <g key={g.name}>
              <text
                x={170}
                y={yTop + 16}
                textAnchor="end"
                fontFamily="Source Sans 3, sans-serif"
                fontSize="12.5"
                fontWeight="600"
                fill="#252722"
              >
                {g.name}
              </text>
              {/* 20 unit squares representing 1 plant each */}
              {Array.from({ length: 20 }).map((_, pIdx) => (
                <rect
                  key={pIdx}
                  x={186 + pIdx * 20}
                  y={yTop + 3}
                  width={15}
                  height={16}
                  fill={g.fill}
                />
              ))}
              <text
                x={598}
                y={yTop + 16}
                fontFamily="IBM Plex Mono, monospace"
                fontSize="11"
                fill="#173324"
              >
                20 (25%)
              </text>
            </g>
          );
        })}
        <text x={386} y={180} textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="9.5" fill="#77766E">
          1 square = 1 experimental plant · Total sample n = 80 plants (4 treatments × 20 plants)
        </text>
      </svg>
    </FigureFrame>
  );
};

/**
 * Chart 6: Processing Capacity Illustration
 */
export const ProcessingCapacityChart: React.FC = () => {
  const maxVal = 32000;
  const xStart = 215;
  const barW = 390;

  const items = [
    {
      label: 'Proposed annual capacity',
      sub: '100 kg/day × 25 d/mo × 12 mo',
      val: 30000,
      note: '30,000 kg/yr (300 days)',
      color: '#173324',
    },
    {
      label: '1-acre normal benchmark',
      sub: 'IISR Prathibha fresh equivalent',
      val: 15830,
      note: '15.83 t (~158 op. days)',
      color: '#4A6957',
    },
    {
      label: '1-acre black KH-2 genotype',
      sub: 'Jor Lab KH-2 genotype fresh eq.',
      val: 10610,
      note: '10.61 t (~106 op. days)',
      color: '#795A3A',
    },
  ];

  return (
    <FigureFrame
      figNumber="Figure 6"
      title="Theoretical processing capacity vs. 1-acre fresh benchmark loads"
      unit="kg fresh / year"
      classification="Calculated illustrative comparison"
      interpretation="A theoretical 100 kg/day unit running 25 days/month for 12 months processes 30,000 kg (30 t) of fresh rhizome annually. Operating days shown for 1-acre benchmark crops represent raw-material load only and do not reflect seasonality, downtime, curing, or confirmed buyer demand."
    >
      <svg
        viewBox="0 0 710 198"
        className="w-full h-auto"
        role="img"
        aria-label="Comparison bar chart of theoretical annual fresh input capacity (30,000 kg) against 1-acre normal turmeric (15.83 t) and 1-acre black turmeric KH-2 genotype (10.61 t)."
      >
        {[0, 10000, 20000, 30000].map((tick) => {
          const x = xStart + (tick / maxVal) * barW;
          return (
            <g key={tick}>
              <line x1={x} y1={14} x2={x} y2={156} stroke="#DCD8CD" strokeWidth="1" />
              <text x={x} y={173} textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#77766E">
                {(tick / 1000).toFixed(0)}t
              </text>
            </g>
          );
        })}

        {items.map((it, i) => {
          const y = 26 + i * 44;
          const w = (it.val / maxVal) * barW;
          return (
            <g key={it.label}>
              <text x={xStart - 12} y={y + 12} textAnchor="end" fontFamily="Source Sans 3, sans-serif" fontSize="12.5" fontWeight="600" fill="#252722">
                {it.label}
              </text>
              <text x={xStart - 12} y={y + 26} textAnchor="end" fontFamily="IBM Plex Mono, monospace" fontSize="9.5" fill="#77766E">
                {it.sub}
              </text>
              <rect x={xStart} y={y + 2} width={w} height={24} fill={it.color} />
              <text
                x={it.val > 22000 ? xStart + w - 10 : xStart + w + 8}
                y={y + 18}
                textAnchor={it.val > 22000 ? 'end' : 'start'}
                fontFamily="IBM Plex Mono, monospace"
                fontSize="10.5"
                fontWeight="500"
                fill={it.val > 22000 ? '#F8F7F1' : '#252722'}
              >
                {it.note}
              </text>
            </g>
          );
        })}

        <text x={xStart + barW / 2} y={192} textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="9.5" fill="#77766E">
          Annual fresh rhizome input (tonnes / year)
        </text>
      </svg>
    </FigureFrame>
  );
};

/**
 * Chart 7: Commercial Scale Comparison (1, 2, 10 acres) — Pure Benchmark Volume Scaling
 */
export const ScaleComparisonChart: React.FC = () => {
  const maxDry = 32;
  const xStart = 130;
  const barW = 480;

  const scales = [
    { acres: 1, normalDry: 2.93, blackDry: 2.75 },
    { acres: 2, normalDry: 5.86, blackDry: 5.50 },
    { acres: 10, normalDry: 29.30, blackDry: 27.50 },
  ];

  return (
    <FigureFrame
      figNumber="Figure 7"
      title="Illustrative benchmark dry output volume across commercial scales"
      unit="tonnes dry output (linear volume arithmetic)"
      classification="Calculated benchmark scaling · NOT profit forecast"
      interpretation="Bars depict pure arithmetic multiples of the 1-acre corrected soil benchmark dry outputs (2.93 t/acre normal; 2.75 t/acre black KH-2 genotype-specific). Actual commercial yields and profit MUST NOT be assumed to increase linearly with acreage."
    >
      <svg
        viewBox="0 0 690 225"
        className="w-full h-auto"
        role="img"
        aria-label="Grouped horizontal bar chart showing linear arithmetic scaling of benchmark dry output across 1, 2, and 10 acres: Normal 2.93, 5.86, and 29.30 tonnes; Black KH-2 genotype 2.75, 5.50, and 27.50 tonnes."
      >
        {[0, 8, 16, 24, 32].map((tick) => {
          const x = xStart + (tick / maxDry) * barW;
          return (
            <g key={tick}>
              <line x1={x} y1={24} x2={x} y2={178} stroke="#DCD8CD" strokeWidth="1" />
              <text x={x} y={196} textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#77766E">
                {tick}t
              </text>
            </g>
          );
        })}

        <rect x={xStart} y={4} width={10} height={10} fill="#244332" />
        <text x={xStart + 15} y={13} fontFamily="Source Sans 3, sans-serif" fontSize="11.5" fill="#252722">
          Normal (Prathibha benchmark)
        </text>
        <rect x={xStart + 215} y={4} width={10} height={10} fill="#795A3A" />
        <text x={xStart + 230} y={13} fontFamily="Source Sans 3, sans-serif" fontSize="11.5" fill="#252722">
          Black KH-2 (genotype-specific)
        </text>

        {scales.map((s, idx) => {
          const yBase = 34 + idx * 50;
          const nw = Math.max(4, (s.normalDry / maxDry) * barW);
          const bw = Math.max(4, (s.blackDry / maxDry) * barW);
          return (
            <g key={s.acres}>
              <text x={xStart - 12} y={yBase + 20} textAnchor="end" fontFamily="IBM Plex Mono, monospace" fontSize="12" fontWeight="600" fill="#173324">
                {s.acres} {s.acres === 1 ? 'acre' : 'acres'}
              </text>
              <rect x={xStart} y={yBase} width={nw} height={16} fill="#244332" />
              <text x={xStart + nw + 8} y={yBase + 12} fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#173324">
                {s.normalDry.toFixed(2)} t
              </text>

              <rect x={xStart} y={yBase + 20} width={bw} height={16} fill="#795A3A" />
              <text x={xStart + bw + 8} y={yBase + 32} fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#795A3A">
                {s.blackDry.toFixed(2)} t
              </text>
            </g>
          );
        })}

        <text x={xStart + barW / 2} y={216} textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="9.5" fill="#77766E">
          Arithmetic benchmark dry output (tonnes) — excludes grade loss &amp; scale bottlenecks
        </text>
      </svg>
    </FigureFrame>
  );
};

/**
 * Chapter 18: Unitless Revenue-Parity Ratio Chart (Updated to v6.0 KH-2 Genotype-Specific 2.93 / 2.75 = 1.065x)
 */
export const BreakEvenParityChart: React.FC = () => {
  const ratio = 2.93 / 2.75; // 1.06545
  const xMin = 0.9;
  const xMax = 1.9;
  const xPos = (m: number) => 90 + ((m - xMin) / (xMax - xMin)) * 500;
  const yPos = (rev: number) => 138 - rev * 80;
  const parityX = xPos(ratio);
  const oldRatioX = xPos(2928 / 1640); // 1.7854

  return (
    <FigureFrame
      figNumber="Figure 8"
      title="Gross revenue parity ratio (dry output basis — v6.0 corrected)"
      unit="index ratio (Normal = 1.00×)"
      classification="Calculated mathematical identity"
      interpretation="Using corrected KH-2 genotype-specific dry output (2.75 vs. 2.93 t/acre), black turmeric needs only 1.065× (+6.55%) normal realized dry price to match gross revenue per acre — far closer to parity than the old v5.1 multilocation mean ratio (1.785×, shown muted). Cost differences, authentication, buyer specs, and saleable grade still apply."
    >
      <svg
        viewBox="0 0 680 188"
        className="w-full h-auto"
        role="img"
        aria-label="Chart illustrating corrected revenue parity index: at 1.00x normal price, black KH-2 genotype dry output (2.75 t/acre) reaches 93.87% of normal (2.93 t/acre), hitting 100% gross revenue parity at 1.065x normal realized price."
      >
        <line x1={90} y1={138} x2={610} y2={138} stroke="#252722" strokeWidth="1" />
        <line x1={90} y1={28} x2={90} y2={138} stroke="#252722" strokeWidth="1" />

        <line x1={90} y1={yPos(1)} x2={600} y2={yPos(1)} stroke="#244332" strokeWidth="1.2" strokeDasharray="4 4" />
        <text x={82} y={yPos(1) + 4} textAnchor="end" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#244332">
          1.00× rev
        </text>
        <text x={82} y={142} textAnchor="end" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#77766E">
          0.00×
        </text>

        {/* Old v5.1 reference point (faint dashed marker) */}
        <line x1={oldRatioX} y1={yPos(1)} x2={oldRatioX} y2={138} stroke="#C6BEB0" strokeWidth="1.2" strokeDasharray="3 3" />
        <circle cx={oldRatioX} cy={yPos(1)} r={3.5} fill="#C6BEB0" />
        <text x={oldRatioX} y={yPos(1) - 10} textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="9.5" fill="#8C897E">
          old v5.1 mean: 1.785×
        </text>

        {/* Corrected KH-2 genotype line */}
        <line x1={xPos(0.95)} y1={yPos(0.95 / ratio)} x2={xPos(1.28)} y2={yPos(1.28 / ratio)} stroke="#795A3A" strokeWidth="2.4" />

        {/* Intersection point at 1.065x */}
        <circle cx={parityX} cy={yPos(1)} r={5.5} fill="#795A3A" stroke="#F8F7F1" strokeWidth="1.6" />
        <line x1={parityX} y1={yPos(1)} x2={parityX} y2={138} stroke="#795A3A" strokeWidth="1.2" strokeDasharray="3 3" />

        <text x={parityX + 10} y={yPos(1) - 18} fontFamily="IBM Plex Mono, monospace" fontSize="11" fontWeight="600" fill="#795A3A">
          v6.0 KH-2 parity: 1.065× (+6.55%)
        </text>
        <circle cx={xPos(1.0)} cy={yPos(2.75 / 2.93)} r={3.5} fill="#244332" />
        <text x={xPos(1.0) + 10} y={yPos(2.75 / 2.93) + 22} fontFamily="IBM Plex Mono, monospace" fontSize="9.5" fill="#244332">
          At 1.00× price → 93.87% of normal revenue
        </text>

        {[1.0, 1.2, 1.4, 1.6, 1.8].map((m) => (
          <text key={m} x={xPos(m)} y={156} textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#77766E">
            {m.toFixed(1)}×
          </text>
        ))}
        <text x={340} y={176} textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="9.5" fill="#77766E">
          Black turmeric realized dry price relative to normal turmeric realized dry price (ratio)
        </text>
      </svg>
    </FigureFrame>
  );
};

/**
 * Technical Cross-Section: Raised Soil Bed vs Experimental Grow-Bag Substrate
 */
export const SoilSubstrateCrossSection: React.FC = () => (
  <FigureFrame
    figNumber="Diagram A"
    title="Conceptual soil drainage bed and experimental substrate grow-bag system"
    classification="Illustrative technical schematic"
    interpretation="Contrasts Kerala monsoon-adapted raised-bed soil drainage (Chapter 6) with the experimental 70% cocopeat / 30% perlite grow-bag configuration requiring active pH, EC, moisture, and drainage tracking (Chapter 7)."
  >
    <svg
      viewBox="0 0 680 210"
      className="w-full h-auto"
      role="img"
      aria-label="Illustrative cross-section comparing a raised soil bed with surface drainage trenches and a 70% cocopeat / 30% perlite grow bag with EC/pH drainage monitoring."
    >
      {/* Divider */}
      <line x1="340" y1="12" x2="340" y2="195" stroke="#DCD8CD" strokeWidth="1" strokeDasharray="3 4" />

      {/* LEFT: Raised Soil Bed */}
      <g transform="translate(20, 16)">
        <text x="0" y="14" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#244332" fontWeight="500">
          CONVENTIONAL RAISED SOIL BED
        </text>
        {/* Ground / Drainage profile */}
        <path
          d="M 10 135 L 48 135 L 72 86 L 228 86 L 252 135 L 290 135 L 290 165 L 10 165 Z"
          fill="#E5DCCB"
          stroke="#795A3A"
          strokeWidth="1.2"
        />
        {/* Mulch top cap */}
        <line x1="72" y1="86" x2="228" y2="86" stroke="#244332" strokeWidth="3.5" />
        {/* Plant shoots */}
        <path d="M 122 84 C 118 62, 108 46, 98 40 M 122 84 C 126 60, 134 48, 144 40" stroke="#244332" strokeWidth="1.5" fill="none" />
        <path d="M 178 84 C 174 62, 164 46, 154 40 M 178 84 C 182 60, 190 48, 200 40" stroke="#244332" strokeWidth="1.5" fill="none" />
        {/* Underground rhizomes */}
        <ellipse cx="122" cy="112" rx="14" ry="7" fill="#C9A86A" fillOpacity="0.65" stroke="#244332" strokeWidth="1" />
        <ellipse cx="178" cy="112" rx="14" ry="7" fill="#C9A86A" fillOpacity="0.65" stroke="#244332" strokeWidth="1" />
        {/* Drainage arrows */}
        <path d="M 30 120 L 30 132 M 26 128 L 30 133 L 34 128" stroke="#5B6E7D" strokeWidth="1.2" fill="none" />
        <path d="M 270 120 L 270 132 M 266 128 L 270 133 L 274 128" stroke="#5B6E7D" strokeWidth="1.2" fill="none" />
        <text x="150" y="154" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="9" fill="#5B5B53">
          Raised bed · Mulch cover · Rhizome zone
        </text>
        <text x="30" y="114" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="8.5" fill="#5B6E7D">
          Drain
        </text>
        <text x="270" y="114" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="8.5" fill="#5B6E7D">
          Drain
        </text>
      </g>

      {/* RIGHT: Experimental Grow Bag */}
      <g transform="translate(360, 16)">
        <text x="0" y="14" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#795A3A" fontWeight="500">
          SOILLESS GROW BAG (70/30 vs 75/25)
        </text>
        <line x1="25" y1="162" x2="275" y2="162" stroke="#252722" strokeWidth="1.2" />
        <rect x="85" y="76" width="130" height="82" fill="#EAE4D7" stroke="#252722" strokeWidth="1.3" />
        <rect x="87" y="84" width="126" height="72" fill="#795A3A" fillOpacity="0.16" />
        {[
          [102, 98], [130, 108], [164, 96], [192, 114], [116, 134], [150, 126],
          [180, 140], [96, 142], [142, 146], [172, 108], [198, 132], [120, 92],
        ].map(([cx, cy], idx) => (
          <circle key={idx} cx={cx} cy={cy} r={2.2} fill="#F8F7F1" stroke="#77766E" strokeWidth="0.6" />
        ))}
        <path d="M 150 82 C 144 58, 130 44, 118 36 M 150 82 C 156 58, 168 44, 180 36" stroke="#244332" strokeWidth="1.6" fill="none" />
        <line x1="30" y1="68" x2="142" y2="68" stroke="#5B6E7D" strokeWidth="1.4" />
        <line x1="142" y1="68" x2="142" y2="82" stroke="#5B6E7D" strokeWidth="1.2" />
        <text x="30" y="61" fontFamily="IBM Plex Mono, monospace" fontSize="8.5" fill="#5B6E7D">
          Irrigation EC
        </text>
        <line x1="215" y1="150" x2="255" y2="150" stroke="#5B6E7D" strokeWidth="1.2" />
        <text x="220" y="143" fontFamily="IBM Plex Mono, monospace" fontSize="8.5" fill="#5B6E7D">
          Runoff EC
        </text>
        <text x="150" y="178" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="9" fill="#5B5B53">
          Cocopeat + Perlite · Test 70/30 vs 75/25
        </text>
      </g>
    </svg>
  </FigureFrame>
);

/**
 * Chapter 18: Visual Soil vs Soilless Yield & Evidence Tier Chart (Never merges unverified claims with published soil!)
 */
export const SoilVsSoillessEvidenceChart: React.FC = () => {
  const maxVal = 95;
  const xStart = 215;
  const barW = 390;
  const toW = (v: number) => Math.max(4, (v / maxVal) * barW);

  const rows = [
    { label: 'Soil · Normal (Prathibha)', sub: 'Published research (39.12 t/ha)', val: 15.83, text: '15.83 t/acre', color: '#244332', dashed: false },
    { label: 'Soil · Black KH-2 (genotype)', sub: 'Published research (26.23 t/ha)', val: 10.61, text: '10.61 t/acre', color: '#795A3A', dashed: false },
    { label: 'Soilless · Antalya 2025 mean*', sub: '0.5214 kg/pl × 20,234/ac (extrap.)', val: 10.55, text: '10.55 t/acre*', color: '#5A7385', dashed: true },
    { label: 'Soilless · Antalya 2025 best*', sub: '0.8267 kg/pl × 20,234/ac (extrap.)', val: 16.73, text: '16.73 t/acre*', color: '#3F5D73', dashed: true },
    { label: 'Claim · Black proportional**', sub: '70 × (26.23 ÷ 39.12) hypothetical', val: 46.96, text: '46.96–60.38 t**', color: '#B07B56', dashed: true },
    { label: 'Claim · Normal commercial**', sub: 'Unverified 70–90 t/acre claim range', val: 70, rangeEnd: 90, text: '70–90 t/acre**', color: '#9E4B45', dashed: true },
  ];

  return (
    <FigureFrame
      figNumber="Figure 9"
      title="Fresh yield comparison by evidence tier — Soil vs. Soilless"
      unit="tonnes/acre (separate tiers)"
      classification="Published soil vs. extrapolation vs. unverified claims"
      interpretation="Solid bars represent published soil research converted to acres. Dashed bars are NEVER validated Kerala commercial yields: *Antalya 2025 values are arithmetic per-plant extrapolations at 5 plants/m²; **70–90 t/acre (normal) and 46.96–60.38 t/acre (black proportional) are unverified hypothetical scenarios, not forecasts."
    >
      <svg
        viewBox="0 0 720 278"
        className="w-full h-auto"
        role="img"
        aria-label="Tiered fresh yield chart separating published soil research (15.83 and 10.61 t/acre), Antalya 2025 arithmetic extrapolations (10.55 and 16.73 t/acre), and unverified commercial soilless claim ranges (46.96-60.38 and 70-90 t/acre)."
      >
        {[0, 20, 40, 60, 80].map((tick) => {
          const x = xStart + (tick / maxVal) * barW;
          return (
            <g key={tick}>
              <line x1={x} y1={16} x2={x} y2={232} stroke="#DCD8CD" strokeWidth="1" />
              <text x={x} y={248} textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#77766E">
                {tick} t
              </text>
            </g>
          );
        })}

        {rows.map((r, i) => {
          const y = 24 + i * 34;
          const w = toW(r.val);
          const rangeW = r.rangeEnd ? toW(r.rangeEnd) - w : 0;
          return (
            <g key={r.label}>
              <text x={xStart - 12} y={y + 11} textAnchor="end" fontFamily="Source Sans 3, sans-serif" fontSize="12" fontWeight="600" fill="#252722">
                {r.label}
              </text>
              <text x={xStart - 12} y={y + 23} textAnchor="end" fontFamily="IBM Plex Mono, monospace" fontSize="9" fill="#77766E">
                {r.sub}
              </text>
              <rect
                x={xStart}
                y={y + 4}
                width={w}
                height={18}
                fill={r.color}
                fillOpacity={r.dashed ? 0.55 : 0.95}
                stroke={r.dashed ? r.color : 'none'}
                strokeWidth={r.dashed ? 1.2 : 0}
                strokeDasharray={r.dashed ? '4 2' : undefined}
              />
              {r.rangeEnd && (
                <rect
                  x={xStart + w}
                  y={y + 4}
                  width={rangeW}
                  height={18}
                  fill={r.color}
                  fillOpacity={0.28}
                  stroke={r.color}
                  strokeWidth={1.2}
                  strokeDasharray="3 2"
                />
              )}
              <text
                x={xStart + (r.rangeEnd ? toW(r.rangeEnd) : w) + 8}
                y={y + 17}
                fontFamily="IBM Plex Mono, monospace"
                fontSize="10"
                fontWeight="600"
                fill={r.color}
              >
                {r.text}
              </text>
            </g>
          );
        })}

        <text x={xStart + barW / 2} y={268} textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="9.5" fill="#77766E">
          Fresh rhizome tonnes / acre — Solid: Published soil · Dashed: Extrapolated / Unverified claim
        </text>
      </svg>
    </FigureFrame>
  );
};

/**
 * Chapter 21: One-Acre Spacing Grid Schematic
 */
export const SpacingGridDiagram: React.FC = () => (
  <FigureFrame
    figNumber="Diagram B"
    title="One-acre geometric spacing layouts (4,046.86 m²)"
    unit="theoretical upper bounds"
    classification="Calculated theoretical density"
    interpretation="Comparing 60×60 cm KH-2 research spacing (11,241 positions), Kerala raised-bed 30×15 cm spacing (89,915 positions), and soilless reference 5 plants/m² (20,234 plants). Grow bags per acre remain NULL until actual bag sizes and aisle widths are measured."
  >
    <svg
      viewBox="0 0 680 185"
      className="w-full h-auto"
      role="img"
      aria-label="Schematic grid showing 60 cm by 60 cm (11,241 positions), 30 cm by 15 cm raised bed (89,915 positions), and 5 plants per square metre soilless reference (20,234 plants) inside a 1-acre area (4,046.86 square metres)."
    >
      <g transform="translate(24, 22)">
        <rect x="0" y="0" width="130" height="130" fill="#F1EDE2" stroke="#244332" strokeWidth="1.4" />
        <line x1="0" y1="65" x2="130" y2="65" stroke="#DCD8CD" strokeDasharray="3 3" />
        <line x1="65" y1="0" x2="65" y2="130" stroke="#DCD8CD" strokeDasharray="3 3" />
        <circle cx="32.5" cy="32.5" r="5" fill="#795A3A" />
        <circle cx="97.5" cy="32.5" r="5" fill="#795A3A" />
        <circle cx="32.5" cy="97.5" r="5" fill="#795A3A" />
        <circle cx="97.5" cy="97.5" r="5" fill="#795A3A" />
        <line x1="32.5" y1="14" x2="97.5" y2="14" stroke="#244332" strokeWidth="1" />
        <text x="65" y="10" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="9" fill="#173324">
          60 cm
        </text>
        <text x="65" y="148" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="9.5" fill="#77766E">
          0.36 m² per position
        </text>
      </g>

      <g transform="translate(195, 22)">
        <rect x="0" y="0" width="460" height="130" fill="#E8E3D5" stroke="#252722" strokeWidth="1.2" />
        <rect x="14" y="14" width="130" height="44" fill="#244332" fillOpacity="0.16" stroke="#244332" strokeWidth="1" />
        <rect x="165" y="14" width="130" height="44" fill="#244332" fillOpacity="0.16" stroke="#244332" strokeWidth="1" />
        <rect x="316" y="14" width="130" height="44" fill="#244332" fillOpacity="0.16" stroke="#244332" strokeWidth="1" />
        <rect x="14" y="72" width="130" height="44" fill="#244332" fillOpacity="0.16" stroke="#244332" strokeWidth="1" />
        <rect x="165" y="72" width="130" height="44" fill="#244332" fillOpacity="0.16" stroke="#244332" strokeWidth="1" />
        <rect x="316" y="72" width="130" height="44" fill="#244332" fillOpacity="0.16" stroke="#244332" strokeWidth="1" />

        <text x="79" y="34" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="8.8" fill="#173324">60×60 cm</text>
        <text x="79" y="48" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="8.5" fill="#795A3A">11,241 pos.</text>
        <text x="230" y="34" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="8.8" fill="#173324">30×15 cm bed</text>
        <text x="230" y="48" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="8.5" fill="#795A3A">89,915 pos.</text>
        <text x="381" y="34" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="8.8" fill="#173324">5 plants/m²</text>
        <text x="381" y="48" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="8.5" fill="#795A3A">20,234 plants</text>
        <text x="230" y="68" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="8.5" fill="#795A3A">
          Pathways, bunds &amp; drainage corridors reduce net planted count
        </text>
        <text x="230" y="98" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="9" fill="#173324">
          Grow bags / acre = NULL (measure actual layout &amp; aisles)
        </text>
        <text x="230" y="148" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="9.5" fill="#77766E">
          Illustrative zoning only — not measured plot dimensions
        </text>
      </g>
    </svg>
  </FigureFrame>
);
