import { BudgetPlanState } from '../../types';
export declare function exportPlanToPdf(plan: BudgetPlanState, options?: {
    filenamePrefix?: string;
    adjustedPrices?: number[][];
}): void;
