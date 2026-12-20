import { useEffect, useState } from 'react';
import { X, Sparkles, Info } from 'lucide-react';
import { GroceryItem } from '../../types';
import { CATEGORY_EMOJI, CATEGORY_LABELS } from '../../core/data/presets';
import { getNutritionFacts } from '../../core/data/nutrition';

interface NutritionModalProps {
  item: GroceryItem | null;
  onClose: () => void;
}

function formatNum(val: number): string {
  if (val === 0) return '0';
  if (val < 1) return val.toFixed(1).replace(/\.0$/, '');
  return Number.isInteger(val) ? String(val) : val.toFixed(1).replace(/\.0$/, '');
}

function dailyValuePct(val: number, dv: number): number {
  if (dv <= 0) return 0;
  return Math.round((val / dv) * 100);
}

export function NutritionModal({ item, onClose }: NutritionModalProps) {
  const [scope, setScope] = useState<'serving' | 'basket'>('serving');

  useEffect(() => {
    setScope('serving');
  }, [item?.id]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && item) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [item, onClose]);

  if (!item) return null;

  const info = getNutritionFacts(item.name, item.category);
  const multiplier =
    scope === 'basket' ? Math.max(0.1, item.quantity * info.servingsPerUnit) : 1;

  const calories = Math.round(info.calories * multiplier);
  const totalFat = info.totalFatG * multiplier;
  const satFat = info.saturatedFatG * multiplier;
  const cholesterol = Math.round(info.cholesterolMg * multiplier);
  const sodium = Math.round(info.sodiumMg * multiplier);
  const carbs = info.totalCarbsG * multiplier;
  const fiber = info.dietaryFiberG * multiplier;
  const sugars = info.sugarsG * multiplier;
  const protein = info.proteinG * multiplier;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Nutrition facts for ${item.name}`}
    >
      <div
        className="fixed inset-0 bg-[#26324A]/35 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex w-full max-w-md flex-col max-h-[90dvh] rounded-t-[24px] sm:rounded-[24px] border-2 border-[#8FB4EE] bg-[#F3F8FF] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b-2 border-[#8FB4EE] bg-[#CFE3FF] px-5 py-3.5">
          <div className="min-w-0">
            <h2 className="font-display text-lg font-extrabold text-[#26324A] truncate">
              {CATEGORY_EMOJI[item.category]} {item.name}
            </h2>
            <p className="text-xs font-bold text-[#3F5FA8]">
              {item.selectedBrand ? `${item.selectedBrand} · ` : ''}
              {CATEGORY_LABELS[item.category]}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="pabili-btn pabili-btn-pink px-3 py-1.5 text-xs shrink-0 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
            <span>Close</span>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {!info.isFood ? (
            <div className="pabili-card p-5 space-y-3 bg-white">
              <div className="flex items-center gap-2 text-[#43337D]">
                <Info className="h-5 w-5 shrink-0" aria-hidden="true" />
                <p className="font-display text-base font-extrabold">
                  Non-food item (Household)
                </p>
              </div>
              <p className="text-xs font-semibold text-[#55637F] leading-relaxed">{info.tip}</p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {info.highlights.map((h) => (
                  <span
                    key={h}
                    className="rounded-full border-2 border-[#B3A2EE] bg-[#E6DEFF]/60 px-2.5 py-0.5 text-[11px] font-extrabold text-[#43337D]"
                  >
                    {h}
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <>
              {/* Toggle: Per Serving vs Total in Basket */}
              {item.quantity > 0 && (
                <div className="grid grid-cols-2 gap-1.5 rounded-[14px] bg-[#E6EEF9] p-1">
                  <button
                    type="button"
                    onClick={() => setScope('serving')}
                    className={`rounded-[10px] px-3 py-1.5 font-display text-xs font-extrabold cursor-pointer transition-colors ${
                      scope === 'serving'
                        ? 'bg-[#FFE9A0] text-[#26324A] shadow-[inset_0_0_0_2px_#E8C95C]'
                        : 'text-[#55637F] hover:text-[#26324A]'
                    }`}
                  >
                    1 Serving
                  </button>
                  <button
                    type="button"
                    onClick={() => setScope('basket')}
                    className={`rounded-[10px] px-3 py-1.5 font-display text-xs font-extrabold cursor-pointer transition-colors ${
                      scope === 'basket'
                        ? 'bg-[#D3F2E0] text-[#1B5E3A] shadow-[inset_0_0_0_2px_#8FD3AE]'
                        : 'text-[#55637F] hover:text-[#26324A]'
                    }`}
                  >
                    Total ({item.quantity} {item.unit})
                  </button>
                </div>
              )}

              {/* Classic Nutrition Facts Label */}
              <div className="rounded-2xl border-[3px] border-[#26324A] bg-white p-3.5 text-[#26324A] shadow-sm">
                <div className="border-b-[8px] border-[#26324A] pb-1.5">
                  <h3 className="font-display text-2xl font-black leading-none tracking-tight">
                    Nutrition Facts
                  </h3>
                  <p className="mt-1 text-[11px] font-bold text-[#55637F]">
                    {scope === 'serving'
                      ? `Serving size: ${info.servingSize}`
                      : `Estimated for ${item.quantity} ${item.unit} (~${formatNum(multiplier)} servings)`}
                  </p>
                </div>

                <div className="flex items-end justify-between border-b-[4px] border-[#26324A] py-1.5">
                  <div>
                    <p className="text-[10px] font-extrabold uppercase tracking-wide text-[#55637F]">
                      Amount per {scope === 'serving' ? 'serving' : 'basket qty'}
                    </p>
                    <p className="font-display text-base font-black leading-tight">
                      Calories
                    </p>
                  </div>
                  <p className="font-display text-3xl font-black tabular-nums leading-none">
                    {calories}
                  </p>
                </div>

                <div className="border-b border-[#26324A] py-1 text-right text-[10px] font-extrabold">
                  % Daily Value*
                </div>

                <div className="divide-y divide-[#CFDDEE] text-xs">
                  <div className="flex justify-between py-1">
                    <span>
                      <strong>Total Fat</strong> {formatNum(totalFat)}g
                    </span>
                    <span className="font-bold tabular-nums">{dailyValuePct(totalFat, 78)}%</span>
                  </div>
                  <div className="flex justify-between py-1 pl-4 text-[#55637F]">
                    <span>Saturated Fat {formatNum(satFat)}g</span>
                    <span className="font-bold tabular-nums">{dailyValuePct(satFat, 20)}%</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span>
                      <strong>Cholesterol</strong> {cholesterol}mg
                    </span>
                    <span className="font-bold tabular-nums">
                      {dailyValuePct(cholesterol, 300)}%
                    </span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span>
                      <strong>Sodium</strong> {sodium}mg
                    </span>
                    <span className="font-bold tabular-nums">{dailyValuePct(sodium, 2300)}%</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span>
                      <strong>Total Carbohydrate</strong> {formatNum(carbs)}g
                    </span>
                    <span className="font-bold tabular-nums">{dailyValuePct(carbs, 275)}%</span>
                  </div>
                  <div className="flex justify-between py-1 pl-4 text-[#55637F]">
                    <span>Dietary Fiber {formatNum(fiber)}g</span>
                    <span className="font-bold tabular-nums">{dailyValuePct(fiber, 28)}%</span>
                  </div>
                  <div className="flex justify-between py-1 pl-4 text-[#55637F]">
                    <span>Sugars {formatNum(sugars)}g</span>
                    <span className="text-[10px]">—</span>
                  </div>
                  <div className="flex justify-between border-t-[4px] border-[#26324A] py-1.5 font-extrabold">
                    <span>Protein {formatNum(protein)}g</span>
                    <span className="tabular-nums">{dailyValuePct(protein, 50)}%</span>
                  </div>
                </div>

                <p className="mt-1.5 border-t border-[#CFDDEE] pt-1.5 text-[10px] font-semibold text-[#55637F] leading-snug">
                  * The % Daily Value is based on a 2,000-calorie daily diet.
                  {info.estimated ? ' Estimated values for reference only.' : ''}
                </p>
              </div>

              {/* Highlights + Tip */}
              <div className="space-y-2">
                <div className="flex flex-wrap gap-1.5">
                  {info.highlights.map((h) => (
                    <span
                      key={h}
                      className="rounded-full border-2 border-[#8FD3AE] bg-[#D3F2E0]/75 px-2.5 py-0.5 text-[11px] font-extrabold text-[#1B5E3A]"
                    >
                      {h}
                    </span>
                  ))}
                </div>
                <div className="flex items-start gap-2 rounded-2xl border-2 border-[#E8C95C] bg-[#FFE9A0]/55 p-3 text-xs font-bold text-[#6B4E00]">
                  <Sparkles className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{info.tip}</span>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
