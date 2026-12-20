import { useState } from 'react';
import {
  Plus,
  Trash2,
  ClipboardPaste,
  Minus,
  X,
  Check,
  Store as StoreIcon,
  SlidersHorizontal,
  Copy,
  Star,
  Search,
  Lock,
  Apple,
  Info,
} from 'lucide-react';
import { CATEGORIES, Category, CurrencyCode, GroceryItem, Store } from '../../types';
import {
  CATALOG_ITEMS,
  CATEGORY_EMOJI,
  CATEGORY_LABELS,
  CatalogItemTemplate,
  findDefaultBrandsForItem,
  formatMoney,
  fromDisplayAmount,
  getBrandPriceMultiplier,
  getCurrencySymbol,
  toDisplayAmount,
} from '../../core/data/presets';
import { CategoryDropdownBar } from './CategoryDropdownBar';

interface BasketEditorProps {
  stores: Store[];
  items: GroceryItem[];
  currency: CurrencyCode;
  adjustedPrices: number[][];
  hasWhatIfChanges: boolean;
  onUpdateItem: (id: string, patch: Partial<GroceryItem>) => void;
  onUpdatePrice: (id: string, storeId: string, pricePhp: number) => void;
  onChangeBrand: (id: string, brand: string) => void;
  onOpenCatalog: (tab?: 'catalog' | 'custom') => void;
  onEditItem: (item: GroceryItem) => void;
  onDuplicateItem: (id: string) => void;
  onDeleteItem: (id: string) => void;
  onViewNutrition: (item: GroceryItem) => void;
  onAddCatalogItem: (tpl: CatalogItemTemplate) => void;
  onAdjustCatalogQty: (name: string, delta: number) => void;
  onOpenCustomForCategory: (category: Category) => void;
  onOpenStoreManager: () => void;
  onImportItems: (newItems: Array<Omit<GroceryItem, 'id'>>) => void;
  onResetSample: () => void;
}

function getItemStep(item: GroceryItem): number {
  if (item.qtyStep && item.qtyStep > 0) return item.qtyStep;
  const u = item.unit.toLowerCase();
  if (u.includes('kilo') || u.includes('kg') || u.includes('litro') || u === 'l') return 0.5;
  return 1;
}

