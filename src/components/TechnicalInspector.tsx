import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  FTTH_ELEMENTS,
  ORDERED_WALKTHROUGH_IDS,
  SelectionId,
} from '../data/ftthData';

interface TechnicalInspectorProps {
  selectedId: SelectionId;
  onSelect: (id: SelectionId) => void;
}

export default function TechnicalInspector({
  selectedId,
  onSelect,
}: TechnicalInspectorProps) {
  const detail = FTTH_ELEMENTS[selectedId] ?? FTTH_ELEMENTS.olt;
  const currentIndex = ORDERED_WALKTHROUGH_IDS.indexOf(detail.id);
  const safeIndex = currentIndex === -1 ? 0 : currentIndex;

  const handlePrev = () => {
    const prevIdx =
      (safeIndex - 1 + ORDERED_WALKTHROUGH_IDS.length) % ORDERED_WALKTHROUGH_IDS.length;
    onSelect(ORDERED_WALKTHROUGH_IDS[prevIdx]);
  };

  const handleNext = () => {
    const nextIdx = (safeIndex + 1) % ORDERED_WALKTHROUGH_IDS.length;
    onSelect(ORDERED_WALKTHROUGH_IDS[nextIdx]);
  };

  return (
    <aside
      aria-label="Inspektor teknis komponen FTTH"
      className="flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6"
    >
      <div>
        {/* Clean unboxed metadata header */}
        <div className="flex items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-mono font-semibold text-sky-700 dark:text-sky-400">
              {detail.code}
            </span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{detail.zone}</span>
          </div>
          <span className="font-mono tabular-nums shrink-0">
            {String(detail.order).padStart(2, '0')} / 10
          </span>
        </div>

        <h3 className="mt-2 text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          {detail.name}
        </h3>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          {detail.fullName}
        </p>

        <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {detail.summary}
        </p>

        {/* Optical Role */}
        <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800">
          <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-200">
            Mekanisme Alur Cahaya
          </h4>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {detail.opticalRole}
          </p>
        </div>

        {/* Attenuation Note */}
        <div className="mt-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 px-3.5 py-2.5">
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Karakteristik Redaman Optik
          </div>
          <div className="mt-0.5 text-xs font-mono text-slate-800 dark:text-slate-200 tabular-nums">
            {detail.attenuationNote}
          </div>
        </div>

        {/* Specs Table */}
        <dl className="mt-5 divide-y divide-slate-100 dark:divide-slate-800 border-t border-b border-slate-100 dark:border-slate-800">
          {detail.specs.map((row) => (
            <div
              key={row.label}
              className="flex items-baseline justify-between gap-4 py-2.5 text-xs"
            >
              <dt className="text-slate-500 dark:text-slate-400 shrink-0">
                {row.label}
              </dt>
              <dd className="font-mono text-right text-slate-800 dark:text-slate-200 tabular-nums">
                {row.value}
              </dd>
            </div>
          ))}
        </dl>

        {/* Key Technical Notes */}
        <ul className="mt-4 space-y-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          {detail.highlights.map((item) => (
            <li key={item} className="flex items-start gap-2">
              <span
                aria-hidden="true"
                className="mt-1.5 w-1 h-1 rounded-full bg-sky-600 dark:bg-sky-400 shrink-0"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Stepper Controls */}
      <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={handlePrev}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          <span>Sebelumnya</span>
        </button>
        <button
          type="button"
          onClick={handleNext}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 hover:bg-slate-800 dark:hover:bg-sky-400 transition-colors whitespace-nowrap shrink-0"
        >
          <span>Komponen Berikutnya</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </aside>
  );
}
