import { Apple, Check, Info, Minus, Plus, Printer, RotateCcw, Star } from 'lucide-react';
import { CATEGORIES, CurrencyCode, GroceryItem, Store } from '../../types';
import { CATEGORY_EMOJI, CATEGORY_LABELS, formatMoney } from '../../core/data/presets';

interface AisleModeProps {
  stores: Store[];
  activeStoreId: string;
  onSelectStore: (storeId: string) => void;
  items: GroceryItem[];
  adjustedPrices: number[][];
  budgetCapPhp: number;
  currency: CurrencyCode;
  onToggleChecked: (id: string) => void;
  onUpdateQty: (id: string, qty: number) => void;
  onClearChecks: () => void;
  onViewNutrition: (item: GroceryItem) => void;
  onOpenAddItem: () => void;
}

function getItemStep(item: GroceryItem): number {
  if (item.qtyStep && item.qtyStep > 0) return item.qtyStep;
  const u = item.unit.toLowerCase();
  if (u.includes('kilo') || u.includes('kg') || u.includes('litro') || u === 'l') return 0.5;
  return 1;
}

export function AisleMode({
  stores,
  activeStoreId,
  onSelectStore,
  items,
  adjustedPrices,
  budgetCapPhp,
  currency,
  onToggleChecked,
  onUpdateQty,
  onClearChecks,
  onViewNutrition,
  onOpenAddItem,
}: AisleModeProps) {
  const storeIdx = Math.max(
    0,
    stores.findIndex((s) => s.id === activeStoreId)
  );
  const activeStore = stores[storeIdx];

  const getItemUnitPrice = (itemIdx: number) =>
    adjustedPrices[storeIdx]?.[itemIdx] ?? items[itemIdx]?.prices[activeStore?.id ?? ''] ?? 0;

  const checkedTotal = items.reduce(
    (sum, item, idx) => (item.checked ? sum + getItemUnitPrice(idx) * item.quantity : sum),
    0
  );
  const fullTripTotal = items.reduce(
    (sum, item, idx) => sum + getItemUnitPrice(idx) * item.quantity,
    0
  );
  const remaining = budgetCapPhp - checkedTotal;
  const pct = budgetCapPhp > 0 ? Math.min(100, Math.round((checkedTotal / budgetCapPhp) * 100)) : 0;

  const barState: 'good' | 'warn' | 'bad' =
    checkedTotal > budgetCapPhp + 0.01 ? 'bad' : pct >= 85 ? 'warn' : 'good';

  const barColor =
    barState === 'bad' ? 'bg-[#E87A96]' : barState === 'warn' ? 'bg-[#E8C95C]' : 'bg-[#5CB987]';

  const textColor =
    barState === 'bad' ? 'text-[#8A1F3A]' : barState === 'warn' ? 'text-[#6B4E00]' : 'text-[#1B5E3A]';

  const statusText =
    barState === 'bad' ? 'Over budget' : barState === 'warn' ? 'Near limit' : 'Under budget!';

  const checkedCount = items.filter((i) => i.checked).length;

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      {/* Sticky Budget Tracker Bar */}
      <div className="sticky top-[118px] md:top-[82px] z-20 rounded-[20px] border-2 border-[#8FB4EE] border-b-4 bg-white/95 backdrop-blur-sm p-3.5 shadow-[0_8px_20px_rgba(80,90,150,0.12)]">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-extrabold text-[#55637F]">
              In cart ({activeStore?.shortName}) · {checkedCount}/{items.length} checked
            </p>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="pabili-price-tag text-lg tabular-nums">
                {formatMoney(checkedTotal, currency)}
              </span>
              <span className="text-xs font-bold text-[#55637F] tabular-nums">
                of {formatMoney(budgetCapPhp, currency)}
              </span>
            </div>
          </div>

          <div className="text-right">
            <p className={`font-display text-sm font-extrabold ${textColor}`}>{statusText}</p>
            <p className={`font-mono text-xs font-bold tabular-nums ${textColor}`}>
              {remaining >= 0
                ? `${formatMoney(remaining, currency)} left`
                : `Over by ${formatMoney(Math.abs(remaining), currency)}`}
            </p>
          </div>
        </div>

        <div className="mt-2.5 h-2.5 w-full rounded-full bg-[#E6EEF9] overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-200 ${barColor}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Store Selector & Utility Controls */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2">
          <label htmlFor="aisle-store-select" className="text-xs font-extrabold text-[#55637F]">
            Shopping at:
          </label>
          <select
            id="aisle-store-select"
            value={activeStoreId}
            onChange={(e) => onSelectStore(e.target.value)}
            className="rounded-xl border-2 border-[#8FB4EE] bg-white px-3 py-1.5 font-display text-sm font-extrabold text-[#26324A] cursor-pointer"
          >
            {stores.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenAddItem}
            className="pabili-btn px-3 py-1.5 text-xs cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Item</span>
          </button>
          {checkedCount > 0 && (
            <button
              type="button"
              onClick={onClearChecks}
              className="pabili-btn pabili-btn-pink px-3 py-1.5 text-xs cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear Checks</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => window.print()}
            className="pabili-btn pabili-btn-lav px-3.5 py-1.5 text-xs cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Print</span>
          </button>
        </div>
      </div>

      {/* Printable Header */}
      <div className="hidden print-only border-b border-stone-300 pb-3 mb-4">
        <h1 className="text-2xl font-bold">Pabili Shopping List</h1>
        <p className="text-sm text-stone-600">
          Store: {activeStore?.name} · Estimated Total: {formatMoney(fullTripTotal, currency)}{' '}
          · Budget Cap: {formatMoney(budgetCapPhp, currency)}
        </p>
      </div>

      {/* Grouped Checklist by Category */}
      <div className="space-y-4">
        {CATEGORIES.map((category) => {
          const catItems = items
            .map((item, idx) => ({ item, idx }))
            .filter(({ item }) => item.category === category);

          if (catItems.length === 0) return null;

          return (
            <section key={category} className="pabili-card overflow-hidden">
              <div className="flex items-center justify-between border-b-2 border-[#D9E4F2] bg-[#CFE3FF]/35 px-4 py-2.5">
                <h2 className="font-display text-base font-extrabold text-[#3F5FA8]">
                  {CATEGORY_EMOJI[category]} {CATEGORY_LABELS[category]}
                </h2>
                <span className="text-xs font-extrabold text-[#55637F] tabular-nums">
                  {catItems.filter(({ item }) => item.checked).length} / {catItems.length}
                </span>
              </div>

              <div className="divide-y divide-[#D9E4F2]">
                {catItems.map(({ item, idx }) => {
                  const unitPrice = getItemUnitPrice(idx);
                  const lineTotal = unitPrice * item.quantity;
                  const step = getItemStep(item);

                  return (
                    <div
                      key={item.id}
                      className={`flex flex-wrap items-center justify-between gap-x-3 gap-y-2 px-3 py-3 sm:px-4 transition-colors ${
                        item.checked ? 'bg-[#D3F2E0]/35' : 'bg-white'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onToggleChecked(item.id)}
                        className="flex min-h-[44px] min-w-[190px] flex-1 items-center gap-3 text-left cursor-pointer"
                        aria-pressed={!!item.checked}
                      >
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl border-2 border-b-[3px] transition-colors ${
                            item.checked
                              ? 'border-[#8FD3AE] bg-[#D3F2E0] text-[#1B5E3A]'
                              : 'border-[#CFDDEE] bg-white'
                          }`}
                        >
                          {item.checked && <Check className="h-4 w-4" strokeWidth={3} />}
                        </span>

                        <div className="min-w-0">
                          <div className="flex items-center gap-1">
                            {item.essential && (
                              <Star className="h-3.5 w-3.5 fill-[#E8C95C] text-[#D97706] shrink-0" />
                            )}
                            <p
                              className={`text-sm font-extrabold truncate ${
                                item.checked ? 'text-[#55637F] line-through' : 'text-[#26324A]'
                              }`}
                            >
                              {item.name}
                            </p>
                          </div>
                          <p className="text-xs font-bold text-[#55637F] tabular-nums font-mono">
                            {formatMoney(unitPrice, currency)} / {item.unit}
                            {item.selectedBrand && (
                              <span className="font-sans text-[#3F5FA8]"> · {item.selectedBrand}</span>
                            )}
                            {item.note && <span className="font-sans text-[#55637F]"> · {item.note}</span>}
                          </p>
                        </div>
                      </button>

                      {/* Nutrition button + Round pastel quantity stepper & price tag */}
                      <div className="flex items-center gap-2 shrink-0 ml-auto">
                        <button
                          type="button"
                          onClick={() => onViewNutrition(item)}
                          title={
                            item.category === 'Household'
                              ? `Product info for ${item.name}`
                              : `View Nutrition Facts for ${item.name}`
                          }
                          aria-label={`Nutrition Facts for ${item.name}`}
                          className={`no-print flex h-8 w-8 items-center justify-center rounded-full border-2 border-b-[3px] cursor-pointer ${
                            item.category === 'Household'
                              ? 'border-[#B3A2EE] bg-[#E6DEFF] text-[#43337D]'
                              : 'border-[#8FD3AE] bg-[#D3F2E0] text-[#1B5E3A]'
                          }`}
                        >
                          {item.category === 'Household' ? (
                            <Info className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <Apple className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </button>
                        <div className="no-print inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateQty(
                                item.id,
                                Math.max(0, Number((item.quantity - step).toFixed(2)))
                              )
                            }
                            aria-label={`Decrease ${item.name}`}
                            className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#F0A3B7] border-b-[3px] bg-[#FFD9E2] text-[#26324A] cursor-pointer"
                          >
                            <Minus className="h-3.5 w-3.5" strokeWidth={2.5} />
                          </button>
                          <span className="w-8 text-center font-display text-sm font-extrabold text-[#26324A] tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateQty(item.id, Number((item.quantity + step).toFixed(2)))
                            }
                            aria-label={`Increase ${item.name}`}
                            className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#8FD3AE] border-b-[3px] bg-[#D3F2E0] text-[#26324A] cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
                          </button>
                        </div>

                        <span className="pabili-price-tag text-xs min-w-[60px] justify-center tabular-nums">
                          {formatMoney(lineTotal, currency)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {/* Trip Footer Summary */}
      <div className="pabili-card flex items-center justify-between px-4 py-3 text-xs font-extrabold text-[#55637F]">
        <span>Estimated total at {activeStore?.name}</span>
        <span className="pabili-price-tag text-sm tabular-nums">
          {formatMoney(fullTripTotal, currency)}
        </span>
      </div>
    </div>
  );
}
