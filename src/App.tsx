import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Upload, RotateCcw, Check, FileText } from 'lucide-react';
import {
  AppView,
  BalancerCase,
  BudgetPlanState,
  CATEGORIES,
  Category,
  ConstraintRuleConfig,
  GroceryItem,
  MathInspectorTab,
} from './types';
import {
  CatalogItemTemplate,
  DEFAULT_CATEGORY_ADJUSTMENTS,
  FAMILY_MEAL_PREP,
  WEEKLY_DORM_RUN,
  buildBrandPricesForItem,
  findDefaultBrandsForItem,
  fromDisplayAmount,
  getBalancerRulePreset,
  getBrandPriceMultiplier,
  getCurrencySymbol,
  toDisplayAmount,
} from './core/data/presets';
import {
  applyPriceMultipliers,
  computeStoreTotals,
  detectRedundantConstraints,
  solveLinearSystem,
} from './core/math/linearAlgebra.js';
import { WelcomeFront } from './features/welcome/WelcomeFront';
import { TopBar } from './features/layout/TopBar';
import { KpiStrip } from './features/layout/KpiStrip';
import { BasketEditor } from './features/basket/BasketEditor';
import { StoreComparison } from './features/compare/StoreComparison';
import { BudgetBalancer } from './features/balance/BudgetBalancer';
import { WhatIfSimulator } from './features/compare/WhatIfSimulator';
import { AisleMode } from './features/aisle/AisleMode';
import { MathInspector } from './features/math-inspector/MathInspector';
import { ItemCatalogModal } from './features/basket/ItemCatalogModal';
import { StoreManagerModal } from './features/basket/StoreManagerModal';
import { NutritionModal } from './features/basket/NutritionModal';
import { exportPlanToPdf } from './core/pdf/exportPdf';

const STORAGE_KEY = 'pabili_plan_v1';

function hydratePlan(rawPlan: BudgetPlanState): BudgetPlanState {
  const hydratedItems = rawPlan.items.map((item) => {
    const brands =
      item.availableBrands && item.availableBrands.length > 0
        ? item.availableBrands
        : findDefaultBrandsForItem(item.name);
    const activeBrand = item.selectedBrand || brands[0];
    const bp =
      item.brandPrices && Object.keys(item.brandPrices).length > 0
        ? item.brandPrices
        : buildBrandPricesForItem(item.prices, brands, activeBrand);
    return {
      ...item,
      availableBrands: brands,
      selectedBrand: activeBrand,
      brandPrices: bp,
    };
  });
  return {
    ...WEEKLY_DORM_RUN,
    ...rawPlan,
    currency: 'PHP',
    items: hydratedItems,
    categoryAdjustments: {
      ...DEFAULT_CATEGORY_ADJUSTMENTS,
      ...(rawPlan.categoryAdjustments || {}),
    },
  };
}

function loadInitialPlan(): BudgetPlanState {
  try {
    const raw =
      localStorage.getItem(STORAGE_KEY) || localStorage.getItem('cartmatrix_plan_v1');
    if (!raw) return hydratePlan(WEEKLY_DORM_RUN);
    const parsed = JSON.parse(raw) as BudgetPlanState;
    if (Array.isArray(parsed.stores) && Array.isArray(parsed.items) && parsed.stores.length > 0) {
      return hydratePlan(parsed);
    }
  } catch {
    // Fallback cleanly if localStorage is unavailable or corrupted
  }
  return hydratePlan(WEEKLY_DORM_RUN);
}

