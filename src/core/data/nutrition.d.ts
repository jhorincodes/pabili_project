import { Category } from '../../types';
export interface NutritionFact {
    isFood: boolean;
    servingSize: string;
    servingsPerUnit: number;
    calories: number;
    totalFatG: number;
    saturatedFatG: number;
    cholesterolMg: number;
    sodiumMg: number;
    totalCarbsG: number;
    dietaryFiberG: number;
    sugarsG: number;
    proteinG: number;
    highlights: string[];
    tip: string;
    estimated?: boolean;
}
export declare function getNutritionFacts(name: string, category: Category): NutritionFact;
