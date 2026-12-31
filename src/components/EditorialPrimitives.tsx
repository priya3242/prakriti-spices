import React from 'react';
import { ChapterMeta } from '../data/reportData';

interface ChapterHeaderProps {
  meta: ChapterMeta;
  summary?: string;
  compact?: boolean;
}

export const ChapterHeader: React.FC<ChapterHeaderProps> = ({ meta, summary, compact = false }) => {
  const numStr = String(meta.number).padStart(2, '0');
  return (
    <header className={compact ? 'mb-6' : 'mb-10'}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-numeric tracking-wide text-[#77766E] mb-3">
        <span>Chapter {numStr}</span>
        <span aria-hidden="true">·</span>
        <span>{meta.evidenceLabel}</span>
        <span aria-hidden="true" className="hidden sm:inline">·</span>
        <span className="hidden sm:inline">Ref: {meta.sourceKeys[0]}</span>
      </div>
      <div className="flex items-baseline gap-4 border-b border-[#DCD8CD] pb-4">
        <span
          aria-hidden="true"
          className="font-numeric text-sm font-medium text-[#795A3A] shrink-0"
        >
          {numStr}
        </span>
        <h2 className="font-editorial text-[1.75rem] sm:text-[2.15rem] lg:text-[2.45rem] leading-[1.18] font-normal text-[#173324] text-balance">
          {meta.title}
        </h2>
      </div>
      {summary && (
        <p className="mt-4 text-[17px] leading-[1.65] text-[#454740] reading-measure">
          {summary}
        </p>
      )}
    </header>
  );
};

interface EditorialNoteProps {
  label?: string;
  children: React.ReactNode;
  tone?: 'neutral' | 'caution';
}

export const EditorialNote: React.FC<EditorialNoteProps> = ({
  label = 'Editorial Note',
  children,
  tone = 'neutral',
}) => {
  const borderClass = tone === 'caution' ? 'border-[#C9B9A6]' : 'border-[#DCD8CD]';
  const labelColor = tone === 'caution' ? 'text-[#795A3A]' : 'text-[#244332]';
  return (
    <aside
      className={`avoid-break my-6 border ${borderClass} bg-[#F1EDE2]/75 px-5 py-4 print-subtle-bg`}
    >
      <p className={`text-[11px] font-numeric font-medium tracking-wider mb-1.5 ${labelColor}`}>
        {label}
      </p>
      <div className="text-[15px] leading-[1.6] text-[#32342E]">{children}</div>
    </aside>
  );
};

interface DataTableProps {
  caption?: string;
  headers: { label: string; align?: 'left' | 'right' }[];
  rows: (React.ReactNode)[][];
  footnote?: string;
}

export const ResearchTable: React.FC<DataTableProps> = ({ caption, headers, rows, footnote }) => {
  return (
    <figure className="avoid-break my-6">
      {caption && (
        <figcaption className="text-[12px] font-numeric tracking-wide text-[#77766E] mb-2.5">
          {caption}
        </figcaption>
      )}
      <div className="table-scroll border-t border-b border-[#252722]/25">
        <table className="w-full text-left border-collapse text-[14px] sm:text-[15px]">
          <thead>
            <tr className="border-b border-[#DCD8CD] bg-[#F1EDE2]/60 print-subtle-bg">
              {headers.map((h, idx) => (
                <th
                  key={idx}
                  scope="col"
                  className={`py-3 px-3.5 font-sans font-semibold text-[12px] tracking-wide text-[#173324] ${
                    h.align === 'right' ? 'text-right' : 'text-left'
                  }`}
                >
                  {h.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rIdx) => (
              <tr
                key={rIdx}
                className="border-b border-[#DCD8CD]/80 last:border-b-0 align-top hover:bg-[#F1EDE2]/35 transition-colors"
              >
                {row.map((cell, cIdx) => {
                  const isRight = headers[cIdx]?.align === 'right';
                  return (
                    <td
                      key={cIdx}
                      className={`py-3 px-3.5 leading-[1.5] text-[#252722] ${
                        isRight ? 'text-right font-numeric whitespace-nowrap' : 'text-left'
                      }`}
                    >
                      {cell}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {footnote && (
        <p className="mt-2 text-[12px] leading-[1.5] text-[#77766E]">{footnote}</p>
      )}
    </figure>
  );
};

interface HairlineListProps {
  title?: string;
  items: string[];
  columns?: 1 | 2;
  ordered?: boolean;
}

export const HairlineList: React.FC<HairlineListProps> = ({
  title,
  items,
  columns = 1,
  ordered = false,
}) => {
  const gridClass = columns === 2 ? 'sm:grid-cols-2 gap-x-8' : 'grid-cols-1';
  return (
    <div className="my-4">
      {title && (
        <h3 className="text-[13px] font-sans font-semibold tracking-wide text-[#173324] mb-2">
          {title}
        </h3>
      )}
      <ol className={`grid ${gridClass}`}>
        {items.map((item, idx) => (
          <li
            key={idx}
            className="flex items-baseline gap-3 py-2 border-b border-[#DCD8CD]/80 text-[15px] leading-[1.55] text-[#252722]"
          >
            <span className="font-numeric text-[11px] text-[#77766E] shrink-0 w-5">
              {ordered ? String(idx + 1).padStart(2, '0') : '—'}
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ol>
    </div>
  );
};

interface KeyFigureProps {
  label: string;
  value: string;
  unit?: string;
  detail?: string;
  accent?: 'forest' | 'earth' | 'ink';
}

export const KeyFigure: React.FC<KeyFigureProps> = ({
  label,
  value,
  unit,
  detail,
  accent = 'forest',
}) => {
  const valueColor =
    accent === 'earth'
      ? 'text-[#795A3A]'
      : accent === 'ink'
      ? 'text-[#252722]'
      : 'text-[#173324]';
  return (
    <div className="avoid-break border-t border-[#DCD8CD] pt-3.5 pb-2">
      <p className="text-[12px] font-sans text-[#77766E] leading-[1.35]">{label}</p>
      <p className={`mt-1 font-numeric text-[1.75rem] sm:text-[2rem] leading-none font-medium ${valueColor}`}>
        {value}
        {unit && <span className="ml-1.5 text-[13px] font-normal text-[#77766E]">{unit}</span>}
      </p>
      {detail && (
        <p className="mt-1.5 text-[12px] leading-[1.45] text-[#5B5B53]">{detail}</p>
      )}
    </div>
  );
};

interface PartDividerProps {
  partLabel: string;
  description: string;
}

export const PartDivider: React.FC<PartDividerProps> = ({ partLabel, description }) => (
  <div className="print-major-break pt-16 pb-4 border-b border-[#173324]/30 mb-2">
    <p className="font-numeric text-[11px] tracking-widest text-[#795A3A] mb-2">
      {partLabel}
    </p>
    <p className="text-[15px] text-[#5B5B53] max-w-2xl">{description}</p>
  </div>
);