export default function App() {
  const [showWelcome, setShowWelcome] = useState(true);
  const [plan, setPlan] = useState<BudgetPlanState>(loadInitialPlan);
  const [activeView, setActiveView] = useState<AppView>('planner');
  const [mathOpen, setMathOpen] = useState(false);
  const [mathTab, setMathTab] = useState<MathInspectorTab>('matrices');
  const [balancerCase, setBalancerCase] = useState<BalancerCase>('unique');
  const [rules, setRules] = useState<ConstraintRuleConfig[]>(() =>
    getBalancerRulePreset('unique', loadInitialPlan().budgetCap)
  );
  const [freeSliderValue, setFreeSliderValue] = useState<number>(350);
  const [toast, setToast] = useState<{ msg: string; undo?: () => void } | null>(null);
  const [catalogOpen, setCatalogOpen] = useState(false);
  const [catalogTab, setCatalogTab] = useState<'catalog' | 'custom'>('catalog');
  const [catalogDefaultCategory, setCatalogDefaultCategory] = useState<Category | null>(null);
  const [editingItem, setEditingItem] = useState<GroceryItem | null>(null);
  const [nutritionItem, setNutritionItem] = useState<GroceryItem | null>(null);
  const [storeManagerOpen, setStoreManagerOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const budgetFocusedRef = useRef(false);
  const [budgetInput, setBudgetInput] = useState<string>(() =>
    String(toDisplayAmount(plan.budgetCap, plan.currency))
  );

  useEffect(() => {
    if (!budgetFocusedRef.current) {
      setBudgetInput(String(toDisplayAmount(plan.budgetCap, plan.currency)));
    }
  }, [plan.budgetCap, plan.currency]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(plan));
    } catch {
      // Ignore quota errors
    }
  }, [plan]);

  const showToast = (msg: string, undo?: () => void) => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast({ msg, undo });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, undo ? 4800 : 2600);
  };

  // --- Linear Algebra Pipeline ---
  const baselinePrices = useMemo<number[][]>(() => {
    if (plan.items.length === 0) return plan.stores.map(() => [0]);
    return plan.stores.map((store) =>
      plan.items.map((item) => Math.max(0, Number(item.prices[store.id] ?? 0)))
    );
  }, [plan.stores, plan.items]);

  const quantities = useMemo<number[]>(() => {
    if (plan.items.length === 0) return [0];
    return plan.items.map((item) => Math.max(0, Number(item.quantity)));
  }, [plan.items]);

  const diagonalMultipliers = useMemo<number[]>(() => {
    if (plan.items.length === 0) return [1];
    return plan.items.map((item) => {
      const pct = plan.categoryAdjustments[item.category] ?? 0;
      return Number((1 + pct / 100).toFixed(4));
    });
  }, [plan.items, plan.categoryAdjustments]);

  const hasWhatIfChanges = CATEGORIES.some((cat) => (plan.categoryAdjustments[cat] ?? 0) !== 0);

  const scaledPricing = useMemo(() => {
    return applyPriceMultipliers(baselinePrices, diagonalMultipliers, 'item');
  }, [baselinePrices, diagonalMultipliers]);

  const baselineSummary = useMemo(() => {
    return computeStoreTotals(baselinePrices, quantities);
  }, [baselinePrices, quantities]);

  const adjustedSummary = useMemo(() => {
    return computeStoreTotals(scaledPricing.adjustedPrices, quantities);
  }, [scaledPricing.adjustedPrices, quantities]);

  const activeRules = useMemo(() => rules.filter((r) => r.enabled), [rules]);

  const constraintA = useMemo<number[][]>(
    () => activeRules.map((r) => [...r.coefficients]),
    [activeRules]
  );

  const constraintB = useMemo<number[]>(
    () => activeRules.map((r) => Number(r.target)),
    [activeRules]
  );

  const solveResult = useMemo(() => {
    if (constraintA.length === 0) return null;
    try {
      return solveLinearSystem(constraintA, constraintB);
    } catch {
      return null;
    }
  }, [constraintA, constraintB]);

  const redundancyInfo = useMemo(() => {
    if (rules.length === 0) return null;
    const enabledRows = rules.filter((r) => r.enabled);
    if (enabledRows.length === 0) return null;
    const Aall = rules.map((r) => [...r.coefficients]);
    return detectRedundantConstraints(
      Aall,
      rules.map((r) => r.label)
    );
  }, [rules]);

  const bestStore = plan.stores[adjustedSummary.cheapestIndex];
  const bestTotal = adjustedSummary.totals[adjustedSummary.cheapestIndex] ?? 0;
  const baselineBestTotal = baselineSummary.totals[baselineSummary.cheapestIndex] ?? 0;
  const budgetRatio = plan.budgetCap > 0 ? bestTotal / plan.budgetCap : 0;
  const isOverBudget = bestTotal > plan.budgetCap + 0.01;
  const isNearLimit = !isOverBudget && budgetRatio >= 0.88;

  const planStatusText = isOverBudget
    ? 'Trim to fit'
    : solveResult?.status === 'inconsistent'
      ? 'Targets conflict'
      : solveResult?.isSingular
        ? 'Overlapping rules'
        : isNearLimit
          ? 'Near limit'
          : 'Ready to shop!';

  const planStatusTone: 'good' | 'warn' | 'bad' =
    isOverBudget || solveResult?.status === 'inconsistent'
      ? 'bad'
      : isNearLimit || solveResult?.isSingular
        ? 'warn'
        : 'good';

  // --- Handlers ---
  const loadPreset = (preset: BudgetPlanState, message: string) => {
    const fresh = hydratePlan(JSON.parse(JSON.stringify(preset)));
    setPlan(fresh);
    setRules(getBalancerRulePreset(balancerCase, fresh.budgetCap));
    showToast(message);
  };

  const handleSelectBalancerCase = (preset: BalancerCase) => {
    setBalancerCase(preset);
    setRules(getBalancerRulePreset(preset, plan.budgetCap));
    if (preset === 'infinite') {
      setFreeSliderValue(Math.round(plan.budgetCap * 0.35));
    }
  };

  const handleUpdateItem = (id: string, patch: Partial<GroceryItem>) => {
    setPlan((prev) => ({
      ...prev,
      items: prev.items.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  };

  const handleUpdatePrice = (id: string, storeId: string, pricePhp: number) => {
    setPlan((prev) => ({
      ...prev,
      items: prev.items.map((item) => {
        if (item.id !== id) return item;
        const activeBrand = item.selectedBrand || item.availableBrands?.[0] || 'Local Market';
        const nextPrices = { ...item.prices, [storeId]: pricePhp };
        const nextBrandPrices = {
          ...(item.brandPrices || {}),
          [activeBrand]: {
            ...((item.brandPrices?.[activeBrand]) || item.prices),
            [storeId]: pricePhp,
          },
        };
        return { ...item, prices: nextPrices, brandPrices: nextBrandPrices };
      }),
    }));
  };

  const handleChangeBrand = (id: string, newBrand: string) => {
    const target = plan.items.find((i) => i.id === id);
    if (!target) return;
    const oldBrand = target.selectedBrand || target.availableBrands?.[0] || '';
    if (oldBrand === newBrand) return;

    const existingMap: Record<string, Record<string, number>> = {
      ...(target.brandPrices ||
        buildBrandPricesForItem(
          target.prices,
          target.availableBrands || findDefaultBrandsForItem(target.name),
          oldBrand
        )),
    };
    // Preserve any latest edits on the old brand
    if (oldBrand) {
      existingMap[oldBrand] = { ...target.prices };
    }

    let nextPrices: Record<string, number>;
    if (existingMap[newBrand]) {
      nextPrices = { ...existingMap[newBrand] };
    } else {
      const ratio =
        getBrandPriceMultiplier(newBrand) / (getBrandPriceMultiplier(oldBrand) || 1);
      nextPrices = {};
      for (const [storeId, p] of Object.entries(target.prices)) {
        nextPrices[storeId] = Math.max(1, Math.round(p * ratio));
      }
      existingMap[newBrand] = { ...nextPrices };
    }

    setPlan((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === id
          ? {
              ...item,
              selectedBrand: newBrand,
              prices: nextPrices,
              brandPrices: existingMap,
            }
          : item
      ),
    }));

    const oldMin = Math.min(...Object.values(target.prices));
    const newMin = Math.min(...Object.values(nextPrices));
    const fmt = (v: number) => `₱${Math.round(v)}`;
    if (Math.abs(newMin - oldMin) >= 0.5) {
      showToast(`${newBrand}: ${fmt(oldMin)} → ${fmt(newMin)}`);
    } else {
      showToast(`Switched to ${newBrand}`);
    }
  };

  const handleAddItem = (newItem: Omit<GroceryItem, 'id'>) => {
    const id = `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setPlan((prev) => ({
      ...prev,
      items: [...prev.items, { ...newItem, id }],
    }));
    showToast(`Added: ${newItem.name}`);
  };

  const handleAddCatalogItem = (tpl: CatalogItemTemplate) => {
    setPlan((prev) => {
      const existing = prev.items.find(
        (i) => i.name.toLowerCase() === tpl.name.toLowerCase()
      );
      if (existing) {
        const nextQty = Number((existing.quantity + tpl.defaultStep).toFixed(2));
        return {
          ...prev,
          items: prev.items.map((i) => (i.id === existing.id ? { ...i, quantity: nextQty } : i)),
        };
      }
      const prices: Record<string, number> = {};
      prev.stores.forEach((s, idx) => {
        const multiplier = idx === prev.stores.length - 1 ? 0.94 : idx === 0 ? 1.06 : 1;
        prices[s.id] = Math.max(1, Math.round(tpl.basePricePhp * multiplier));
      });
      const selectedBrand = tpl.availableBrands[0] || 'Local Market';
      const brandPrices = buildBrandPricesForItem(prices, tpl.availableBrands, selectedBrand);
      const newItem: GroceryItem = {
        id: `cat-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        name: tpl.name,
        category: tpl.category,
        unit: tpl.unit,
        quantity: tpl.defaultStep,
        qtyStep: tpl.defaultStep,
        note: tpl.note,
        selectedBrand,
        availableBrands: [...tpl.availableBrands],
        brandPrices,
        prices,
        checked: false,
      };
      return { ...prev, items: [...prev.items, newItem] };
    });
    showToast(`Added: ${tpl.name}`);
  };

  const handleAdjustCatalogQty = (tplName: string, delta: number) => {
    const target = plan.items.find((i) => i.name.toLowerCase() === tplName.toLowerCase());
    if (!target) return;
    const nextQty = Number((target.quantity + delta).toFixed(2));
    if (nextQty <= 0) {
      setPlan((prev) => ({
        ...prev,
        items: prev.items.filter((i) => i.id !== target.id),
      }));
      showToast(`Removed from basket: ${target.name}`, () => {
        setPlan((prev) => {
          if (prev.items.some((i) => i.id === target.id)) return prev;
          return { ...prev, items: [...prev.items, target] };
        });
      });
      return;
    }
    setPlan((prev) => ({
      ...prev,
      items: prev.items.map((i) => (i.id === target.id ? { ...i, quantity: nextQty } : i)),
    }));
  };

  const handleDuplicateItem = (id: string) => {
    const source = plan.items.find((i) => i.id === id);
    if (!source) return;
    const copiedBrandPrices = source.brandPrices
      ? Object.fromEntries(
          Object.entries(source.brandPrices).map(([b, pMap]) => [b, { ...pMap }])
        )
      : undefined;
    const copy: GroceryItem = {
      ...source,
      id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: `${source.name} (copy)`,
      availableBrands: source.availableBrands ? [...source.availableBrands] : undefined,
      brandPrices: copiedBrandPrices,
      prices: { ...source.prices },
      checked: false,
    };
    setPlan((prev) => {
      const idx = prev.items.findIndex((i) => i.id === id);
      const next = [...prev.items];
      next.splice(idx + 1, 0, copy);
      return { ...prev, items: next };
    });
    showToast(`Duplicated: ${source.name}`);
  };

  const handleDeleteItem = (id: string) => {
    const removed = plan.items.find((i) => i.id === id);
    const prevIdx = plan.items.findIndex((i) => i.id === id);
    setPlan((prev) => ({
      ...prev,
      items: prev.items.filter((item) => item.id !== id),
    }));
    if (removed) {
      showToast(`Removed: ${removed.name}`, () => {
        setPlan((prev) => {
          const next = [...prev.items];
          next.splice(Math.min(prevIdx, next.length), 0, removed);
          return { ...prev, items: next };
        });
      });
    }
  };

  const handleUpdateStore = (id: string, patch: Partial<{ name: string; shortName: string }>) => {
    setPlan((prev) => ({
      ...prev,
      stores: prev.stores.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  };

  const handleAddStore = (name: string, shortName: string) => {
    const id = `store-${Date.now()}`;
    setPlan((prev) => ({
      ...prev,
      stores: [...prev.stores, { id, name, shortName }],
      items: prev.items.map((item) => {
        const vals = Object.values(item.prices).filter((v) => Number.isFinite(v) && v > 0);
        const avg = vals.length > 0 ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 50;
        const nextBrandPrices = item.brandPrices
          ? Object.fromEntries(
              Object.entries(item.brandPrices).map(([b, pMap]) => {
                const bVals = Object.values(pMap).filter((v) => Number.isFinite(v) && v > 0);
                const bAvg =
                  bVals.length > 0 ? Math.round(bVals.reduce((a, c) => a + c, 0) / bVals.length) : avg;
                return [b, { ...pMap, [id]: bAvg }];
              })
            )
          : undefined;
        return { ...item, prices: { ...item.prices, [id]: avg }, brandPrices: nextBrandPrices };
      }),
    }));
    showToast(`Added store: ${name}`);
  };

  const handleDeleteStore = (id: string) => {
    setPlan((prev) => {
      if (prev.stores.length <= 2) return prev;
      const nextStores = prev.stores.filter((s) => s.id !== id);
      return {
        ...prev,
        stores: nextStores,
        activeStoreId: prev.activeStoreId === id ? nextStores[0].id : prev.activeStoreId,
        items: prev.items.map((item) => {
          const nextPrices = { ...item.prices };
          delete nextPrices[id];
          const nextBrandPrices = item.brandPrices
            ? Object.fromEntries(
                Object.entries(item.brandPrices).map(([b, pMap]) => {
                  const copyMap = { ...pMap };
                  delete copyMap[id];
                  return [b, copyMap];
                })
              )
            : undefined;
          return { ...item, prices: nextPrices, brandPrices: nextBrandPrices };
        }),
      };
    });
    showToast('Store removed');
  };

  const handleImportItems = (newItems: Array<Omit<GroceryItem, 'id'>>) => {
    const withIds: GroceryItem[] = newItems.map((item, idx) => ({
      ...item,
      id: `imp-${Date.now()}-${idx}`,
    }));
    setPlan((prev) => ({
      ...prev,
      items: [...prev.items, ...withIds],
    }));
    showToast(`Imported ${withIds.length} new item${withIds.length === 1 ? '' : 's'}`);
  };

  const handleToggleChecked = (id: string) => {
    setPlan((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item
      ),
    }));
  };

  const handleClearChecks = () => {
    setPlan((prev) => ({
      ...prev,
      items: prev.items.map((item) => ({ ...item, checked: false })),
    }));
  };

  const handleApplySplitToBasket = (allocations: [number, number, number]) => {
    const targetByCat: Record<'Produce' | 'Protein' | 'Pantry', number> = {
      Produce: allocations[0],
      Protein: allocations[1],
      Pantry: allocations[2],
    };
    const storeIdx = adjustedSummary.cheapestIndex;
    const bestStoreId = plan.stores[storeIdx]?.id ?? plan.stores[0].id;

    setPlan((prev) => {
      const updated = prev.items.map((item) => {
        if (item.category === 'Household') return item;
        const catItems = prev.items.filter((i) => i.category === item.category);
        const currentCatTotal = catItems.reduce(
          (sum, i) => sum + (i.prices[bestStoreId] ?? 0) * i.quantity,
          0
        );
        if (currentCatTotal <= 0) return item;
        const ratio = Math.max(0, targetByCat[item.category] / currentCatTotal);
        const scaledQty = Math.max(0.5, Math.round(item.quantity * ratio * 2) / 2);
        return { ...item, quantity: scaledQty };
      });
      return { ...prev, items: updated };
    });

    showToast('Updated basket quantities to match your split!');
  };

  const handleExportPdf = () => {
    exportPlanToPdf(plan, { adjustedPrices: scaledPricing.adjustedPrices });
    showToast('Downloaded plan as PDF');
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as BudgetPlanState;
        if (!Array.isArray(parsed.stores) || !Array.isArray(parsed.items)) {
          throw new Error('Invalid format');
        }
        const hydrated = hydratePlan(parsed);
        setPlan(hydrated);
        setRules(getBalancerRulePreset('unique', hydrated.budgetCap || 2200));
        exportPlanToPdf(hydrated);
        showToast(
          `Imported and saved as PDF: "${hydrated.scenarioName || 'Imported Plan'}"`
        );
      } catch {
        showToast('Could not read file. Choose a valid Pabili plan JSON.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const openMathAt = (tab: MathInspectorTab) => {
    setMathTab(tab);
    setMathOpen(true);
  };

  const currencySym = getCurrencySymbol(plan.currency);

  // Cute Pabili welcome screen with interactive tindahan cats
  if (showWelcome) {
    return (
      <WelcomeFront
        itemCount={plan.items.length}
        onStart={(targetView) => {
          if (targetView) setActiveView(targetView);
          setShowWelcome(false);
          window.scrollTo(0, 0);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F3F8FF] text-[#26324A] flex flex-col">
      <TopBar
        activeView={activeView}
        onSelectView={(view) => {
          setActiveView(view);
          window.scrollTo({ top: 0, behavior: 'instant' });
        }}
        mathOpen={mathOpen}
        onToggleMath={() => setMathOpen((prev) => !prev)}
        onOpenWelcome={() => setShowWelcome(true)}
        budgetRatio={budgetRatio}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 space-y-5">
        {/* Workspace Toolbar */}
        <section
          aria-label="Presets and budget settings"
          className="no-print flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between"
        >
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={plan.scenarioName}
              onChange={(e) => setPlan((prev) => ({ ...prev, scenarioName: e.target.value }))}
              aria-label="Plan name"
              title="Click to rename your grocery plan"
              className="mr-1 max-w-[260px] rounded-xl border-2 border-transparent bg-transparent px-1.5 py-0.5 font-display text-2xl font-extrabold text-[#3F5FA8] hover:border-[#CFDDEE] focus:border-[#8FB4EE] focus:bg-white focus:outline-none"
            />
            <button
              type="button"
              onClick={() => loadPreset(WEEKLY_DORM_RUN, 'Loaded Weekly Dorm Run')}
              className={`pabili-btn px-3 py-1.5 text-xs whitespace-nowrap cursor-pointer ${
                plan.scenarioName === 'Weekly Dorm Run'
                  ? 'pabili-btn-sky'
                  : 'pabili-btn-white'
              }`}
            >
              Dorm Run
            </button>
            <button
              type="button"
              onClick={() => loadPreset(FAMILY_MEAL_PREP, 'Loaded Family Meal Prep')}
              className={`pabili-btn px-3 py-1.5 text-xs whitespace-nowrap cursor-pointer ${
                plan.scenarioName === 'Family Meal Prep'
                  ? 'pabili-btn-sky'
                  : 'pabili-btn-white'
              }`}
            >
              Family Prep
            </button>
            <button
              type="button"
              onClick={() => {
                const targetPreset =
                  plan.scenarioName === 'Family Meal Prep'
                    ? FAMILY_MEAL_PREP
                    : WEEKLY_DORM_RUN;
                loadPreset(targetPreset, 'Reset to sample prices');
              }}
              className="pabili-btn pabili-btn-pink px-3 py-1.5 text-xs whitespace-nowrap cursor-pointer"
              title="Reset list to sample prices"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Budget Cap Chip (signature yellow) */}
            <div className="inline-flex items-center gap-1.5 rounded-[14px] border-2 border-[#E8C95C] border-b-4 bg-[#FFE9A0] px-3 py-1.5 text-xs font-extrabold text-[#26324A]">
              <span className="whitespace-nowrap">Budget</span>
              <span className="font-mono">{currencySym}</span>
              <input
                type="number"
                min="0"
                step={100}
                placeholder="0"
                value={budgetInput}
                onFocus={() => {
                  budgetFocusedRef.current = true;
                  if (budgetInput === '0') setBudgetInput('');
                }}
                onChange={(e) => {
                  const raw = e.target.value;
                  const normalized = raw.replace(/^0+(?=\d)/, '');
                  if (normalized !== raw) {
                    e.target.value = normalized;
                  }
                  setBudgetInput(normalized);
                  const val = Math.max(0, parseFloat(normalized) || 0);
                  setPlan((prev) => ({
                    ...prev,
                    budgetCap: fromDisplayAmount(val, prev.currency),
                  }));
                }}
                onBlur={() => {
                  budgetFocusedRef.current = false;
                  setBudgetInput(String(toDisplayAmount(plan.budgetCap, plan.currency)));
                }}
                aria-label="Budget cap"
                className="w-20 rounded-lg bg-white/80 px-1.5 py-0.5 font-mono font-bold text-[#26324A] text-right tabular-nums placeholder:text-[#55637F]/45 focus:outline-none"
              />
            </div>

            {/* Export / Import PDF */}
            <button
              type="button"
              onClick={handleExportPdf}
              title="Download plan as a PDF file"
              className="pabili-btn pabili-btn-mint px-3 py-1.5 text-xs whitespace-nowrap cursor-pointer"
            >
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Export PDF</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Import a saved plan and export the result as PDF"
              className="pabili-btn pabili-btn-lav px-3 py-1.5 text-xs whitespace-nowrap cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Import → PDF</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleImportJson}
              className="hidden"
            />
          </div>
        </section>

        {/* KPI Strip */}
        {activeView !== 'aisle' && (
          <KpiStrip
            bestStoreName={bestStore?.name ?? '—'}
            bestTotalPhp={bestTotal}
            baselineBestTotalPhp={baselineBestTotal}
            hasWhatIfChanges={hasWhatIfChanges}
            maxSavingsPhp={adjustedSummary.maxSavings}
            budgetCapPhp={plan.budgetCap}
            currency={plan.currency}
            planStatusText={planStatusText}
            planStatusTone={planStatusTone}
            itemCount={plan.items.length}
          />
        )}

        {/* VIEW 1: BASKET (Planner) */}
        {activeView === 'planner' && (
          <BasketEditor
            stores={plan.stores}
            items={plan.items}
            currency={plan.currency}
            adjustedPrices={scaledPricing.adjustedPrices}
            hasWhatIfChanges={hasWhatIfChanges}
            onUpdateItem={handleUpdateItem}
            onChangeBrand={handleChangeBrand}
            onUpdatePrice={handleUpdatePrice}
            onOpenCatalog={(tab = 'catalog') => {
              setEditingItem(null);
              setCatalogTab(tab);
              setCatalogOpen(true);
            }}
            onEditItem={(item) => {
              setEditingItem(item);
              setCatalogTab('custom');
              setCatalogOpen(true);
            }}
            onDuplicateItem={handleDuplicateItem}
            onDeleteItem={handleDeleteItem}
            onViewNutrition={setNutritionItem}
            onAddCatalogItem={handleAddCatalogItem}
            onAdjustCatalogQty={handleAdjustCatalogQty}
            onOpenCustomForCategory={(cat) => {
              setEditingItem(null);
              setCatalogDefaultCategory(cat);
              setCatalogTab('custom');
              setCatalogOpen(true);
            }}
            onOpenStoreManager={() => setStoreManagerOpen(true)}
            onImportItems={handleImportItems}
            onResetSample={() => loadPreset(WEEKLY_DORM_RUN, 'Loaded Weekly Dorm Run')}
          />
        )}

        {/* VIEW 2: IKUMPARA (Store Comparison + What-If Price Simulator) */}
        {activeView === 'compare' && (
          <div className="space-y-5">
            <StoreComparison
              stores={plan.stores}
              items={plan.items}
              adjustedPrices={scaledPricing.adjustedPrices}
              totals={adjustedSummary.totals}
              cheapestIndex={adjustedSummary.cheapestIndex}
              maxSavingsPhp={adjustedSummary.maxSavings}
              budgetCapPhp={plan.budgetCap}
              currency={plan.currency}
              matrixView={plan.matrixView}
              onChangeMatrixView={(matrixView) => setPlan((prev) => ({ ...prev, matrixView }))}
              onOpenMath={() => openMathAt('matrices')}
              expanded
            />

            <WhatIfSimulator
              stores={plan.stores}
              categoryAdjustments={plan.categoryAdjustments}
              baselineTotals={baselineSummary.totals}
              adjustedTotals={adjustedSummary.totals}
              currency={plan.currency}
              onChangeAdjustment={(cat: Category, pct: number) =>
                setPlan((prev) => ({
                  ...prev,
                  categoryAdjustments: { ...prev.categoryAdjustments, [cat]: pct },
                }))
              }
              onApplyPreset={(adj) =>
                setPlan((prev) => ({
                  ...prev,
                  categoryAdjustments: { ...DEFAULT_CATEGORY_ADJUSTMENTS, ...adj },
                }))
              }
              onResetAdjustments={() =>
                setPlan((prev) => ({
                  ...prev,
                  categoryAdjustments: { ...DEFAULT_CATEGORY_ADJUSTMENTS },
                }))
              }
              onOpenMath={() => openMathAt('matrices')}
            />
          </div>
        )}

        {/* VIEW 3: BALANSE */}
        {activeView === 'balancer' && (
          <BudgetBalancer
            rules={rules}
            onChangeRules={setRules}
            activeCase={balancerCase}
            onSelectCase={handleSelectBalancerCase}
            budgetCapPhp={plan.budgetCap}
            currency={plan.currency}
            stores={plan.stores}
            freeSliderValue={freeSliderValue}
            onChangeFreeSlider={setFreeSliderValue}
            solveResult={solveResult}
            redundancyInfo={redundancyInfo}
            onApplySplitToBasket={handleApplySplitToBasket}
            onOpenMathRref={() => openMathAt('rref')}
          />
        )}

        {/* VIEW 4: PAMALENGKE (Aisle Mode) */}
        {activeView === 'aisle' && (
          <AisleMode
            stores={plan.stores}
            activeStoreId={plan.activeStoreId}
            onSelectStore={(activeStoreId) => setPlan((prev) => ({ ...prev, activeStoreId }))}
            items={plan.items}
            adjustedPrices={scaledPricing.adjustedPrices}
            budgetCapPhp={plan.budgetCap}
            currency={plan.currency}
            onToggleChecked={handleToggleChecked}
            onUpdateQty={(id, quantity) => handleUpdateItem(id, { quantity })}
            onClearChecks={handleClearChecks}
            onViewNutrition={setNutritionItem}
            onOpenAddItem={() => {
              setEditingItem(null);
              setCatalogTab('catalog');
              setCatalogOpen(true);
            }}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="no-print border-t-2 border-[#D9E4F2] bg-white/80 py-4 mt-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 text-xs font-bold text-[#55637F] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <span>Pabili · Your list is saved in your browser</span>
          <button
            type="button"
            onClick={() => openMathAt('matrices')}
            className="text-left sm:text-right text-[#3F5FA8] hover:underline cursor-pointer"
          >
            Peek at the matrices and solutions
          </button>
        </div>
      </footer>

      {/* Collapsible Math Inspector Drawer */}
      <MathInspector
        open={mathOpen}
        onClose={() => setMathOpen(false)}
        activeTab={mathTab}
        onSelectTab={setMathTab}
        stores={plan.stores}
        items={plan.items}
        baselinePrices={baselinePrices}
        adjustedPrices={scaledPricing.adjustedPrices}
        diagonalMultipliers={diagonalMultipliers}
        diagonalMatrix={scaledPricing.diagonalMatrix}
        hasWhatIfChanges={hasWhatIfChanges}
        totals={adjustedSummary.totals}
        dotBreakdowns={adjustedSummary.dotBreakdowns}
        transposedPrices={adjustedSummary.transposedPrices}
        constraintA={constraintA}
        constraintB={constraintB}
        solveResult={solveResult}
      />

      {/* Item Catalog & Custom Item Editor Modal */}
      <ItemCatalogModal
        open={catalogOpen}
        initialTab={catalogTab}
        defaultCategory={catalogDefaultCategory}
        editingItem={editingItem}
        onClose={() => {
          setCatalogOpen(false);
          setEditingItem(null);
          setCatalogDefaultCategory(null);
        }}
        stores={plan.stores}
        items={plan.items}
        currency={plan.currency}
        onAddCatalogItem={handleAddCatalogItem}
        onAdjustCatalogQty={handleAdjustCatalogQty}
        onAddCustomItem={handleAddItem}
        onSaveEditedItem={(id, patch) => {
          const { category: _lockedCategory, ...safePatch } = patch;
          handleUpdateItem(id, safePatch);
          showToast('Saved changes to item');
        }}
      />

      {/* Store Manager Modal */}
      <StoreManagerModal
        open={storeManagerOpen}
        onClose={() => setStoreManagerOpen(false)}
        stores={plan.stores}
        onUpdateStore={handleUpdateStore}
        onAddStore={handleAddStore}
        onDeleteStore={handleDeleteStore}
      />

      {/* Nutrition Facts Modal */}
      <NutritionModal
        item={nutritionItem}
        onClose={() => setNutritionItem(null)}
      />

      {/* Toast with optional Undo */}
      {toast && (
        <div
          role="status"
          className="no-print fixed bottom-5 right-5 z-50 inline-flex items-center gap-3 rounded-2xl border-2 border-[#8FD3AE] border-b-4 bg-[#26324A] px-4 py-2.5 text-xs font-extrabold text-white shadow-lg"
        >
          <Check className="h-4 w-4 text-[#8FD3AE]" aria-hidden="true" />
          <span>{toast.msg}</span>
          {toast.undo && (
            <button
              type="button"
              onClick={() => {
                toast.undo?.();
                setToast(null);
              }}
              className="rounded-lg bg-[#FFE9A0] px-2.5 py-1 text-[11px] font-extrabold text-[#26324A] cursor-pointer"
            >
              Undo
            </button>
          )}
        </div>
      )}
    </div>
  );
}
