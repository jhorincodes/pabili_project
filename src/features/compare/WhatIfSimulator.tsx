import { RotateCcw, Sigma } from 'lucide-react';
import { CATEGORIES, Category, CurrencyCode, Store } from '../../types';
import { CATEGORY_EMOJI, CATEGORY_LABELS, formatMoney } from '../../core/data/presets';

interface WhatIfSimulatorProps {
  stores: Store[];
  categoryAdjustments: Record<Category, number>;
  baselineTotals: number[];
  adjustedTotals: number[];
  currency: CurrencyCode;
  onChangeAdjustment: (category: Category, percent: number) => void;
  onApplyPreset: (adjustments: Partial<Record<Category, number>>) => void;
  onResetAdjustments: () => void;
  onOpenMath: () => void;
}

export function WhatIfSimulator({
  stores,
  categoryAdjustments,
  baselineTotals,
  adjustedTotals,
  currency,
  onChangeAdjustment,
  onApplyPreset,
  onResetAdjustments,
  onOpenMath,
}: WhatIfSimulatorProps) {
  const hasChanges = CATEGORIES.some((cat) => categoryAdjustments[cat] !== 0);

  return (
    <section
      aria-label="What-if price simulator"
      className="pabili-card overflow-hidden flex flex-col h-full"
    >
      {/* Header */}
      <div className="flex flex-col gap-2.5 border-b-2 border-[#D9E4F2] bg-[#FFE9A0]/45 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <h2 className="font-display text-xl font-extrabold text-[#3F5FA8]">
            What-If Price Simulator
          </h2>
          <p className="text-xs font-semibold text-[#55637F]">
            Test promos or price increases before you head to the store.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {hasChanges && (
            <button
              type="button"
              onClick={onResetAdjustments}
              className="pabili-btn pabili-btn-pink px-2.5 py-1 text-[11px] whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
          <button
            type="button"
            onClick={onOpenMath}
            className="pabili-btn pabili-btn-white px-2.5 py-1 text-[11px] whitespace-nowrap cursor-pointer"
          >
            <Sigma className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Matrix D</span>
          </button>
        </div>
      </div>

      <div className="p-4 sm:p-6 space-y-5 flex-1 flex flex-col justify-between">
        {/* Quick Scenario Buttons */}
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => onApplyPreset({ Produce: 10 })}
            className="pabili-btn pabili-btn-white px-2.5 py-1 text-[11px] whitespace-nowrap cursor-pointer"
          >
            Produce +10%
          </button>
          <button
            type="button"
            onClick={() => onApplyPreset({ Pantry: -15 })}
            className="pabili-btn pabili-btn-mint px-2.5 py-1 text-[11px] whitespace-nowrap cursor-pointer"
          >
            Pantry Sale -15%
          </button>
          <button
            type="button"
            onClick={() => onApplyPreset({ Protein: 12, Produce: 8 })}
            className="pabili-btn pabili-btn-pink px-2.5 py-1 text-[11px] whitespace-nowrap cursor-pointer"
          >
            Inflation Spike
          </button>
          <button
            type="button"
            onClick={() =>
              onApplyPreset({ Produce: -10, Protein: -10, Pantry: -10, Household: -10 })
            }
            className="pabili-btn pabili-btn-lav px-2.5 py-1 text-[11px] whitespace-nowrap cursor-pointer"
          >
            Payday Sale -10%
          </button>
        </div>

        {/* Sliders */}
        <div className="space-y-3.5">
          {CATEGORIES.map((cat) => {
            const pct = categoryAdjustments[cat] ?? 0;
            const badgeCls =
              pct < 0
                ? 'bg-[#D3F2E0] text-[#1B5E3A]'
                : pct > 0
                  ? 'bg-[#FFE9A0] text-[#6B4E00]'
                  : 'bg-[#E6EEF9] text-[#55637F]';
            return (
              <div key={cat} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-extrabold text-[#26324A]">
                    {CATEGORY_EMOJI[cat]} {CATEGORY_LABELS[cat]}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[11px] font-bold tabular-nums ${badgeCls}`}
                  >
                    {pct > 0 ? `+${pct}%` : `${pct}%`}
                  </span>
                </div>
                <input
                  type="range"
                  className="cm-slider w-full"
                  min={-30}
                  max={30}
                  step={1}
                  value={pct}
                  onChange={(e) => onChangeAdjustment(cat, Number(e.target.value))}
                  aria-label={`Price adjustment for ${CATEGORY_LABELS[cat]}`}
                />
              </div>
            );
          })}
        </div>

        {/* Before / After Totals */}
        <div className="border-t-2 border-[#D9E4F2] pt-4">
          <div className="grid grid-cols-3 gap-2 text-[11px] font-extrabold text-[#55637F] mb-2 px-1">
            <span>Store</span>
            <span className="text-right">Before → After</span>
            <span className="text-right">Change</span>
          </div>
          <div className="divide-y divide-[#D9E4F2]">
            {stores.map((store, sIdx) => {
              const before = baselineTotals[sIdx] ?? 0;
              const after = adjustedTotals[sIdx] ?? 0;
              const delta = after - before;
              const deltaColor =
                delta < -0.5
                  ? 'text-[#1B5E3A]'
                  : delta > 0.5
                    ? 'text-[#8A1F3A]'
                    : 'text-[#55637F]';

              return (
                <div
                  key={store.id}
                  className="grid grid-cols-3 items-center gap-2 py-2 px-1 text-xs"
                >
                  <span className="font-extrabold text-[#26324A] truncate">{store.shortName}</span>
                  <span className="text-right font-mono tabular-nums text-[#55637F] whitespace-nowrap">
                    <span>{formatMoney(before, currency)}</span>
                    {' → '}
                    <span className="font-bold text-[#26324A]">
                      {formatMoney(after, currency)}
                    </span>
                  </span>
                  <span className={`text-right font-mono font-bold tabular-nums ${deltaColor}`}>
                    {Math.abs(delta) < 0.5
                      ? '—'
                      : `${delta > 0 ? '+' : ''}${formatMoney(delta, currency)}`}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
