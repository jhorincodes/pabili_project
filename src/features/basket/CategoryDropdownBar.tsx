import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Minus, Plus } from 'lucide-react';
import { CATEGORIES, Category, CurrencyCode, GroceryItem, Store } from '../../types';
import {
  CATALOG_ITEMS,
  CATEGORY_EMOJI,
  CATEGORY_LABELS,
  CatalogItemTemplate,
  formatMoney,
} from '../../core/data/presets';

interface CategoryOption {
  key: string;
  name: string;
  unit: string;
  step: number;
  displayPricePhp: number;
  qtyInBasket: number;
  template?: CatalogItemTemplate;
}

interface CategoryDropdownBarProps {
  stores: Store[];
  items: GroceryItem[];
  currency: CurrencyCode;
  onAddCatalogItem: (tpl: CatalogItemTemplate) => void;
  onAdjustCatalogQty: (name: string, delta: number) => void;
  onOpenCustomForCategory: (category: Category) => void;
}

const CARD_TONE: Record<
  Category,
  { wrap: string; label: string; badge: string; selectBorder: string }
> = {
  Produce: {
    wrap: 'bg-[#D3F2E0]/40 border-[#8FD3AE]',
    label: 'text-[#1B5E3A]',
    badge: 'bg-[#D3F2E0] text-[#1B5E3A] border-[#8FD3AE]',
    selectBorder: 'border-[#8FD3AE] focus:border-[#1B5E3A]',
  },
  Protein: {
    wrap: 'bg-[#FFD9E2]/45 border-[#F0A3B7]',
    label: 'text-[#8A1F3A]',
    badge: 'bg-[#FFD9E2] text-[#8A1F3A] border-[#F0A3B7]',
    selectBorder: 'border-[#F0A3B7] focus:border-[#8A1F3A]',
  },
  Pantry: {
    wrap: 'bg-[#FFE9A0]/40 border-[#E8C95C]',
    label: 'text-[#6B4E00]',
    badge: 'bg-[#FFE9A0] text-[#6B4E00] border-[#E8C95C]',
    selectBorder: 'border-[#E8C95C] focus:border-[#6B4E00]',
  },
  Household: {
    wrap: 'bg-[#E6DEFF]/50 border-[#B3A2EE]',
    label: 'text-[#43337D]',
    badge: 'bg-[#E6DEFF] text-[#43337D] border-[#B3A2EE]',
    selectBorder: 'border-[#B3A2EE] focus:border-[#3F5FA8]',
  },
};

function getItemStep(item: GroceryItem): number {
  if (item.qtyStep && item.qtyStep > 0) return item.qtyStep;
  const u = item.unit.toLowerCase();
  if (u.includes('kilo') || u.includes('kg') || u.includes('litro') || u === 'l') return 0.5;
  return 1;
}

