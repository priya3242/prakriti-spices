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
          Fresh: 15,826 kg/ac
        </text>
        <text x="20" y="257" fontFamily="IBM Plex Mono, monospace" fontSize="9.5" fill="#244332">
          Dry: 2,928 kg/ac (18.50%)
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
          Fresh: 8,031 kg/ac
        </text>
        <text x="16" y="257" fontFamily="IBM Plex Mono, monospace" fontSize="9.5" fill="#795A3A">
          Dry: 1,640 kg/ac (20.42%)
        </text>
        <text x="16" y="272" fontFamily="IBM Plex Mono, monospace" fontSize="9" fill="#77766E">
          Ess. oil: 0.61% (reported)
        </text>
      </g>

      {/* Bottom baseline scale legend */}
      <text x="26" y="308" fontFamily="IBM Plex Mono, monospace" fontSize="8.5" fill="#77766E">
        NOTE: SCHEMATIC ONLY — NOT TO BOTANICAL SCALE. BENCHMARK VALUES FROM REPORT V5.1 (PER ACRE, RESEARCH-DERIVED).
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
  const maxVal = 18000;
  const xStart = 180;
  const barWidth = 420;
  const normalW = (15826 / maxVal) * barWidth;
  const blackW = (8031 / maxVal) * barWidth;

  return (
    <FigureFrame
      figNumber="Figure 1"
      title="Fresh rhizome yield benchmark per acre"
      unit="kg/acre"
      classification="Published research & calculated conversion"
      interpretation="Normal turmeric (IISR Prathibha, 39.12 t/ha) yields nearly double the multilocation trial mean fresh output of black turmeric (19.85 t/ha). Black fresh yield is 50.75% of normal (−49.25% lower)."
    >
      <svg
        viewBox="0 0 680 164"
        className="w-full h-auto"
        role="img"
        aria-label="Bar chart comparing fresh yield benchmark: Normal turmeric 15,826 kg/acre versus Black turmeric KH-2 8,031 kg/acre."
      >
        {[0, 4000, 8000, 12000, 16000].map((tick) => {
          const x = xStart + (tick / maxVal) * barWidth;
          return (
            <g key={tick}>
              <line x1={x} y1={18} x2={x} y2={122} stroke="#DCD8CD" strokeWidth="1" />
              <text
                x={x}
                y={142}
                textAnchor="middle"
                fontFamily="IBM Plex Mono, monospace"
                fontSize="10"
                fill="#77766E"
              >
                {tick.toLocaleString()}
              </text>
            </g>
          );
        })}

        {/* Normal Turmeric */}
        <text x={xStart - 12} y={50} textAnchor="end" fontFamily="Source Sans 3, sans-serif" fontSize="13" fill="#252722" fontWeight="600">
          Normal (Prathibha)
        </text>
        <text x={xStart - 12} y={66} textAnchor="end" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#77766E">
          39.12 t/ha
        </text>
        <rect x={xStart} y={34} width={normalW} height={30} fill="#244332" />
        <text
          x={xStart + normalW + 10}
          y={54}
          fontFamily="IBM Plex Mono, monospace"
          fontSize="12"
          fontWeight="600"
          fill="#173324"
        >
          15,826 kg
        </text>

        {/* Black Turmeric */}
        <text x={xStart - 12} y={98} textAnchor="end" fontFamily="Source Sans 3, sans-serif" fontSize="13" fill="#252722" fontWeight="600">
          Black (KH-2 mean)
        </text>
        <text x={xStart - 12} y={114} textAnchor="end" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#77766E">
          19.85 t/ha
        </text>
        <rect x={xStart} y={82} width={blackW} height={30} fill="#795A3A" />
        <text
          x={xStart + blackW + 10}
          y={102}
          fontFamily="IBM Plex Mono, monospace"
          fontSize="12"
          fontWeight="600"
          fill="#795A3A"
        >
          8,031 kg (50.75%)
        </text>

        <text x={xStart + barWidth / 2} y={158} textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="9.5" fill="#77766E">
          Fresh rhizome benchmark (kg / acre)
        </text>
      </svg>
    </FigureFrame>
  );
};

