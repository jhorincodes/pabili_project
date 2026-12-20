import React, { useState, useEffect } from 'react';
import { X, Plus, Minus, Search, Star, Lock } from 'lucide-react';
import { CATEGORIES, Category, CurrencyCode, GroceryItem, Store } from '../../types';
import {
  CATALOG_ITEMS,
  CATEGORY_EMOJI,
  CATEGORY_LABELS,
  CatalogItemTemplate,
  UNIT_SUGGESTIONS,
  buildBrandPricesForItem,
  findDefaultBrandsForItem,
  formatMoney,
  fromDisplayAmount,
  getBrandPriceMultiplier,
  getCurrencySymbol,
  toDisplayAmount,
} from '../../core/data/presets';

interface ItemCatalogModalProps {
  open: boolean;
  initialTab?: 'catalog' | 'custom';
  defaultCategory?: Category | null;
  editingItem?: GroceryItem | null;
  onClose: () => void;
  stores: Store[];
  items: GroceryItem[];
  currency: CurrencyCode;
  onAddCatalogItem: (tpl: CatalogItemTemplate) => void;
  onAdjustCatalogQty: (name: string, delta: number) => void;
  onAddCustomItem: (item: Omit<GroceryItem, 'id'>) => void;
  onSaveEditedItem: (id: string, patch: Partial<GroceryItem>) => void;
}