export function BasketEditor({
  stores,
  items,
  currency,
  adjustedPrices,
  hasWhatIfChanges,
  onUpdateItem,
  onUpdatePrice,
  onChangeBrand,
  onOpenCatalog,
  onEditItem,
  onDuplicateItem,
  onDeleteItem,
  onViewNutrition,
  onAddCatalogItem,
  onAdjustCatalogQty,
  onOpenCustomForCategory,
  onOpenStoreManager,
  onImportItems,
  onResetSample,
}: BasketEditorProps) {
  const [showPaste, setShowPaste] = useState(false);
  const [pasteText, setPasteText] = useState('');
  const [pasteError, setPasteError] = useState('');
  const [pasteSuccess, setPasteSuccess] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<Category | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const currencySym = getCurrencySymbol(currency);
  const q = searchQuery.trim().toLowerCase();

  const visibleItems = items
    .map((item, idx) => ({ item, idx }))
    .filter(({ item }) => {
      const catOk = categoryFilter === 'All' || item.category === categoryFilter;
      const searchOk =
        !q ||
        item.name.toLowerCase().includes(q) ||
        (item.selectedBrand ?? '').toLowerCase().includes(q) ||
        (item.availableBrands ?? []).some((b) => b.toLowerCase().includes(q)) ||
        (item.note ?? '').toLowerCase().includes(q) ||
        item.unit.toLowerCase().includes(q);
      return catOk && searchOk;
    });

  // Quick suggestions from catalog matching the current search that aren't in the list yet
  const quickSuggestions = q
    ? CATALOG_ITEMS.filter(
        (tpl) =>
          (tpl.name.toLowerCase().includes(q) ||
            tpl.availableBrands.some((b) => b.toLowerCase().includes(q))) &&
          !items.some((i) => i.name.toLowerCase() === tpl.name.toLowerCase())
      ).slice(0, 4)
    : [];

  const handleParsePaste = () => {
    setPasteError('');
    setPasteSuccess('');
    const lines = pasteText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    if (lines.length === 0) {
      setPasteError('Paste at least one line separated by commas or tabs.');
      return;
    }

    const parsed: Array<Omit<GroceryItem, 'id'>> = [];
    for (const line of lines) {
      const delimiter = line.includes('\t') ? '\t' : ',';
      const cols = line.split(delimiter).map((c) => c.trim());
      if (cols.length < 4) continue;

      const name = cols[0];
      if (!name || name.toLowerCase() === 'item' || name.toLowerCase() === 'pangalan') continue;

      const rawCat = cols[1].toLowerCase();
      const matchedCat: Category =
        CATEGORIES.find((c) => c.toLowerCase() === rawCat) ||
        (rawCat.includes('produce') || rawCat.includes('gulay') || rawCat.includes('prutas')
          ? 'Produce'
          : rawCat.includes('protein') || rawCat.includes('karne') || rawCat.includes('ulam')
            ? 'Protein'
            : rawCat.includes('household') || rawCat.includes('bahay') || rawCat.includes('sabon')
              ? 'Household'
              : 'Pantry');
      const unit = cols[2] || 'pc';
      const qty = Math.max(0, Number(cols[3]) || 1);

      const prices: Record<string, number> = {};
      stores.forEach((store, sIdx) => {
        const rawVal = Number(cols[4 + sIdx]);
        const fallback = Number(cols[4]) || 50;
        const val = Number.isFinite(rawVal) && rawVal >= 0 ? rawVal : fallback;
        prices[store.id] = fromDisplayAmount(val, currency);
      });

      parsed.push({
        name,
        category: matchedCat,
        unit,
        quantity: qty,
        prices,
        checked: false,
      });
    }

    if (parsed.length === 0) {
      setPasteError(
        'Could not parse rows. Format: Item, Category, Unit, Qty, Store 1, Store 2, Store 3'
      );
      return;
    }

    onImportItems(parsed);
    setPasteSuccess(`Added ${parsed.length} item${parsed.length === 1 ? '' : 's'} to your basket.`);
    setPasteText('');
    setTimeout(() => {
      setShowPaste(false);
      setPasteSuccess('');
    }, 1200);
  };

  return (
    <section
      aria-label="Grocery list and store prices"
      className="pabili-card overflow-hidden"
    >
      {/* Header */}
      <div className="flex flex-col gap-3 border-b-2 border-[#D9E4F2] bg-[#CFE3FF]/35 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <h2 className="font-display text-xl font-extrabold text-[#3F5FA8]">
            Basket &amp; Store Prices
          </h2>
          <p className="text-xs font-semibold text-[#55637F]">
            Add or remove any item, and customize names, brands, units, steps, notes, prices, and
            stores.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenStoreManager}
            className="pabili-btn pabili-btn-white px-3 py-1.5 text-xs whitespace-nowrap shrink-0 cursor-pointer"
            title="Edit, add, or remove stores"
          >
            <StoreIcon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Stores ({stores.length})</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setShowPaste((prev) => !prev);
              setPasteError('');
              setPasteSuccess('');
            }}
            className="pabili-btn pabili-btn-lav px-3 py-1.5 text-xs whitespace-nowrap shrink-0 cursor-pointer"
            title="Paste rows from Excel or Google Sheets"
          >
            <ClipboardPaste className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Paste CSV</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenCatalog('catalog')}
            className="pabili-btn px-3.5 py-1.5 text-xs whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add / Remove</span>
          </button>
        </div>
      </div>

      {/* Filter Chips + Live Search Bar */}
      <div className="flex flex-col gap-2.5 border-b border-[#D9E4F2] bg-[#F3F8FF] px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {(['All', ...CATEGORIES] as const).map((cat) => {
            const isActive = categoryFilter === cat;
            const count =
              cat === 'All' ? items.length : items.filter((i) => i.category === cat).length;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                aria-pressed={isActive}
                className={`rounded-full border-2 border-b-[3px] px-3 py-1 text-xs font-extrabold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  isActive
                    ? 'border-[#B3A2EE] bg-[#E6DEFF] text-[#26324A]'
                    : 'border-[#CFDDEE] bg-white text-[#55637F] hover:text-[#26324A]'
                }`}
              >
                {cat === 'All' ? 'All' : `${CATEGORY_EMOJI[cat]} ${CATEGORY_LABELS[cat]}`} ({count})
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64 shrink-0">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#55637F]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search or add items..."
            aria-label="Search grocery items"
            className="w-full rounded-xl border-2 border-[#CFDDEE] bg-white pl-8 pr-3 py-1.5 text-xs font-bold text-[#26324A] placeholder:text-[#55637F]/60 focus:border-[#3F5FA8] focus:outline-none"
          />
        </div>
      </div>

      {/* Per-Category Dropdown Add / Deduct Bar */}
      <CategoryDropdownBar
        stores={stores}
        items={items}
        currency={currency}
        onAddCatalogItem={onAddCatalogItem}
        onAdjustCatalogQty={onAdjustCatalogQty}
        onOpenCustomForCategory={onOpenCustomForCategory}
      />

      {/* Quick Catalog Suggestions while searching */}
      {quickSuggestions.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 border-b border-[#D9E4F2] bg-[#FFF8DC]/60 px-4 py-2 sm:px-6 text-xs">
          <span className="font-extrabold text-[#6B4E00]">Add from catalog:</span>
          {quickSuggestions.map((tpl) => (
            <button
              key={tpl.key}
              type="button"
              onClick={() => onAddCatalogItem(tpl)}
              className="pabili-btn pabili-btn-mint px-2.5 py-1 text-[11px] whitespace-nowrap cursor-pointer"
            >
              + {tpl.name} (~{formatMoney(tpl.basePricePhp, currency)})
            </button>
          ))}
        </div>
      )}

      {/* CSV/TSV Paste Drawer */}
      {showPaste && (
        <div className="border-b-2 border-[#D9E4F2] bg-[#F3F8FF] px-4 py-4 sm:px-6">
          <div className="flex items-center justify-between mb-2">
            <p className="font-display text-sm font-extrabold text-[#26324A]">
              Paste rows from a spreadsheet (CSV or tab-separated)
            </p>
            <button
              type="button"
              onClick={() => setShowPaste(false)}
              className="rounded-lg p-1 text-[#55637F] hover:bg-white cursor-pointer"
              aria-label="Close paste panel"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="text-[11px] font-bold text-[#55637F] mb-2 font-mono">
            Format: Item, Category, Unit, Qty, {stores.map((s) => s.shortName).join(', ')}
          </p>
          <textarea
            value={pasteText}
            onChange={(e) => setPasteText(e.target.value)}
            rows={4}
            placeholder={`Tofu, Protein, block, 2, 45, 42, 38\nCalamansi, Produce, kg, 0.5, 95, 88, 70`}
            className="w-full rounded-xl border-2 border-[#B3A2EE] bg-white p-2.5 font-mono text-xs text-[#26324A] placeholder:text-[#55637F]/60 focus:outline-none"
          />
          <div className="mt-2.5 flex items-center justify-between gap-2">
            <div className="text-xs font-bold">
              {pasteError && <span className="text-[#8A1F3A]">{pasteError}</span>}
              {pasteSuccess && (
                <span className="inline-flex items-center gap-1 text-[#1B5E3A]">
                  <Check className="h-3.5 w-3.5" />
                  {pasteSuccess}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={handleParsePaste}
              className="pabili-btn pabili-btn-mint px-4 py-1.5 text-xs whitespace-nowrap shrink-0 cursor-pointer"
            >
              Add to Basket
            </button>
          </div>
        </div>
      )}

      {/* Editable Table */}
      {items.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <p className="font-display text-lg font-extrabold text-[#26324A]">
            Your basket is empty
          </p>
          <p className="mt-1 text-xs font-semibold text-[#55637F]">
            Pick from the catalog, create a custom item, or load a sample list.
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => onOpenCatalog('catalog')}
              className="pabili-btn px-4 py-2 text-xs cursor-pointer"
            >
              🧺 Open Catalog
            </button>
            <button
              type="button"
              onClick={() => onOpenCatalog('custom')}
              className="pabili-btn pabili-btn-lav px-4 py-2 text-xs cursor-pointer"
            >
              ✏️ Custom Item
            </button>
            <button
              type="button"
              onClick={onResetSample}
              className="pabili-btn pabili-btn-sky px-4 py-2 text-xs cursor-pointer"
            >
              Load Sample List
            </button>
          </div>
        </div>
      ) : visibleItems.length === 0 ? (
        <div className="px-6 py-10 text-center space-y-2">
          <p className="font-display text-base font-extrabold text-[#26324A]">
            No items match your filter or search.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setCategoryFilter('All');
              }}
              className="pabili-btn pabili-btn-white px-3.5 py-1.5 text-xs cursor-pointer"
            >
              Show All
            </button>
            <button
              type="button"
              onClick={() => onOpenCatalog('custom')}
              className="pabili-btn pabili-btn-mint px-3.5 py-1.5 text-xs cursor-pointer"
            >
              + Create New Item
            </button>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="mcards w-full border-collapse text-left">
            <thead>
              <tr className="border-b-2 border-[#D9E4F2] bg-[#F3F8FF]/60 text-[11px] font-extrabold text-[#55637F]">
                <th className="py-2.5 pl-4 pr-3 sm:pl-6 min-w-[200px]">Item</th>
                <th className="py-2.5 px-2 min-w-[140px]">Category</th>
                <th className="py-2.5 px-2 min-w-[130px] text-center">Qty</th>
                {stores.map((store) => (
                  <th key={store.id} className="py-2.5 px-2 text-right min-w-[96px]">
                    <button
                      type="button"
                      onClick={onOpenStoreManager}
                      title="Click to rename or manage stores"
                      className="text-right hover:text-[#3F5FA8] cursor-pointer"
                    >
                      <span className="whitespace-nowrap">{store.shortName}</span>
                      <span className="block font-semibold text-[10px] text-[#55637F]/75">
                        per unit ({currencySym})
                      </span>
                    </button>
                  </th>
                ))}
                <th className="py-2.5 px-3 text-right min-w-[96px]">Best</th>
                <th className="py-2.5 pr-4 pl-1 sm:pr-6 min-w-[104px] text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D9E4F2] text-xs">
              {visibleItems.map(({ item, idx }) => {
                const effectiveRow = stores.map((_, sIdx) => adjustedPrices[sIdx]?.[idx] ?? 0);
                const minPrice = Math.min(...effectiveRow);
                const bestSubtotal = minPrice * item.quantity;
                const step = getItemStep(item);

                return (
                  <tr
                    key={item.id}
                    className={`transition-colors ${
                      item.quantity > 0 ? 'bg-white hover:bg-[#FFF8DC]/50' : 'bg-[#F3F8FF]/50 opacity-75'
                    }`}
                  >
                    {/* Item Name + Unit + Optional Note & Priority */}
                    <td className="py-2.5 pl-4 pr-3 sm:pl-6">
                      <div className="flex flex-col gap-0.5">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onUpdateItem(item.id, { essential: !item.essential })}
                            title={item.essential ? 'Priority (click to make optional)' : 'Mark as priority'}
                            aria-label={`Priority for ${item.name}`}
                            className="shrink-0 p-0.5 cursor-pointer"
                          >
                            <Star
                              className={`h-3.5 w-3.5 ${
                                item.essential
                                  ? 'fill-[#E8C95C] text-[#D97706]'
                                  : 'text-[#CFDDEE] hover:text-[#D97706]'
                              }`}
                            />
                          </button>
                          <input
                            type="text"
                            value={item.name}
                            onChange={(e) => onUpdateItem(item.id, { name: e.target.value })}
                            aria-label={`Name for ${item.name}`}
                            className="w-full rounded-lg border border-transparent bg-transparent px-1 py-0.5 text-xs font-extrabold text-[#26324A] hover:border-[#CFDDEE] focus:border-[#3F5FA8] focus:bg-white focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => onViewNutrition(item)}
                            title={
                              item.category === 'Household'
                                ? `Item info for ${item.name}`
                                : `View Nutrition Facts for ${item.name}`
                            }
                            aria-label={`Nutrition Facts for ${item.name}`}
                            className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-extrabold whitespace-nowrap cursor-pointer transition-colors ${
                              item.category === 'Household'
                                ? 'border-[#B3A2EE] bg-[#E6DEFF]/70 text-[#43337D] hover:bg-[#E6DEFF]'
                                : 'border-[#8FD3AE] bg-[#D3F2E0]/75 text-[#1B5E3A] hover:bg-[#D3F2E0]'
                            }`}
                          >
                            {item.category === 'Household' ? (
                              <Info className="h-3 w-3" aria-hidden="true" />
                            ) : (
                              <Apple className="h-3 w-3" aria-hidden="true" />
                            )}
                            <span>{item.category === 'Household' ? 'Info' : 'Nutrition'}</span>
                          </button>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 pl-5">
                          {(() => {
                            const brandsList =
                              item.availableBrands && item.availableBrands.length > 0
                                ? item.availableBrands
                                : findDefaultBrandsForItem(item.name);
                            const activeBrand = item.selectedBrand || brandsList[0] || '';
                            const activeMult = getBrandPriceMultiplier(activeBrand) || 1;
                            const currentMinPhp = Math.min(
                              ...stores.map((s) => item.prices[s.id] ?? 0)
                            );
                            return (
                              <select
                                value={activeBrand}
                                onChange={(e) => {
                                  if (e.target.value === '__manage__') {
                                    onEditItem(item);
                                    return;
                                  }
                                  onChangeBrand(item.id, e.target.value);
                                }}
                                aria-label={`Brand for ${item.name}`}
                                title="Choose a brand to update prices, or add your own"
                                className="max-w-[190px] rounded-lg border border-[#B3A2EE] bg-[#E6DEFF]/55 px-1.5 py-0.5 text-[10px] font-extrabold text-[#26324A] truncate cursor-pointer focus:border-[#3F5FA8] focus:outline-none"
                              >
                                {brandsList.map((brand) => {
                                  const storedMap = item.brandPrices?.[brand];
                                  let brandMinPhp = currentMinPhp;
                                  if (brand === activeBrand) {
                                    brandMinPhp = currentMinPhp;
                                  } else if (storedMap && stores.length > 0) {
                                    brandMinPhp = Math.min(
                                      ...stores.map((s) => storedMap[s.id] ?? item.prices[s.id] ?? 0)
                                    );
                                  } else {
                                    const ratio = getBrandPriceMultiplier(brand) / activeMult;
                                    brandMinPhp = Math.max(1, Math.round(currentMinPhp * ratio));
                                  }
                                  return (
                                    <option key={brand} value={brand}>
                                      {brand} ({formatMoney(brandMinPhp, currency)})
                                    </option>
                                  );
                                })}
                                <option value="__manage__">+ Add brand…</option>
                              </select>
                            );
                          })()}
                          <input
                            type="text"
                            value={item.unit}
                            onChange={(e) => onUpdateItem(item.id, { unit: e.target.value })}
                            aria-label={`Unit for ${item.name}`}
                            className="w-16 rounded border border-transparent bg-transparent px-1 text-[11px] font-semibold text-[#55637F] hover:border-[#CFDDEE] focus:border-[#3F5FA8] focus:bg-white focus:outline-none"
                          />
                          {item.note && (
                            <span
                              className="truncate max-w-[110px] text-[10px] font-bold text-[#3F5FA8]/80"
                              title={item.note}
                            >
                              · {item.note}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Category (locked once added to the list) */}
                    <td className="py-2.5 px-2">
                      <span
                        title="Category is locked once added to the list"
                        className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#D9E4F2] bg-[#F3F8FF] px-2.5 py-1 text-xs font-bold text-[#55637F] whitespace-nowrap select-none"
                      >
                        <span aria-hidden="true">{CATEGORY_EMOJI[item.category]}</span>
                        <span>{CATEGORY_LABELS[item.category]}</span>
                        <Lock className="h-3 w-3 opacity-65 shrink-0" aria-hidden="true" />
                      </span>
                    </td>

                    {/* Tactile Round Pink/Mint Quantity Stepper */}
                    <td className="py-2.5 px-2 text-center">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateItem(item.id, {
                              quantity: Math.max(0, Number((item.quantity - step).toFixed(2))),
                            })
                          }
                          title={`Decrease by ${step}`}
                          aria-label={`Decrease quantity for ${item.name}`}
                          className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#F0A3B7] border-b-[3px] bg-[#FFD9E2] text-[#26324A] active:translate-y-0.5 active:border-b-2 cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" strokeWidth={2.5} />
                        </button>
                        <input
                          type="number"
                          min="0"
                          step={step}
                          value={item.quantity}
                          onChange={(e) =>
                            onUpdateItem(item.id, {
                              quantity: Math.max(0, parseFloat(e.target.value) || 0),
                            })
                          }
                          aria-label={`Quantity for ${item.name}`}
                          className="w-10 text-center font-display text-sm font-extrabold text-[#26324A] bg-transparent tabular-nums focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateItem(item.id, {
                              quantity: Number((item.quantity + step).toFixed(2)),
                            })
                          }
                          title={`Increase by ${step}`}
                          aria-label={`Increase quantity for ${item.name}`}
                          className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#8FD3AE] border-b-[3px] bg-[#D3F2E0] text-[#26324A] active:translate-y-0.5 active:border-b-2 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
                        </button>
                      </div>
                    </td>

                    {/* Store Unit Prices */}
                    {stores.map((store, sIdx) => {
                      const basePrice = item.prices[store.id] ?? 0;
                      const effectivePrice = adjustedPrices[sIdx]?.[idx] ?? basePrice;
                      const isCheapest = effectivePrice <= minPrice + 0.001;
                      const displayVal = toDisplayAmount(basePrice, currency);

                      return (
                        <td key={store.id} data-label={store.name} className="py-2.5 px-2 text-right">
                          <div className="flex flex-col items-end">
                            <input
                              type="number"
                              min="0"
                              step={currency === 'USD' ? '0.05' : '1'}
                              value={displayVal}
                              onChange={(e) => {
                                const parsed = Math.max(0, parseFloat(e.target.value) || 0);
                                onUpdatePrice(
                                  item.id,
                                  store.id,
                                  fromDisplayAmount(parsed, currency)
                                );
                              }}
                              aria-label={`Price at ${store.name} for ${item.name}`}
                              className={`w-20 rounded-xl border-2 px-2 py-1 text-right font-mono text-xs tabular-nums focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none ${
                                isCheapest
                                  ? 'border-[#8FD3AE] bg-[#D3F2E0] font-bold text-[#1B5E3A]'
                                  : 'border-[#CFDDEE] bg-white font-semibold text-[#26324A]'
                              }`}
                            />
                            {hasWhatIfChanges && Math.abs(effectivePrice - basePrice) > 0.25 && (
                              <span className="mt-0.5 font-mono text-[10px] font-bold text-[#6B4E00] tabular-nums">
                                → {formatMoney(effectivePrice, currency)}
                              </span>
                            )}
                          </div>
                        </td>
                      );
                    })}

                    {/* Best Subtotal */}
                    <td className="py-2.5 px-3 text-right">
                      <span className="pabili-price-tag text-xs tabular-nums">
                        {formatMoney(bestSubtotal, currency)}
                      </span>
                    </td>

                    {/* Customize, Duplicate, Delete */}
                    <td className="py-2.5 pr-4 pl-1 sm:pr-6 text-right">
                      <div className="inline-flex items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => onEditItem(item)}
                          title={`Customize ${item.name}`}
                          aria-label={`Customize ${item.name}`}
                          className="rounded-xl border border-transparent p-1.5 text-[#3F5FA8] hover:border-[#8FB4EE] hover:bg-[#CFE3FF] cursor-pointer transition-colors"
                        >
                          <SlidersHorizontal className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDuplicateItem(item.id)}
                          title={`Duplicate ${item.name}`}
                          aria-label={`Duplicate ${item.name}`}
                          className="rounded-xl border border-transparent p-1.5 text-[#55637F] hover:border-[#B3A2EE] hover:bg-[#E6DEFF] hover:text-[#26324A] cursor-pointer transition-colors"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteItem(item.id)}
                          aria-label={`Remove ${item.name}`}
                          title={`Remove ${item.name}`}
                          className="rounded-xl border border-transparent p-1.5 text-[#55637F] hover:border-[#F0A3B7] hover:bg-[#FFD9E2] hover:text-[#8A1F3A] cursor-pointer transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-[#D9E4F2] bg-[#CFE3FF]/30 text-xs font-extrabold text-[#26324A]">
                <td colSpan={3} className="py-3 pl-4 pr-3 sm:pl-6 text-[#3F5FA8] font-display text-sm">
                  Store totals ({items.length} item{items.length === 1 ? '' : 's'})
                </td>
                {stores.map((store, sIdx) => {
                  const total = items.reduce(
                    (sum, item, idx) =>
                      sum + (adjustedPrices[sIdx]?.[idx] ?? item.prices[store.id] ?? 0) * item.quantity,
                    0
                  );
                  const allTotals = stores.map((_, si) =>
                    items.reduce(
                      (sum, item, idx) =>
                        sum + (adjustedPrices[si]?.[idx] ?? item.prices[stores[si].id] ?? 0) * item.quantity,
                      0
                    )
                  );
                  const isBest = total <= Math.min(...allTotals) + 0.01;
                  return (
                    <td
                      key={store.id}
                      data-label={store.name}
                      className={`py-3 px-2 text-right font-mono tabular-nums ${
                        isBest ? 'text-[#1B5E3A]' : 'text-[#26324A]'
                      }`}
                    >
                      {formatMoney(total, currency)}
                    </td>
                  );
                })}
                <td className="py-3 px-3 text-right font-mono text-[#1B5E3A] tabular-nums">
                  {formatMoney(
                    items.reduce((sum, item, idx) => {
                      const minUnit = Math.min(
                        ...stores.map((_, si) => adjustedPrices[si]?.[idx] ?? 0)
                      );
                      return sum + minUnit * item.quantity;
                    }, 0),
                    currency
                  )}
                </td>
                <td className="pr-4 sm:pr-6" />
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </section>
  );
}