export const DryRecoveryChart: React.FC = () => {
  const maxVal = 25;
  const xStart = 180;
  const barWidth = 420;
  const normalW = (18.5 / maxVal) * barWidth;
  const blackW = (20.42 / maxVal) * barWidth;

  return (
    <FigureFrame
      figNumber="Figure 2"
      title="Dry recovery percentage benchmark"
      unit="%"
      classification="Published research"
      interpretation="Black turmeric (KH-2 trial mean, 20.42%) records a 1.92 percentage-point advantage in dry recovery over normal turmeric (18.50%), equivalent to +10.38% relative recovery. Higher dry recovery alone does not offset lower fresh yield."
    >
      <svg
        viewBox="0 0 680 164"
        className="w-full h-auto"
        role="img"
        aria-label="Bar chart comparing dry recovery percentages: Normal turmeric 18.50% versus Black turmeric KH-2 20.42%."
      >
        {[0, 5, 10, 15, 20, 25].map((tick) => {
          const x = xStart + (tick / maxVal) * barWidth;
          return (
            <g key={tick}>
              <line x1={x} y1={18} x2={x} y2={122} stroke="#DCD8CD" strokeWidth="1" />
              <text
                x={x}
                y={142}
                textAnchor="middle"
                fontFamily="IBM Plex Mono, monospace"
                fontSize="10"
                fill="#77766E"
              >
                {tick}%
              </text>
            </g>
          );
        })}

        {/* Normal */}
        <text x={xStart - 12} y={53} textAnchor="end" fontFamily="Source Sans 3, sans-serif" fontSize="13" fill="#252722" fontWeight="600">
          Normal (Prathibha)
        </text>
        <rect x={xStart} y={34} width={normalW} height={30} fill="#244332" />
        <text x={xStart + normalW + 10} y={54} fontFamily="IBM Plex Mono, monospace" fontSize="12" fontWeight="600" fill="#173324">
          18.50%
        </text>

        {/* Black */}
        <text x={xStart - 12} y={101} textAnchor="end" fontFamily="Source Sans 3, sans-serif" fontSize="13" fill="#252722" fontWeight="600">
          Black (KH-2 mean)
        </text>
        <rect x={xStart} y={82} width={blackW} height={30} fill="#795A3A" />
        <text x={xStart + blackW + 10} y={102} fontFamily="IBM Plex Mono, monospace" fontSize="12" fontWeight="600" fill="#795A3A">
          20.42% (+1.92 pp)
        </text>

        <text x={xStart + barWidth / 2} y={158} textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="9.5" fill="#77766E">
          Dry weight as % of fresh rhizome weight
        </text>
      </svg>
    </FigureFrame>
  );
};

