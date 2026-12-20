import { BudgetPlanState, Category, ConstraintRuleConfig, CurrencyCode } from '../../types';
export declare const EXCHANGE_RATE_PHP_PER_USD = 56;
export declare const CATEGORY_LABELS: Record<Category, string>;
export declare const CATEGORY_SHORT_LABELS: Record<Category, string>;
export declare const CATEGORY_EMOJI: Record<Category, string>;
export declare const DEFAULT_CATEGORY_ADJUSTMENTS: Record<Category, number>;
export declare const UNIT_SUGGESTIONS: string[];
export interface CatalogItemTemplate {
    key: string;
    name: string;
    category: Category;
    unit: string;
    defaultStep: number;
    /** Baseline SRP price in PHP (used to estimate store prices when added) */
    basePricePhp: number;
    availableBrands: string[];
    note?: string;
}
/**
 * Rich Filipino grocery / sari-sari / palengke catalog with realistic available brands.
 */
export declare const CATALOG_ITEMS: CatalogItemTemplate[];
export declare const WEEKLY_DORM_RUN: BudgetPlanState;
export declare const FAMILY_MEAL_PREP: BudgetPlanState;
/**
 * Formats a PHP value into the selected display currency (PHP or USD).
 */
export declare function formatMoney(amountPhp: number, currency: CurrencyCode, decimals?: number): string;
export declare function getCurrencySymbol(currency: CurrencyCode): string;
export declare function toDisplayAmount(amountPhp: number, currency: CurrencyCode): number;
export declare function fromDisplayAmount(displayAmount: number, currency: CurrencyCode): number;
/**
 * Helper to look up default available brands by item name if an older saved item lacks them.
 */
export declare function findDefaultBrandsForItem(name: string): string[];
/**
 * Returns a realistic relative price multiplier for Filipino grocery brands
 * so switching brands immediately updates prices across every store.
 */
export declare function getBrandPriceMultiplier(brand: string): number;
/**
 * Generates realistic per-store price maps for every available brand of an item,
 * preserving the exact base store prices for the item's initial selectedBrand.
 */
export declare function buildBrandPricesForItem(basePrices: Record<string, number>, availableBrands: string[], selectedBrand: string): Record<string, Record<string, number>>;
/**
 * Prebuilt Smart Budget Balancer rule templates in plain English.
 */
export declare function getBalancerRulePreset(preset: 'unique' | 'infinite' | 'inconsistent' | 'singular', targetBudgetPhp: number): ConstraintRuleConfig[];
