import { CheckCircle2, AlertTriangle, AlertCircle } from 'lucide-react';
import { CurrencyCode } from '../../types';
import { formatMoney } from '../../core/data/presets';

interface KpiStripProps {
  bestStoreName: string;
  bestTotalPhp: number;
  baselineBestTotalPhp: number;
  hasWhatIfChanges: boolean;
  maxSavingsPhp: number;
  budgetCapPhp: number;
  currency: CurrencyCode;
  planStatusText: string;
  planStatusTone: 'good' | 'warn' | 'bad';
  itemCount: number;
}

export function KpiStrip({
  bestStoreName,
  bestTotalPhp,
  baselineBestTotalPhp,
  hasWhatIfChanges,
  maxSavingsPhp,
  budgetCapPhp,
  currency,
  planStatusText,
  planStatusTone,
  itemCount,
}: KpiStripProps) {
  const remainingPhp = budgetCapPhp - bestTotalPhp;
  const utilization = budgetCapPhp > 0 ? bestTotalPhp / budgetCapPhp : 0;

  const budgetState: 'good' | 'warn' | 'bad' =
    remainingPhp < -0.01 ? 'bad' : utilization >= 0.88 ? 'warn' : 'good';

  const budgetBg =
    budgetState === 'bad'
      ? 'bg-[#FFD9E2] border-[#F0A3B7] text-[#8A1F3A]'
      : budgetState === 'warn'
        ? 'bg-[#FFE9A0] border-[#E8C95C] text-[#6B4E00]'
        : 'bg-[#D3F2E0] border-[#8FD3AE] text-[#1B5E3A]';

  const budgetLabel =
    budgetState === 'bad'
      ? 'Over budget'
      : budgetState === 'warn'
        ? 'Near limit'
        : 'Under budget';

  const statusBg =
    planStatusTone === 'bad'
      ? 'bg-[#FFD9E2] border-[#F0A3B7] text-[#8A1F3A]'
      : planStatusTone === 'warn'
        ? 'bg-[#FFE9A0] border-[#E8C95C] text-[#6B4E00]'
        : 'bg-[#E6DEFF] border-[#B3A2EE] text-[#26324A]';

  const StatusIcon =
    planStatusTone === 'bad'
      ? AlertCircle
      : planStatusTone === 'warn'
        ? AlertTriangle
        : CheckCircle2;

  return (
    <section
      aria-label="Shopping summary"
      className="grid grid-cols-2 lg:grid-cols-4 gap-3"
    >
      {/* 1. Total Cost */}
      <div className="rounded-[20px] border-2 border-[#8FB4EE] border-b-4 bg-white p-4">
        <p className="text-xs font-extrabold text-[#55637F]">Total Cost</p>
        <div className="mt-1 flex flex-wrap items-baseline gap-2">
          <span className="pabili-price-tag text-xl tabular-nums">
            {formatMoney(bestTotalPhp, currency)}
          </span>
          {hasWhatIfChanges && Math.abs(bestTotalPhp - baselineBestTotalPhp) > 0.5 && (
            <span className="font-mono text-xs text-[#55637F] line-through tabular-nums">
              {formatMoney(baselineBestTotalPhp, currency)}
            </span>
          )}
        </div>
        <p className="mt-1.5 text-xs font-bold text-[#55637F] tabular-nums">
          {itemCount} {itemCount === 1 ? 'item' : 'items'} · limit {formatMoney(budgetCapPhp, currency)}
        </p>
      </div>

      {/* 2. Budget Left */}
      <div className={`rounded-[20px] border-2 border-b-4 p-4 ${budgetBg}`}>
        <p className="text-xs font-extrabold opacity-85">Budget Left</p>
        <p className="mt-1 font-display text-2xl font-extrabold leading-tight tabular-nums">
          {remainingPhp < -0.01 ? '-' : ''}
          {formatMoney(Math.abs(remainingPhp), currency)}
        </p>
        <p className="mt-1 text-xs font-extrabold">
          {budgetLabel} · {Math.min(999, Math.round(utilization * 100))}%
        </p>
      </div>

      {/* 3. Best Store */}
      <div className="rounded-[20px] border-2 border-[#8FD3AE] border-b-4 bg-white p-4">
        <p className="text-xs font-extrabold text-[#55637F]">Best Store</p>
        <p className="mt-1 font-display text-xl font-extrabold text-[#26324A] truncate leading-tight">
          {bestStoreName}
        </p>
        <p className="mt-1 text-xs font-extrabold text-[#1B5E3A] tabular-nums">
          Saves {formatMoney(maxSavingsPhp, currency)} vs highest
        </p>
      </div>

      {/* 4. Plan Status */}
      <div className={`rounded-[20px] border-2 border-b-4 p-4 ${statusBg}`}>
        <p className="text-xs font-extrabold opacity-85">Plan Status</p>
        <div className="mt-1.5 flex items-center gap-1.5">
          <StatusIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="font-display text-base font-extrabold leading-tight">
            {planStatusText}
          </span>
        </div>
        <p className="mt-1 text-xs font-bold opacity-80">
          Updates automatically
        </p>
      </div>
    </section>
  );
}