export const DryOutputChart: React.FC = () => {
  const maxVal = 3500;
  const xStart = 180;
  const barWidth = 420;
  const normalW = (2928 / maxVal) * barWidth;
  const blackW = (1640 / maxVal) * barWidth;

  return (
    <FigureFrame
      figNumber="Figure 3"
      title="Calculated dry rhizome output per acre"
      unit="kg/acre"
      classification="Calculated data (fresh × recovery)"
      interpretation="Despite a higher dry recovery rate, black turmeric produces 1,288 kg/acre less calculated dry output than normal turmeric (1,640 vs. 2,928 kg/acre, or 56.01% of normal)."
    >
      <svg
        viewBox="0 0 680 164"
        className="w-full h-auto"
        role="img"
        aria-label="Bar chart comparing calculated dry output: Normal turmeric 2,928 kg/acre versus Black turmeric KH-2 1,640 kg/acre."
      >
        {[0, 700, 1400, 2100, 2800, 3500].map((tick) => {
          const x = xStart + (tick / maxVal) * barWidth;
          return (
            <g key={tick}>
              <line x1={x} y1={18} x2={x} y2={122} stroke="#DCD8CD" strokeWidth="1" />
              <text
                x={x}
                y={142}
                textAnchor="middle"
                fontFamily="IBM Plex Mono, monospace"
                fontSize="10"
                fill="#77766E"
              >
                {tick.toLocaleString()}
              </text>
            </g>
          );
        })}

        <text x={xStart - 12} y={50} textAnchor="end" fontFamily="Source Sans 3, sans-serif" fontSize="13" fill="#252722" fontWeight="600">
          Normal (Prathibha)
        </text>
        <text x={xStart - 12} y={66} textAnchor="end" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#77766E">
          7.2372 t/ha
        </text>
        <rect x={xStart} y={34} width={normalW} height={30} fill="#244332" />
        <text x={xStart + normalW + 10} y={54} fontFamily="IBM Plex Mono, monospace" fontSize="12" fontWeight="600" fill="#173324">
          2,928 kg
        </text>

        <text x={xStart - 12} y={98} textAnchor="end" fontFamily="Source Sans 3, sans-serif" fontSize="13" fill="#252722" fontWeight="600">
          Black (KH-2 mean)
        </text>
        <text x={xStart - 12} y={114} textAnchor="end" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#77766E">
          4.0534 t/ha
        </text>
        <rect x={xStart} y={82} width={blackW} height={30} fill="#795A3A" />
        <text x={xStart + blackW + 10} y={102} fontFamily="IBM Plex Mono, monospace" fontSize="12" fontWeight="600" fill="#795A3A">
          1,640 kg (56.01%)
        </text>

        <text x={xStart + barWidth / 2} y={158} textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="9.5" fill="#77766E">
          Calculated dry output before grading / processing loss (kg / acre)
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
      val: 15826,
      note: '15,826 kg (~158 op. days)',
      color: '#4A6957',
    },
    {
      label: '1-acre black KH-2 benchmark',
      sub: 'Jor Lab KH-2 mean fresh eq.',
      val: 8031,
      note: '8,031 kg (~80 op. days)',
      color: '#795A3A',
    },
  ];

  return (
    <FigureFrame
      figNumber="Figure 6"
      title="Theoretical processing capacity vs. 1-acre fresh benchmark loads"
      unit="kg fresh / year"
      classification="Calculated illustrative comparison"
      interpretation="A theoretical 100 kg/day unit running 25 days/month for 12 months processes 30,000 kg of fresh rhizome annually. Operating days shown for 1-acre benchmark crops represent raw-material load only and do not reflect seasonality, downtime, curing, or confirmed buyer demand."
    >
      <svg
        viewBox="0 0 710 198"
        className="w-full h-auto"
        role="img"
        aria-label="Comparison bar chart of theoretical annual fresh input capacity (30,000 kg) against 1-acre normal turmeric (15,826 kg) and 1-acre black turmeric KH-2 (8,031 kg)."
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
  const maxDry = 32000;
  const xStart = 130;
  const barW = 480;

  const scales = [
    { acres: 1, normalDry: 2928, blackDry: 1640 },
    { acres: 2, normalDry: 5856, blackDry: 3280 },
    { acres: 10, normalDry: 29280, blackDry: 16400 },
  ];

  return (
    <FigureFrame
      figNumber="Figure 7"
      title="Illustrative benchmark dry output volume across commercial scales"
      unit="kg dry output (linear volume arithmetic)"
      classification="Calculated benchmark scaling · NOT profit forecast"
      interpretation="Bars depict pure arithmetic multiples of the 1-acre research benchmark dry outputs (2,928 kg normal; 1,640 kg black KH-2). Actual commercial yields and profit MUST NOT be assumed to increase linearly with acreage due to labour, drying capacity, working capital, and buyer saturation constraints."
    >
      <svg
        viewBox="0 0 690 225"
        className="w-full h-auto"
        role="img"
        aria-label="Grouped horizontal bar chart showing linear arithmetic scaling of benchmark dry output across 1, 2, and 10 acres: Normal 2,928, 5,856, and 29,280 kg; Black KH-2 1,640, 3,280, and 16,400 kg."
      >
        {[0, 8000, 16000, 24000, 32000].map((tick) => {
          const x = xStart + (tick / maxDry) * barW;
          return (
            <g key={tick}>
              <line x1={x} y1={24} x2={x} y2={178} stroke="#DCD8CD" strokeWidth="1" />
              <text x={x} y={196} textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#77766E">
                {(tick / 1000).toFixed(0)}t
              </text>
            </g>
          );
        })}

        {/* Legend */}
        <rect x={xStart} y={4} width={10} height={10} fill="#244332" />
        <text x={xStart + 15} y={13} fontFamily="Source Sans 3, sans-serif" fontSize="11.5" fill="#252722">
          Normal (Prathibha benchmark)
        </text>
        <rect x={xStart + 195} y={4} width={10} height={10} fill="#795A3A" />
        <text x={xStart + 210} y={13} fontFamily="Source Sans 3, sans-serif" fontSize="11.5" fill="#252722">
          Black KH-2 (trial mean benchmark)
        </text>

        {scales.map((s, idx) => {
          const yBase = 34 + idx * 50;
          const nw = Math.max(4, (s.normalDry / maxDry) * barW);
          const bw = Math.max(4, (s.blackDry / maxDry) * barW);
          return (
            <g key={s.acres}>
              <text
                x={xStart - 12}
                y={yBase + 20}
                textAnchor="end"
                fontFamily="IBM Plex Mono, monospace"
                fontSize="12"
                fontWeight="600"
                fill="#173324"
              >
                {s.acres} {s.acres === 1 ? 'acre' : 'acres'}
              </text>
              <rect x={xStart} y={yBase} width={nw} height={16} fill="#244332" />
              <text x={xStart + nw + 8} y={yBase + 12} fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#173324">
                {s.normalDry.toLocaleString()} kg
              </text>

              <rect x={xStart} y={yBase + 20} width={bw} height={16} fill="#795A3A" />
              <text x={xStart + bw + 8} y={yBase + 32} fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#795A3A">
                {s.blackDry.toLocaleString()} kg
              </text>
            </g>
          );
        })}

        <text x={xStart + barW / 2} y={216} textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="9.5" fill="#77766E">
          Arithmetic benchmark dry output (metric tonnes) — excludes grade loss &amp; scale bottlenecks
        </text>
      </svg>
    </FigureFrame>
  );
};

