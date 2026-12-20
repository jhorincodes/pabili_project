import { useState } from 'react';
import { ArrowLeftRight, CheckCircle2, ArrowRight, Sigma } from 'lucide-react';
import { CurrencyCode, GroceryItem, Store } from '../../types';
import { formatMoney } from '../../core/data/presets';
import { computeItemSwapDelta, transpose } from '../../core/math/linearAlgebra.js';

interface StoreComparisonProps {
  stores: Store[];
  items: GroceryItem[];
  adjustedPrices: number[][];
  totals: number[];
  cheapestIndex: number;
  maxSavingsPhp: number;
  budgetCapPhp: number;
  currency: CurrencyCode;
  matrixView: 'store-item' | 'item-store';
  onChangeMatrixView: (view: 'store-item' | 'item-store') => void;
  onOpenMath: () => void;
  expanded?: boolean;
}

export function StoreComparison({
  stores,
  items,
  adjustedPrices,
  totals,
  cheapestIndex,
  maxSavingsPhp,
  budgetCapPhp,
  currency,
  matrixView,
  onChangeMatrixView,
  onOpenMath,
  expanded = false,
}: StoreComparisonProps) {
  const [swapItemIdx, setSwapItemIdx] = useState(0);
  const [swapFromIdx, setSwapFromIdx] = useState(0);
  const [swapToIdx, setSwapToIdx] = useState(stores.length > 2 ? 2 : 0);

  const safeItemIdx = Math.min(swapItemIdx, Math.max(0, items.length - 1));
  const maxBarRef = Math.max(...totals, budgetCapPhp, 1) * 1.06;

  const transposedPrices = items.length > 0 ? transpose(adjustedPrices) : [];
  const quantities = items.map((i) => i.quantity);

  const swapResult =
    items.length > 0 && stores.length >= 2
      ? computeItemSwapDelta(adjustedPrices, quantities, safeItemIdx, swapFromIdx, swapToIdx)
      : null;

  return (
    <section
      aria-label="Store comparison"
      className="pabili-card overflow-hidden"
    >
      {/* Header */}
      <div className="flex flex-col gap-3 border-b-2 border-[#D9E4F2] bg-[#D3F2E0]/45 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <h2 className="font-display text-xl font-extrabold text-[#3F5FA8]">
            Compare Stores
          </h2>
          <p className="text-xs font-semibold text-[#55637F]">
            The same basket priced across every store, side by side.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenMath}
          className="pabili-btn pabili-btn-white px-3 py-1.5 text-xs whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Sigma className="h-3.5 w-3.5" aria-hidden="true" />
          <span>View C = PQ</span>
        </button>
      </div>

      <div className="p-4 sm:p-6 space-y-6">
        {/* Store Comparison Bars */}
        <div className="space-y-3">
          {stores.map((store, sIdx) => {
            const total = totals[sIdx] ?? 0;
            const isCheapest = sIdx === cheapestIndex;
            const isOver = total > budgetCapPhp + 0.01;
            const pctWidth = Math.min(100, Math.round((total / maxBarRef) * 100));
            const capLinePct = Math.min(98, Math.round((budgetCapPhp / maxBarRef) * 100));
            const diffVsBest = total - (totals[cheapestIndex] ?? 0);

            return (
              <div
                key={store.id}
                className={`rounded-2xl border-2 p-3 transition-colors ${
                  isCheapest
                    ? 'border-[#8FD3AE] bg-[#D3F2E0]/45'
                    : isOver
                      ? 'border-[#F0A3B7] bg-[#FFD9E2]/30'
                      : 'border-[#D9E4F2] bg-[#F3F8FF]/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs mb-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-display text-base font-extrabold text-[#26324A] truncate">
                      {store.name}
                    </span>
                    {isCheapest && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#8FD3AE] bg-[#D3F2E0] px-2 py-0.5 text-[10px] font-extrabold text-[#1B5E3A] whitespace-nowrap shrink-0">
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                        Best Price
                      </span>
                    )}
                  </div>
                  <div className="flex items-baseline gap-2 shrink-0 tabular-nums">
                    <span className="pabili-price-tag text-sm">
                      {formatMoney(total, currency)}
                    </span>
                    {!isCheapest && diffVsBest > 0.5 && (
                      <span className="font-mono text-[11px] font-bold text-[#55637F]">
                        +{formatMoney(diffVsBest, currency)}
                      </span>
                    )}
                  </div>
                </div>

                {/* Progress Bar with Budget Cap Marker */}
                <div className="relative h-3 w-full rounded-full bg-white border border-[#D9E4F2] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-200 ${
                      isCheapest
                        ? 'bg-[#5CB987]'
                        : isOver
                          ? 'bg-[#E87A96]'
                          : 'bg-[#8FB4EE]'
                    }`}
                    style={{ width: `${pctWidth}%` }}
                  />
                  <div
                    title={`Budget limit: ${formatMoney(budgetCapPhp, currency)}`}
                    className="absolute top-0 bottom-0 w-0.5 bg-[#26324A]/60"
                    style={{ left: `${capLinePct}%` }}
                  />
                </div>
              </div>
            );
          })}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs font-bold text-[#55637F]">
            <span>
              The vertical line marks your budget cap ({formatMoney(budgetCapPhp, currency)})
            </span>
            <span className="text-[#1B5E3A] tabular-nums">
              Save {formatMoney(maxSavingsPhp, currency)} at {stores[cheapestIndex]?.shortName}
            </span>
          </div>
        </div>

        {/* Transpose View Toggle */}
        <div className="border-t-2 border-[#D9E4F2] pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <div>
              <h3 className="font-display text-base font-extrabold text-[#3F5FA8]">
                Price Table Layout
              </h3>
              <p className="text-xs font-semibold text-[#55637F]">
                Flip rows and columns (transpose) to compare prices easily.
              </p>
            </div>
            <div className="inline-flex items-center gap-1 rounded-[14px] bg-[#E6EEF9] p-1">
              <button
                type="button"
                onClick={() => onChangeMatrixView('store-item')}
                className={`rounded-[10px] px-3 py-1.5 font-display text-xs font-extrabold whitespace-nowrap cursor-pointer transition-colors ${
                  matrixView === 'store-item'
                    ? 'bg-[#CFE3FF] text-[#26324A] shadow-[inset_0_0_0_2px_#8FB4EE]'
                    : 'text-[#55637F] hover:text-[#26324A]'
                }`}
              >
                Store vs. Item
              </button>
              <button
                type="button"
                onClick={() => onChangeMatrixView('item-store')}
                className={`inline-flex items-center gap-1 rounded-[10px] px-3 py-1.5 font-display text-xs font-extrabold whitespace-nowrap cursor-pointer transition-colors ${
                  matrixView === 'item-store'
                    ? 'bg-[#E6DEFF] text-[#26324A] shadow-[inset_0_0_0_2px_#B3A2EE]'
                    : 'text-[#55637F] hover:text-[#26324A]'
                }`}
              >
                <ArrowLeftRight className="h-3 w-3" aria-hidden="true" />
                <span>Item vs. Store</span>
              </button>
            </div>
          </div>

          {items.length > 0 && (
            <div className="overflow-x-auto rounded-2xl border-2 border-[#D9E4F2]">
              {matrixView === 'store-item' ? (
                <table className="w-full border-collapse text-xs">
                  <thead>
                    <tr className="border-b-2 border-[#D9E4F2] bg-[#F3F8FF] text-[11px] font-extrabold text-[#55637F]">
                      <th className="py-2.5 pl-3 pr-2 text-left whitespace-nowrap sticky left-0 bg-[#F3F8FF]">
                        Store
                      </th>
                      {items.map((item) => (
                        <th
                          key={item.id}
                          className="py-2.5 px-2 text-right whitespace-nowrap max-w-[96px] truncate"
                          title={item.name}
                        >
                          {item.name.split(' ')[0]}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D9E4F2]">
                    {stores.map((store, sIdx) => (
                      <tr key={store.id} className="hover:bg-[#FFF8DC]/40">
                        <td className="py-2 pl-3 pr-2 font-extrabold text-[#26324A] whitespace-nowrap sticky left-0 bg-white">
                          {store.shortName}
                        </td>
                        {items.map((item, iIdx) => {
                          const price = adjustedPrices[sIdx]?.[iIdx] ?? 0;
                          const colMin = Math.min(
                            ...stores.map((_, si) => adjustedPrices[si]?.[iIdx] ?? 0)
                          );
                          const isBest = price <= colMin + 0.001;
                          return (
                            <td
                              key={item.id}
                              className={`py-2 px-2 text-right font-mono tabular-nums whitespace-nowrap ${
                                isBest
                                  ? 'text-[#1B5E3A] font-bold bg-[#D3F2E0]/35'
                                  : 'text-[#55637F] font-semibold'
                              }`}
                            >
                              {formatMoney(price, currency)}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <table className="w-full border-collapse text-xs">
                  <thead>
                    <tr className="border-b-2 border-[#D9E4F2] bg-[#F3F8FF] text-[11px] font-extrabold text-[#55637F]">
                      <th className="py-2.5 pl-3 pr-2 text-left whitespace-nowrap">Item</th>
                      {stores.map((store) => (
                        <th key={store.id} className="py-2.5 px-2 text-right whitespace-nowrap">
                          {store.shortName}
                        </th>
                      ))}
                      {expanded && (
                        <th className="py-2.5 px-3 text-right whitespace-nowrap">Best</th>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D9E4F2]">
                    {items.map((item, iIdx) => {
                      const row = transposedPrices[iIdx] ?? [];
                      const minVal = Math.min(...row);
                      const bestStoreIdx = row.findIndex((v) => v <= minVal + 0.001);
                      return (
                        <tr key={item.id} className="hover:bg-[#FFF8DC]/40">
                          <td className="py-2 pl-3 pr-2 font-extrabold text-[#26324A] whitespace-nowrap">
                            {item.name}
                          </td>
                          {stores.map((store, sIdx) => {
                            const price = row[sIdx] ?? 0;
                            const isBest = price <= minVal + 0.001;
                            return (
                              <td
                                key={store.id}
                                className={`py-2 px-2 text-right font-mono tabular-nums whitespace-nowrap ${
                                  isBest
                                    ? 'text-[#1B5E3A] font-bold bg-[#D3F2E0]/35'
                                    : 'text-[#55637F] font-semibold'
                                }`}
                              >
                                {formatMoney(price, currency)}
                              </td>
                            );
                          })}
                          {expanded && (
                            <td className="py-2 px-3 text-right text-[11px] font-extrabold text-[#1B5E3A] whitespace-nowrap">
                              {stores[bestStoreIdx]?.shortName}
                            </td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </div>

        {/* Quick Item Store-Swap Calculator */}
        {expanded && items.length > 0 && swapResult && (
          <div className="border-t-2 border-[#D9E4F2] pt-5">
            <h3 className="font-display text-base font-extrabold text-[#3F5FA8]">
              Quick Store Swap
            </h3>
            <p className="text-xs font-semibold text-[#55637F]">
              See how much you save by buying a single item at a different store.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
              <select
                value={safeItemIdx}
                onChange={(e) => setSwapItemIdx(Number(e.target.value))}
                aria-label="Choose item to swap"
                className="rounded-xl border-2 border-[#CFDDEE] bg-white px-3 py-1.5 font-bold text-[#26324A] cursor-pointer"
              >
                {items.map((item, idx) => (
                  <option key={item.id} value={idx}>
                    {item.name} (×{item.quantity})
                  </option>
                ))}
              </select>

              <span className="font-bold text-[#55637F]">from</span>

              <select
                value={swapFromIdx}
                onChange={(e) => setSwapFromIdx(Number(e.target.value))}
                aria-label="Current store"
                className="rounded-xl border-2 border-[#CFDDEE] bg-white px-3 py-1.5 font-bold text-[#26324A] cursor-pointer"
              >
                {stores.map((s, idx) => (
                  <option key={s.id} value={idx}>
                    {s.shortName}
                  </option>
                ))}
              </select>

              <ArrowRight className="h-4 w-4 text-[#3F5FA8]" aria-hidden="true" />

              <select
                value={swapToIdx}
                onChange={(e) => setSwapToIdx(Number(e.target.value))}
                aria-label="New store"
                className="rounded-xl border-2 border-[#CFDDEE] bg-white px-3 py-1.5 font-bold text-[#26324A] cursor-pointer"
              >
                {stores.map((s, idx) => (
                  <option key={s.id} value={idx}>
                    {s.shortName}
                  </option>
                ))}
              </select>

              <span
                className={`ml-auto rounded-full border-2 px-3 py-1 font-display text-xs font-extrabold tabular-nums ${
                  swapResult.totalDelta < -0.01
                    ? 'border-[#8FD3AE] bg-[#D3F2E0] text-[#1B5E3A]'
                    : swapResult.totalDelta > 0.01
                      ? 'border-[#F0A3B7] bg-[#FFD9E2] text-[#8A1F3A]'
                      : 'border-[#CFDDEE] bg-[#F3F8FF] text-[#55637F]'
                }`}
              >
                {swapResult.totalDelta < -0.01
                  ? `Save ${formatMoney(Math.abs(swapResult.totalDelta), currency)}`
                  : swapResult.totalDelta > 0.01
                    ? `Extra +${formatMoney(swapResult.totalDelta, currency)}`
                    : 'Same price'}
              </span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