export function ItemCatalogModal({
  open,
  initialTab = 'catalog',
  defaultCategory = null,
  editingItem = null,
  onClose,
  stores,
  items,
  currency,
  onAddCatalogItem,
  onAdjustCatalogQty,
  onAddCustomItem,
  onSaveEditedItem,
}: ItemCatalogModalProps) {
  const [tab, setTab] = useState<'catalog' | 'custom'>(initialTab);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<Category | 'All'>('All');
  const [pickedCatalogName, setPickedCatalogName] = useState('');

  // Custom / Edit form state
  const [name, setName] = useState('');
  const [category, setCategory] = useState<Category>('Pantry');
  const [unit, setUnit] = useState('pc');
  const [quantity, setQuantity] = useState<number>(1);
  const [qtyStep, setQtyStep] = useState<number>(1);
  const [note, setNote] = useState('');
  const [essential, setEssential] = useState(false);
  const [selectedBrand, setSelectedBrand] = useState('');
  const [availableBrands, setAvailableBrands] = useState<string[]>([]);
  const [brandPricesMap, setBrandPricesMap] = useState<Record<string, Record<string, number>>>({});
  const [newBrandInput, setNewBrandInput] = useState('');
  const [pricesDisplay, setPricesDisplay] = useState<Record<string, number>>({});
  const [formError, setFormError] = useState('');

  const currencySym = getCurrencySymbol(currency);

  useEffect(() => {
    if (!open) return;
    setFormError('');
    if (editingItem) {
      setTab('custom');
      setName(editingItem.name);
      setCategory(editingItem.category);
      setUnit(editingItem.unit);
      setQuantity(editingItem.quantity);
      setQtyStep(editingItem.qtyStep ?? (editingItem.unit.toLowerCase().includes('kilo') || editingItem.unit.toLowerCase().includes('kg') || editingItem.unit.toLowerCase().includes('litro') || editingItem.unit.toLowerCase() === 'l' ? 0.5 : 1));
      setNote(editingItem.note ?? '');
      setEssential(Boolean(editingItem.essential));
      const initialBrands =
        editingItem.availableBrands && editingItem.availableBrands.length > 0
          ? editingItem.availableBrands
          : findDefaultBrandsForItem(editingItem.name);
      const initialSelected = editingItem.selectedBrand || initialBrands[0] || '';
      const basePhpPrices: Record<string, number> = {};
      stores.forEach((s) => {
        basePhpPrices[s.id] = editingItem.prices[s.id] ?? 0;
      });
      const initialBrandPrices =
        editingItem.brandPrices && Object.keys(editingItem.brandPrices).length > 0
          ? Object.fromEntries(
              Object.entries(editingItem.brandPrices).map(([b, m]) => [b, { ...m }])
            )
          : buildBrandPricesForItem(basePhpPrices, initialBrands, initialSelected);
      initialBrandPrices[initialSelected] = { ...basePhpPrices };

      setAvailableBrands(initialBrands);
      setSelectedBrand(initialSelected);
      setBrandPricesMap(initialBrandPrices);
      setNewBrandInput('');
      const pMap: Record<string, number> = {};
      stores.forEach((s) => {
        pMap[s.id] = toDisplayAmount(basePhpPrices[s.id] ?? 0, currency);
      });
      setPricesDisplay(pMap);
    } else {
      setTab(initialTab);
      setName('');
      setCategory(defaultCategory || 'Pantry');
      setUnit('pc');
      setQuantity(1);
      setQtyStep(1);
      setNote('');
      setEssential(false);
      const defaultBrands = ['Local Market', 'SM Bonus'];
      const defaultSelected = 'Local Market';
      const defaultPhpPrices: Record<string, number> = {};
      stores.forEach((s, idx) => {
        defaultPhpPrices[s.id] = Math.max(10, 60 - idx * 4);
      });
      const defaultBrandPrices = buildBrandPricesForItem(
        defaultPhpPrices,
        defaultBrands,
        defaultSelected
      );
      setAvailableBrands(defaultBrands);
      setSelectedBrand(defaultSelected);
      setBrandPricesMap(defaultBrandPrices);
      setNewBrandInput('');
      const pMap: Record<string, number> = {};
      stores.forEach((s) => {
        pMap[s.id] = toDisplayAmount(defaultPhpPrices[s.id] ?? 0, currency);
      });
      setPricesDisplay(pMap);
    }
  }, [open, editingItem, initialTab, defaultCategory, stores, currency]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const filteredCatalog = CATALOG_ITEMS.filter((tpl) => {
    const matchCat = catFilter === 'All' || tpl.category === catFilter;
    const q = search.trim().toLowerCase();
    const matchQuery =
      !q ||
      tpl.name.toLowerCase().includes(q) ||
      CATEGORY_LABELS[tpl.category].toLowerCase().includes(q) ||
      tpl.unit.toLowerCase().includes(q) ||
      tpl.availableBrands.some((b) => b.toLowerCase().includes(q));
    return matchCat && matchQuery;
  });

  const findExistingQty = (tplName: string) => {
    const found = items.find((i) => i.name.toLowerCase() === tplName.toLowerCase());
    return found ? found.quantity : 0;
  };

  const getCurrentPricesPhp = () => {
    const phpMap: Record<string, number> = {};
    stores.forEach((s) => {
      const val = Math.max(0, Number(pricesDisplay[s.id] ?? 0));
      phpMap[s.id] = fromDisplayAmount(val, currency);
    });
    return phpMap;
  };

  const toDisplayMap = (phpMap: Record<string, number>) => {
    const dMap: Record<string, number> = {};
    stores.forEach((s) => {
      dMap[s.id] = toDisplayAmount(phpMap[s.id] ?? 0, currency);
    });
    return dMap;
  };

  const computeBrandPricesFromCurrent = (
    currentPhp: Record<string, number>,
    fromBrand: string,
    toBrand: string
  ) => {
    const ratio = getBrandPriceMultiplier(toBrand) / (getBrandPriceMultiplier(fromBrand) || 1);
    const nextPhp: Record<string, number> = {};
    stores.forEach((s) => {
      const base = currentPhp[s.id] ?? 0;
      nextPhp[s.id] = base > 0 ? Math.max(1, Math.round(base * ratio)) : 0;
    });
    return nextPhp;
  };

  const handleSubmitCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) {
      setFormError('Please enter an item name first.');
      return;
    }

    const pricesPhp = getCurrentPricesPhp();
    const finalBrands = availableBrands.length > 0 ? availableBrands : ['Local Market'];
    const finalSelected =
      selectedBrand && finalBrands.includes(selectedBrand) ? selectedBrand : finalBrands[0];

    const finalBrandPrices: Record<string, Record<string, number>> = {};
    finalBrands.forEach((brand) => {
      if (brand === finalSelected) {
        finalBrandPrices[brand] = { ...pricesPhp };
      } else if (brandPricesMap[brand]) {
        finalBrandPrices[brand] = { ...brandPricesMap[brand] };
      } else {
        finalBrandPrices[brand] = computeBrandPricesFromCurrent(pricesPhp, finalSelected, brand);
      }
    });

    if (editingItem) {
      onSaveEditedItem(editingItem.id, {
        name: cleanName,
        unit: unit.trim() || 'pc',
        quantity: Math.max(0, Number(quantity) || 0),
        qtyStep: Math.max(0.1, Number(qtyStep) || 1),
        note: note.trim(),
        selectedBrand: finalSelected,
        availableBrands: finalBrands,
        brandPrices: finalBrandPrices,
        essential,
        prices: finalBrandPrices[finalSelected],
      });
    } else {
      onAddCustomItem({
        name: cleanName,
        category,
        unit: unit.trim() || 'pc',
        quantity: Math.max(0, Number(quantity) || 1),
        qtyStep: Math.max(0.1, Number(qtyStep) || 1),
        note: note.trim(),
        selectedBrand: finalSelected,
        availableBrands: finalBrands,
        brandPrices: finalBrandPrices,
        essential,
        prices: finalBrandPrices[finalSelected],
        checked: false,
      });
    }
    onClose();
  };

  const handleSwitchBrandInModal = (nextBrand: string) => {
    if (nextBrand === selectedBrand) return;
    const currentPhp = getCurrentPricesPhp();
    const updatedMap: Record<string, Record<string, number>> = {
      ...brandPricesMap,
      ...(selectedBrand ? { [selectedBrand]: currentPhp } : {}),
    };
    const nextPhp =
      updatedMap[nextBrand] ?? computeBrandPricesFromCurrent(currentPhp, selectedBrand, nextBrand);
    updatedMap[nextBrand] = { ...nextPhp };

    setBrandPricesMap(updatedMap);
    setSelectedBrand(nextBrand);
    setPricesDisplay(toDisplayMap(nextPhp));
  };

  const handleAddBrand = () => {
    const clean = newBrandInput.trim();
    if (!clean) return;
    const existing = availableBrands.find((b) => b.toLowerCase() === clean.toLowerCase());
    if (existing) {
      handleSwitchBrandInModal(existing);
      setNewBrandInput('');
      return;
    }
    const currentPhp = getCurrentPricesPhp();
    const newBrandPhp = computeBrandPricesFromCurrent(currentPhp, selectedBrand, clean);
    setBrandPricesMap((prev) => ({
      ...prev,
      ...(selectedBrand ? { [selectedBrand]: currentPhp } : {}),
      [clean]: newBrandPhp,
    }));
    setAvailableBrands((prev) => [...prev, clean]);
    setSelectedBrand(clean);
    setPricesDisplay(toDisplayMap(newBrandPhp));
    setNewBrandInput('');
  };

  const handleRemoveBrand = (brand: string) => {
    if (availableBrands.length <= 1) return;
    const currentPhp = getCurrentPricesPhp();
    const nextBrands = availableBrands.filter((b) => b !== brand);
    const nextMap: Record<string, Record<string, number>> = {
      ...brandPricesMap,
      ...(selectedBrand && selectedBrand !== brand ? { [selectedBrand]: currentPhp } : {}),
    };
    delete nextMap[brand];

    setAvailableBrands(nextBrands);
    if (selectedBrand === brand) {
      const fallbackBrand = nextBrands[0] || '';
      const fallbackPhp =
        nextMap[fallbackBrand] ?? computeBrandPricesFromCurrent(currentPhp, brand, fallbackBrand);
      nextMap[fallbackBrand] = { ...fallbackPhp };
      setSelectedBrand(fallbackBrand);
      setPricesDisplay(toDisplayMap(fallbackPhp));
    }
    setBrandPricesMap(nextMap);
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={editingItem ? 'Customize item' : 'Add or remove items'}
    >
      <div
        className="fixed inset-0 bg-[#26324A]/35 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex w-full max-w-2xl flex-col max-h-[90dvh] rounded-t-[24px] sm:rounded-[24px] border-2 border-[#8FB4EE] bg-[#F3F8FF] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b-2 border-[#8FB4EE] bg-[#CFE3FF] px-5 py-3.5">
          <div>
            <h2 className="font-display text-lg font-extrabold text-[#26324A]">
              {editingItem ? 'Customize Item' : 'Add or Remove Items'}
            </h2>
            <p className="text-xs font-bold text-[#3F5FA8]">
              {editingItem
                ? 'Edit details, quantity, step, notes, brands, and store prices.'
                : 'Pick from the catalog or create your own custom item.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="pabili-btn pabili-btn-pink px-3 py-1.5 text-xs cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
            <span>Close</span>
          </button>
        </div>

        {/* Mode Tabs (hidden when editing existing item) */}
        {!editingItem && (
          <div className="border-b-2 border-[#D9E4F2] bg-white px-5 py-2.5">
            <div className="grid grid-cols-2 gap-1.5 rounded-[14px] bg-[#E6EEF9] p-1">
              <button
                type="button"
                onClick={() => setTab('catalog')}
                className={`rounded-[10px] px-3 py-2 font-display text-xs font-extrabold cursor-pointer transition-colors ${
                  tab === 'catalog'
                    ? 'bg-[#FFE9A0] text-[#26324A] shadow-[inset_0_0_0_2px_#E8C95C]'
                    : 'text-[#55637F] hover:text-[#26324A]'
                }`}
              >
                🧺 Browse Catalog ({CATALOG_ITEMS.length})
              </button>
              <button
                type="button"
                onClick={() => setTab('custom')}
                className={`rounded-[10px] px-3 py-2 font-display text-xs font-extrabold cursor-pointer transition-colors ${
                  tab === 'custom'
                    ? 'bg-[#E6DEFF] text-[#26324A] shadow-[inset_0_0_0_2px_#B3A2EE]'
                    : 'text-[#55637F] hover:text-[#26324A]'
                }`}
              >
                ✏️ Create Custom Item
              </button>
            </div>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {tab === 'catalog' && !editingItem ? (
            <div className="space-y-4">
              {/* Search + Category Chips */}
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#55637F]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search (e.g. sardines, tomatoes, coffee, soap)..."
                  className="w-full rounded-2xl border-2 border-[#CFDDEE] bg-white pl-9 pr-3 py-2.5 text-sm font-bold text-[#26324A] placeholder:text-[#55637F]/60 focus:border-[#3F5FA8] focus:outline-none"
                />
              </div>

              {/* Category & Available-Item Dropdown Quick Add / Deduct */}
              <div className="pabili-card p-3.5 space-y-2.5 bg-[#FFF8DC]/55">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label
                      htmlFor="catalog-category-select"
                      className="block text-[11px] font-extrabold text-[#55637F] mb-1"
                    >
                      Choose Category
                    </label>
                    <select
                      id="catalog-category-select"
                      value={catFilter}
                      onChange={(e) => {
                        const nextCat = e.target.value as Category | 'All';
                        setCatFilter(nextCat);
                        const firstInCat =
                          nextCat === 'All'
                            ? CATALOG_ITEMS[0]
                            : CATALOG_ITEMS.find((tpl) => tpl.category === nextCat);
                        setPickedCatalogName(firstInCat?.name ?? '');
                      }}
                      className="w-full rounded-xl border-2 border-[#B3A2EE] bg-white px-3 py-2 text-xs font-extrabold text-[#26324A] cursor-pointer focus:border-[#3F5FA8] focus:outline-none"
                    >
                      <option value="All">All Categories ({CATALOG_ITEMS.length})</option>
                      {CATEGORIES.map((cat) => {
                        const count = CATALOG_ITEMS.filter((t) => t.category === cat).length;
                        return (
                          <option key={cat} value={cat}>
                            {CATEGORY_EMOJI[cat]} {CATEGORY_LABELS[cat]} ({count})
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="catalog-item-select"
                      className="block text-[11px] font-extrabold text-[#55637F] mb-1"
                    >
                      Available Item (Add / Remove)
                    </label>
                    {(() => {
                      const pool =
                        catFilter === 'All'
                          ? CATALOG_ITEMS
                          : CATALOG_ITEMS.filter((t) => t.category === catFilter);
                      const activeTpl =
                        pool.find((t) => t.name === pickedCatalogName) || pool[0];
                      const activeQty = activeTpl ? findExistingQty(activeTpl.name) : 0;

                      return (
                        <div className="flex items-center gap-1.5">
                          <select
                            id="catalog-item-select"
                            value={activeTpl?.name ?? ''}
                            onChange={(e) => setPickedCatalogName(e.target.value)}
                            className="min-w-0 flex-1 rounded-xl border-2 border-[#8FB4EE] bg-white px-2.5 py-2 text-xs font-bold text-[#26324A] truncate cursor-pointer focus:border-[#3F5FA8] focus:outline-none"
                          >
                            {pool.map((tpl) => {
                              const q = findExistingQty(tpl.name);
                              return (
                                <option key={tpl.key} value={tpl.name}>
                                  {q > 0 ? `✓ ${tpl.name} (${q})` : tpl.name} ·{' '}
                                  {formatMoney(tpl.basePricePhp, currency)}/{tpl.unit}
                                </option>
                              );
                            })}
                          </select>

                          {activeTpl && (
                            <div className="inline-flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                disabled={activeQty <= 0}
                                onClick={() =>
                                  onAdjustCatalogQty(activeTpl.name, -activeTpl.defaultStep)
                                }
                                title={`Decrease ${activeTpl.name}`}
                                aria-label={`Decrease ${activeTpl.name}`}
                                className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#F0A3B7] border-b-[3px] bg-[#FFD9E2] text-[#26324A] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                              >
                                <Minus className="h-3.5 w-3.5" strokeWidth={2.5} />
                              </button>
                              <span className="w-7 text-center font-display text-xs font-extrabold text-[#26324A] tabular-nums">
                                {activeQty}
                              </span>
                              <button
                                type="button"
                                onClick={() => onAddCatalogItem(activeTpl)}
                                title={`Increase ${activeTpl.name}`}
                                aria-label={`Increase ${activeTpl.name}`}
                                className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#8FD3AE] border-b-[3px] bg-[#D3F2E0] text-[#26324A] cursor-pointer"
                              >
                                <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })()}
                  </div>
                </div>
              </div>

              {/* Catalog Items Grid */}
              {filteredCatalog.length === 0 ? (
                <div className="pabili-card p-6 text-center space-y-2">
                  <p className="font-display text-base font-extrabold text-[#26324A]">
                    No results for &ldquo;{search}&rdquo;
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setName(search);
                      setTab('custom');
                    }}
                    className="pabili-btn pabili-btn-lav px-4 py-2 text-xs cursor-pointer"
                  >
                    + Add as custom item
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {filteredCatalog.map((tpl) => {
                    const currentQty = findExistingQty(tpl.name);
                    return (
                      <div
                        key={tpl.key}
                        className={`flex items-center justify-between gap-2 rounded-2xl border-2 p-3 transition-colors ${
                          currentQty > 0
                            ? 'border-[#8FD3AE] bg-[#FFF8DC]'
                            : 'border-[#D9E4F2] bg-white'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-extrabold text-[#26324A] truncate">
                            {CATEGORY_EMOJI[tpl.category]} {tpl.name}
                          </p>
                          <div className="mt-1 flex items-center gap-2 text-[11px] font-bold text-[#55637F]">
                            <span>{tpl.unit}</span>
                            <span className="pabili-price-tag text-[11px]">
                              ~{formatMoney(tpl.basePricePhp, currency)}
                            </span>
                          </div>
                          <p
                            className="mt-1 text-[10px] font-semibold text-[#3F5FA8] truncate"
                            title={tpl.availableBrands.join(' · ')}
                          >
                            Brands: {tpl.availableBrands.slice(0, 3).join(', ')}
                            {tpl.availableBrands.length > 3 ? ` +${tpl.availableBrands.length - 3}` : ''}
                          </p>
                        </div>

                        {currentQty > 0 ? (
                          <div className="inline-flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => onAdjustCatalogQty(tpl.name, -tpl.defaultStep)}
                              aria-label={`Decrease ${tpl.name}`}
                              className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#F0A3B7] border-b-[3px] bg-[#FFD9E2] text-[#26324A] cursor-pointer"
                            >
                              <Minus className="h-3.5 w-3.5" strokeWidth={2.5} />
                            </button>
                            <span className="w-8 text-center font-display text-sm font-extrabold text-[#26324A] tabular-nums">
                              {currentQty}
                            </span>
                            <button
                              type="button"
                              onClick={() => onAdjustCatalogQty(tpl.name, tpl.defaultStep)}
                              aria-label={`Increase ${tpl.name}`}
                              className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#8FD3AE] border-b-[3px] bg-[#D3F2E0] text-[#26324A] cursor-pointer"
                            >
                              <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onAddCatalogItem(tpl)}
                            className="pabili-btn pabili-btn-sky px-3 py-1.5 text-xs whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            + Add
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <form onSubmit={handleSubmitCustom} className="space-y-4">
              {formError && (
                <div className="rounded-xl border-2 border-[#F0A3B7] bg-[#FFD9E2] px-3 py-2 text-xs font-extrabold text-[#8A1F3A]">
                  {formError}
                </div>
              )}

              <div className="pabili-card p-4 space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-extrabold text-[#55637F] mb-1">
                      Item Name *
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Ginger, Milk, Coffee..."
                      className="w-full rounded-xl border-2 border-[#CFDDEE] bg-white px-3 py-2 text-sm font-bold text-[#26324A] focus:border-[#3F5FA8] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold text-[#55637F] mb-1">
                      Category
                    </label>
                    {editingItem ? (
                      <div
                        title="Category is locked once added to the list"
                        className="flex w-full items-center justify-between gap-2 rounded-xl border-2 border-[#D9E4F2] bg-[#F3F8FF] px-3 py-2 text-sm font-bold text-[#55637F] select-none"
                      >
                        <span className="truncate">
                          {CATEGORY_EMOJI[editingItem.category]}{' '}
                          {CATEGORY_LABELS[editingItem.category]}
                        </span>
                        <Lock className="h-3.5 w-3.5 opacity-65 shrink-0" aria-hidden="true" />
                      </div>
                    ) : (
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value as Category)}
                        className="w-full rounded-xl border-2 border-[#CFDDEE] bg-white px-3 py-2 text-sm font-bold text-[#26324A] cursor-pointer focus:border-[#3F5FA8] focus:outline-none"
                      >
                        {CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {CATEGORY_EMOJI[cat]} {CATEGORY_LABELS[cat]}
                          </option>
                        ))}
                      </select>
                    )}
                    {editingItem && (
                      <p className="mt-1 text-[10px] font-semibold text-[#55637F]">
                        Category cannot be changed once an item is in the list.
                      </p>
                    )}
                  </div>
                </div>

                {/* Unit + quick suggestions */}
                <div>
                  <label className="block text-xs font-extrabold text-[#55637F] mb-1">
                    Unit (e.g. kg, pc, can)
                  </label>
                  <input
                    type="text"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="w-full sm:w-48 rounded-xl border-2 border-[#CFDDEE] bg-white px-3 py-1.5 text-sm font-bold text-[#26324A] focus:border-[#3F5FA8] focus:outline-none"
                  />
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {UNIT_SUGGESTIONS.map((u) => (
                      <button
                        key={u}
                        type="button"
                        onClick={() => {
                          setUnit(u);
                          setQtyStep(u === 'kg' || u === 'L' || u === 'kilo' || u === 'litro' ? 0.5 : 1);
                        }}
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold cursor-pointer ${
                          unit === u
                            ? 'border-[#8FB4EE] bg-[#CFE3FF] text-[#26324A]'
                            : 'border-[#CFDDEE] bg-white text-[#55637F]'
                        }`}
                      >
                        {u}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Quantity & Custom Step */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-extrabold text-[#55637F] mb-1">
                      Quantity in Basket
                    </label>
                    <input
                      type="number"
                      min="0"
                      step={qtyStep}
                      value={quantity}
                      onChange={(e) => setQuantity(Math.max(0, parseFloat(e.target.value) || 0))}
                      className="w-full rounded-xl border-2 border-[#CFDDEE] bg-white px-3 py-2 font-mono text-sm font-bold text-[#26324A] tabular-nums focus:border-[#3F5FA8] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold text-[#55637F] mb-1">
                      Increment Step (+ / −)
                    </label>
                    <div className="flex items-center gap-1.5">
                      {[0.25, 0.5, 1, 2, 5].map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setQtyStep(s)}
                          className={`flex-1 rounded-xl border-2 py-1.5 font-mono text-xs font-bold cursor-pointer ${
                            qtyStep === s
                              ? 'border-[#E8C95C] bg-[#FFE9A0] text-[#26324A]'
                              : 'border-[#CFDDEE] bg-white text-[#55637F]'
                          }`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Notes & Priority */}
                <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-3 items-end">
                  <div>
                    <label className="block text-xs font-extrabold text-[#55637F] mb-1">
                      Notes / Preference (optional)
                    </label>
                    <input
                      type="text"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="e.g. ripe, seedless, preferred size..."
                      className="w-full rounded-xl border-2 border-[#CFDDEE] bg-white px-3 py-2 text-xs font-bold text-[#26324A] focus:border-[#3F5FA8] focus:outline-none"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => setEssential((prev) => !prev)}
                    aria-pressed={essential}
                    className={`pabili-btn px-3.5 py-2 text-xs whitespace-nowrap cursor-pointer ${
                      essential ? '' : 'pabili-btn-white'
                    }`}
                  >
                    <Star
                      className={`h-3.5 w-3.5 ${essential ? 'fill-[#D97706] text-[#D97706]' : ''}`}
                      aria-hidden="true"
                    />
                    <span>{essential ? 'Priority' : 'Optional'}</span>
                  </button>
                </div>
              </div>

              {/* Available Brands Manager */}
              <div className="pabili-card p-4 space-y-3">
                <div>
                  <p className="font-display text-sm font-extrabold text-[#3F5FA8]">
                    Available Brands
                  </p>
                  <p className="text-[11px] font-semibold text-[#55637F]">
                    Click a brand to select it and edit its store prices, or add a new one.
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {availableBrands.map((brand) => {
                    const isPicked = selectedBrand === brand;
                    const currentPhp = getCurrentPricesPhp();
                    const chipPhpMap = isPicked
                      ? currentPhp
                      : brandPricesMap[brand] ??
                        computeBrandPricesFromCurrent(currentPhp, selectedBrand, brand);
                    const chipMinPhp =
                      stores.length > 0
                        ? Math.min(...stores.map((s) => chipPhpMap[s.id] ?? 0))
                        : 0;
                    return (
                      <span
                        key={brand}
                        className={`inline-flex items-center gap-1 rounded-full border-2 border-b-[3px] pl-3 pr-1.5 py-1 text-xs font-extrabold transition-colors ${
                          isPicked
                            ? 'border-[#8FD3AE] bg-[#D3F2E0] text-[#1B5E3A]'
                            : 'border-[#CFDDEE] bg-white text-[#26324A]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => handleSwitchBrandInModal(brand)}
                          className="cursor-pointer whitespace-nowrap"
                          title={isPicked ? 'Selected brand' : `Switch to ${brand} and edit prices`}
                        >
                          {isPicked ? '✓ ' : ''}
                          {brand}
                          <span className="ml-1 font-mono text-[10px] opacity-80 tabular-nums">
                            · {formatMoney(chipMinPhp, currency)}
                          </span>
                        </button>
                        {availableBrands.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveBrand(brand)}
                            aria-label={`Remove brand ${brand}`}
                            className="rounded-full p-0.5 text-[#55637F] hover:bg-[#FFD9E2] hover:text-[#8A1F3A] cursor-pointer"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        )}
                      </span>
                    );
                  })}
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newBrandInput}
                    onChange={(e) => setNewBrandInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddBrand();
                      }
                    }}
                    placeholder="Add a brand (e.g. Mega, Del Monte, Surf)..."
                    className="flex-1 rounded-xl border-2 border-[#CFDDEE] bg-[#F3F8FF] px-3 py-1.5 text-xs font-bold text-[#26324A] focus:bg-white focus:border-[#3F5FA8] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddBrand}
                    className="pabili-btn pabili-btn-lav px-3 py-1.5 text-xs whitespace-nowrap cursor-pointer"
                  >
                    + Brand
                  </button>
                </div>
              </div>

              {/* Store Prices */}
              <div className="pabili-card p-4 space-y-2.5">
                <div>
                  <p className="font-display text-sm font-extrabold text-[#3F5FA8]">
                    Price of {selectedBrand || 'item'} per {unit || 'unit'} ({currencySym})
                  </p>
                  <p className="text-[11px] font-semibold text-[#55637F]">
                    Each brand saves its own store prices. Pick another brand above to edit it.
                  </p>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {stores.map((store) => (
                    <div key={store.id}>
                      <label className="block text-[11px] font-extrabold text-[#55637F] mb-1 truncate">
                        {store.name}
                      </label>
                      <input
                        type="number"
                        min="0"
                        step={currency === 'USD' ? '0.05' : '1'}
                        value={pricesDisplay[store.id] ?? 0}
                        onChange={(e) =>
                          setPricesDisplay((prev) => ({
                            ...prev,
                            [store.id]: Math.max(0, parseFloat(e.target.value) || 0),
                          }))
                        }
                        className="w-full rounded-xl border-2 border-[#CFDDEE] bg-white px-3 py-2 font-mono text-sm font-bold text-[#26324A] text-right tabular-nums focus:border-[#3F5FA8] focus:outline-none"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="pabili-btn pabili-btn-white px-4 py-2 text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="pabili-btn pabili-btn-mint px-5 py-2 text-sm cursor-pointer"
                >
                  {editingItem ? 'Save Changes' : 'Add to Basket'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