/**
 * Chapter 18: Unitless Revenue-Parity Ratio Chart (No invented INR prices)
 */
export const BreakEvenParityChart: React.FC = () => {
  return (
    <FigureFrame
      figNumber="Figure 8"
      title="Gross revenue parity ratio (dry output basis)"
      unit="index ratio (Normal = 1.00×)"
      classification="Calculated mathematical identity"
      interpretation="To generate the same gross revenue per acre at research benchmark dry outputs (before cost differences, quality grade, or moisture variations), black turmeric requires a realized selling price of 1.785× the normal turmeric realized price (+78.54%)."
    >
      <svg
        viewBox="0 0 680 185"
        className="w-full h-auto"
        role="img"
        aria-label="Chart illustrating revenue parity index: at 1.00x normal price, normal dry output (2,928 kg) achieves 100% parity while black KH-2 dry output (1,640 kg) yields 56.01% parity. Black KH-2 requires 1.7854x normal price to reach 100% gross revenue parity."
      >
        {/* Reference axis */}
        <line x1={90} y1={138} x2={610} y2={138} stroke="#252722" strokeWidth="1" />
        <line x1={90} y1={32} x2={90} y2={138} stroke="#252722" strokeWidth="1" />

        {/* Horizontal dashed line at 100% parity */}
        <line x1={90} y1={52} x2={610} y2={52} stroke="#244332" strokeWidth="1" strokeDasharray="4 4" />
        <text x={82} y={56} textAnchor="end" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#244332">
          1.00× rev
        </text>
        <text x={82} y={142} textAnchor="end" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#77766E">
          0.00×
        </text>

        {/* Normal line (flat reference 1.00x) */}
        <line x1={90} y1={52} x2={560} y2={52} stroke="#244332" strokeWidth="2.2" />

        {/* Black revenue curve as price multiplier increases from 1.0x to 2.0x */}
        {/* x = 90 + (m - 1.0) * 470, y = 138 - (m * 1640/2928) * 86 */}
        <line
          x1={90}
          y1={138 - 0.5601 * 86}
          x2={560}
          y2={138 - 1.1202 * 86}
          stroke="#795A3A"
          strokeWidth="2.2"
        />

        {/* Intersection point at m = 1.7854 */}
        <circle cx={90 + 0.7854 * 470} cy={52} r={5} fill="#795A3A" stroke="#F8F7F1" strokeWidth="1.5" />
        <line x1={90 + 0.7854 * 470} y1={52} x2={90 + 0.7854 * 470} y2={138} stroke="#795A3A" strokeWidth="1" strokeDasharray="3 3" />

        {/* Start point marker at 1.0x */}
        <circle cx={90} cy={138 - 0.5601 * 86} r={4} fill="#795A3A" />
        <text x={100} y={138 - 0.5601 * 86 + 14} fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#795A3A">
          At 1.00× price → 56.0% of normal revenue
        </text>

        {/* Break-even annotation */}
        <text x={90 + 0.7854 * 470} y={36} textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="11" fontWeight="600" fill="#795A3A">
          Parity: 1.785× (+78.54%)
        </text>

        {/* X ticks */}
        {[1.0, 1.25, 1.5, 1.75, 2.0].map((m) => {
          const x = 90 + (m - 1.0) * 470;
          return (
            <text key={m} x={x} y={155} textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#77766E">
              {m.toFixed(2)}×
            </text>
          );
        })}
        <text x={325} y={174} textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="9.5" fill="#77766E">
          Black turmeric dry price relative to normal turmeric realized dry price (unitless ratio)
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
          EXPERIMENTAL GROW BAG (70 / 30 MIX)
        </text>
        {/* Base tray */}
        <line x1="25" y1="162" x2="275" y2="162" stroke="#252722" strokeWidth="1.2" />
        {/* Bag body */}
        <rect x="85" y="76" width="130" height="82" fill="#EAE4D7" stroke="#252722" strokeWidth="1.3" />
        {/* Substrate hatch */}
        <rect x="87" y="84" width="126" height="72" fill="#795A3A" fillOpacity="0.16" />
        {/* Perlite speckles */}
        {[
          [102, 98], [130, 108], [164, 96], [192, 114], [116, 134], [150, 126],
          [180, 140], [96, 142], [142, 146], [172, 108], [198, 132], [120, 92],
        ].map(([cx, cy], idx) => (
          <circle key={idx} cx={cx} cy={cy} r={2.2} fill="#F8F7F1" stroke="#77766E" strokeWidth="0.6" />
        ))}
        {/* Plant */}
        <path d="M 150 82 C 144 58, 130 44, 118 36 M 150 82 C 156 58, 168 44, 180 36" stroke="#244332" strokeWidth="1.6" fill="none" />
        {/* Drip line */}
        <line x1="30" y1="68" x2="142" y2="68" stroke="#5B6E7D" strokeWidth="1.4" />
        <line x1="142" y1="68" x2="142" y2="82" stroke="#5B6E7D" strokeWidth="1.2" />
        <text x="30" y="61" fontFamily="IBM Plex Mono, monospace" fontSize="8.5" fill="#5B6E7D">
          Irrigation EC
        </text>
        {/* Drain runoff note */}
        <line x1="215" y1="150" x2="255" y2="150" stroke="#5B6E7D" strokeWidth="1.2" />
        <text x="220" y="143" fontFamily="IBM Plex Mono, monospace" fontSize="8.5" fill="#5B6E7D">
          Runoff EC
        </text>
        {/* Substrate callout */}
        <text x="150" y="178" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="9" fill="#5B5B53">
          70% Cocopeat · 30% Perlite · Monitor pH/EC
        </text>
      </g>
    </svg>
  </FigureFrame>
);

/**
 * Chapter 21: One-Acre Spacing Grid Schematic
 */
export const SpacingGridDiagram: React.FC = () => (
  <FigureFrame
    figNumber="Diagram B"
    title="One-acre geometric spacing layout (60 cm × 60 cm)"
    unit="4,046.86 m²"
    classification="Calculated theoretical density"
    interpretation="Dividing 4,046.86 m² by 0.36 m² (0.60 m × 0.60 m) yields 11,241 theoretical positions. Shaded perimeter and service corridors illustrate why actual field plant count is always lower after reserving pathways, borders, and drainage channels."
  >
    <svg
      viewBox="0 0 680 185"
      className="w-full h-auto"
      role="img"
      aria-label="Schematic grid showing 60 cm by 60 cm theoretical planting positions inside a 1-acre area (4,046.86 square metres), deducting illustrative border, drainage, and pathway allowances."
    >
      {/* Left: Representative magnified 60x60 cell */}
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

      {/* Right: Conceptual Acre Allocation with Pathways & Drainage */}
      <g transform="translate(195, 22)">
        <rect x="0" y="0" width="460" height="130" fill="#E8E3D5" stroke="#252722" strokeWidth="1.2" />
        {/* Field planting blocks */}
        <rect x="14" y="14" width="130" height="44" fill="#244332" fillOpacity="0.16" stroke="#244332" strokeWidth="1" />
        <rect x="165" y="14" width="130" height="44" fill="#244332" fillOpacity="0.16" stroke="#244332" strokeWidth="1" />
        <rect x="316" y="14" width="130" height="44" fill="#244332" fillOpacity="0.16" stroke="#244332" strokeWidth="1" />
        <rect x="14" y="72" width="130" height="44" fill="#244332" fillOpacity="0.16" stroke="#244332" strokeWidth="1" />
        <rect x="165" y="72" width="130" height="44" fill="#244332" fillOpacity="0.16" stroke="#244332" strokeWidth="1" />
        <rect x="316" y="72" width="130" height="44" fill="#244332" fillOpacity="0.16" stroke="#244332" strokeWidth="1" />

        <text x="79" y="40" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="9" fill="#173324">Planting block</text>
        <text x="230" y="40" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="9" fill="#173324">Planting block</text>
        <text x="381" y="40" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="9" fill="#173324">Planting block</text>
        <text x="230" y="68" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="8.5" fill="#795A3A">
          Service pathway &amp; drainage corridor (deducted from net count)
        </text>
        <text x="230" y="98" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="9" fill="#173324">
          4,046.86 m² ÷ (0.60 × 0.60) = 11,241 theoretical positions
        </text>
        <text x="230" y="148" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="9.5" fill="#77766E">
          Illustrative field zoning (not exact plot dimensions or measured layout)
        </text>
      </g>
    </svg>
  </FigureFrame>
);