export function CategoryDropdownBar({
  stores,
  items,
  currency,
  onAddCatalogItem,
  onAdjustCatalogQty,
  onOpenCustomForCategory,
}: CategoryDropdownBarProps) {
  const [expanded, setExpanded] = useState(true);
  const [selectedByCat, setSelectedByCat] = useState<Partial<Record<Category, string>>>({});

  const optionsByCategory = useMemo(() => {
    const result = {} as Record<Category, CategoryOption[]>;

    CATEGORIES.forEach((cat) => {
      const seen = new Set<string>();
      const list: CategoryOption[] = [];

      // 1) All catalog items available in this category
      CATALOG_ITEMS.filter((tpl) => tpl.category === cat).forEach((tpl) => {
        const lower = tpl.name.toLowerCase();
        seen.add(lower);
        const existing = items.find((i) => i.name.toLowerCase() === lower);
        const pricePhp =
          existing && stores.length > 0
            ? Math.min(...stores.map((s) => existing.prices[s.id] ?? 0))
            : tpl.basePricePhp;

        list.push({
          key: tpl.name,
          name: existing ? existing.name : tpl.name,
          unit: existing ? existing.unit : tpl.unit,
          step: existing ? getItemStep(existing) : tpl.defaultStep,
          displayPricePhp: pricePhp,
          qtyInBasket: existing ? existing.quantity : 0,
          template: tpl,
        });
      });

      // 2) Any custom items already in the basket for this category
      items
        .filter((i) => i.category === cat)
        .forEach((item) => {
          const lower = item.name.toLowerCase();
          if (seen.has(lower)) return;
          seen.add(lower);
          const minPricePhp =
            stores.length > 0 ? Math.min(...stores.map((s) => item.prices[s.id] ?? 0)) : 0;
          list.push({
            key: item.name,
            name: item.name,
            unit: item.unit,
            step: getItemStep(item),
            displayPricePhp: minPricePhp,
            qtyInBasket: item.quantity,
          });
        });

      result[cat] = list;
    });

    return result;
  }, [items, stores]);

  return (
    <div className="border-b-2 border-[#D9E4F2] bg-white px-4 py-3 sm:px-6">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h3 className="font-display text-sm font-extrabold text-[#3F5FA8]">
            Add or Remove by Category
          </h3>
          <p className="text-[11px] font-semibold text-[#55637F]">
            Pick an available item from each category dropdown, then tap − or +.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="pabili-btn pabili-btn-white px-2.5 py-1 text-[11px] whitespace-nowrap shrink-0 cursor-pointer"
        >
          {expanded ? (
            <>
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Hide</span>
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Show</span>
            </>
          )}
        </button>
      </div>

      {expanded && (
        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((cat) => {
            const tone = CARD_TONE[cat];
            const opts = optionsByCategory[cat];
            const inBasketCount = opts.filter((o) => o.qtyInBasket > 0).length;
            const preferredKey = selectedByCat[cat];
            const activeOpt =
              opts.find((o) => o.key === preferredKey) || opts[0];

            return (
              <div
                key={cat}
                className={`rounded-2xl border-2 border-b-[3px] p-2.5 space-y-2 ${tone.wrap}`}
              >
                {/* Category Header */}
                <div className="flex items-center justify-between gap-2">
                  <span className={`font-display text-xs font-extrabold truncate ${tone.label}`}>
                    {CATEGORY_EMOJI[cat]} {CATEGORY_LABELS[cat]}
                  </span>
                  <span
                    className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-extrabold tabular-nums shrink-0 ${tone.badge}`}
                    title={`${inBasketCount} of ${opts.length} in basket`}
                  >
                    {inBasketCount}/{opts.length}
                  </span>
                </div>

                {/* Dropdown Selector for Available Items in this Category */}
                <select
                  value={activeOpt?.key ?? ''}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === '__custom__') {
                      onOpenCustomForCategory(cat);
                      return;
                    }
                    setSelectedByCat((prev) => ({ ...prev, [cat]: val }));
                  }}
                  aria-label={`Choose an item in ${CATEGORY_LABELS[cat]}`}
                  className={`w-full rounded-xl border-2 bg-white px-2.5 py-1.5 text-xs font-bold text-[#26324A] truncate cursor-pointer focus:outline-none ${tone.selectBorder}`}
                >
                  {opts.map((opt) => (
                    <option key={opt.key} value={opt.key}>
                      {opt.qtyInBasket > 0
                        ? `✓ ${opt.name} (${opt.qtyInBasket}) · ${formatMoney(opt.displayPricePhp, currency)}`
                        : `${opt.name} · ${formatMoney(opt.displayPricePhp, currency)}/${opt.unit}`}
                    </option>
                  ))}
                  <option value="__custom__">+ New {CATEGORY_LABELS[cat]} item…</option>
                </select>

                {/* Deduction (-) / Qty / Addition (+) Controls */}
                {activeOpt && (
                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <div className="min-w-0">
                      <p className="text-[11px] font-extrabold text-[#26324A] tabular-nums truncate">
                        {activeOpt.qtyInBasket > 0
                          ? `${activeOpt.qtyInBasket} ${activeOpt.unit}`
                          : 'Not in basket'}
                      </p>
                      <p className="text-[10px] font-semibold text-[#55637F] font-mono tabular-nums">
                        {formatMoney(activeOpt.displayPricePhp, currency)} / {activeOpt.unit}
                      </p>
                    </div>

                    <div className="inline-flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        disabled={activeOpt.qtyInBasket <= 0}
                        onClick={() => onAdjustCatalogQty(activeOpt.name, -activeOpt.step)}
                        title={`Decrease ${activeOpt.name} by ${activeOpt.step}`}
                        aria-label={`Decrease ${activeOpt.name}`}
                        className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#F0A3B7] border-b-[3px] bg-[#FFD9E2] text-[#26324A] active:translate-y-0.5 active:border-b-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:active:translate-y-0"
                      >
                        <Minus className="h-3.5 w-3.5" strokeWidth={2.5} />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (activeOpt.qtyInBasket > 0 || !activeOpt.template) {
                            onAdjustCatalogQty(activeOpt.name, activeOpt.step);
                          } else {
                            onAddCatalogItem(activeOpt.template);
                          }
                        }}
                        title={`Increase ${activeOpt.name} by ${activeOpt.step}`}
                        aria-label={`Increase ${activeOpt.name}`}
                        className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#8FD3AE] border-b-[3px] bg-[#D3F2E0] text-[#26324A] active:translate-y-0.5 active:border-b-2 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
