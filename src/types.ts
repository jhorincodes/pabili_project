export type Category = 'Produce' | 'Protein' | 'Pantry' | 'Household';

export const CATEGORIES: Category[] = ['Produce', 'Protein', 'Pantry', 'Household'];

export type CurrencyCode = 'PHP' | 'USD';

export type AppView = 'planner' | 'compare' | 'balancer' | 'aisle';

export type MathInspectorTab = 'matrices' | 'rref' | 'determinant';

export interface Store {
  id: string;
  name: string;
  shortName: string;
}

export interface GroceryItem {
  id: string;
  name: string;
  category: Category;
  unit: string;
  quantity: number;
  /** Optional custom increment/decrement step (defaults to 1 for piece/pack or 0.5 for kilo/liter) */
  qtyStep?: number;
  /** Optional shopper note (e.g. brand preference, ripeness) */
  note?: string;
  /** Currently selected brand for this item */
  selectedBrand?: string;
  /** List of customizable available brands for this item */
  availableBrands?: string[];
  /** Per-brand unit prices in PHP: brandName -> { storeId -> price } */
  brandPrices?: Record<string, Record<string, number>>;
  /** Whether item is marked as essential */
  essential?: boolean;
  /** Map from storeId to unit price in PHP */
  prices: Record<string, number>;
  checked?: boolean;
}

export type BalancerCase = 'unique' | 'infinite' | 'inconsistent' | 'singular';

export interface BudgetPlanState {
  scenarioName: string;
  budgetCap: number;
  currency: CurrencyCode;
  stores: Store[];
  items: GroceryItem[];
  /** Percentage adjustments per category for What-If simulator (e.g. +10 for +10%) */
  categoryAdjustments: Record<Category, number>;
  /** Percentage adjustments per store for What-If simulator (e.g. -5 for -5%) */
  storeAdjustments: Record<string, number>;
  /** Which store index is selected inside Aisle Mode */
  activeStoreId: string;
  /** Toggle matrix view: store-by-item or item-by-store (transpose P^T) */
  matrixView: 'store-item' | 'item-store';
}

export interface ConstraintRuleConfig {
  id: string;
  label: string;
  description: string;
  enabled: boolean;
  /** Coefficients over [Produce, Protein, Pantry] bundle weights */
  coefficients: [number, number, number];
  /** Target value b_i */
  target: number;
  /** Unit for display (e.g. 'PHP' or 'kg' or 'servings') */
  unit: 'currency' | 'units';
}
