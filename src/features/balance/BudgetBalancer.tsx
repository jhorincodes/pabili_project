import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  SlidersHorizontal,
  Sigma,
  Wand2,
} from 'lucide-react';
import { BalancerCase, ConstraintRuleConfig, CurrencyCode, Store } from '../../types';
import { formatMoney, fromDisplayAmount, getCurrencySymbol, toDisplayAmount } from '../../core/data/presets';
import { evaluateParametricSolution } from '../../core/math/linearAlgebra.js';

interface BudgetBalancerProps {
  rules: ConstraintRuleConfig[];
  onChangeRules: (rules: ConstraintRuleConfig[]) => void;
  activeCase: BalancerCase;
  onSelectCase: (preset: BalancerCase) => void;
  budgetCapPhp: number;
  currency: CurrencyCode;
  stores: Store[];
  freeSliderValue: number;
  onChangeFreeSlider: (value: number) => void;
  solveResult: any;
  redundancyInfo: {
    independentRowIndices: number[];
    redundantRowIndices: number[];
    redundantLabels: string[];
  } | null;
  onApplySplitToBasket: (allocations: [number, number, number]) => void;
  onOpenMathRref: () => void;
}

const FOOD_LABELS = ['🥬 Produce', '🍗 Protein', '🍚 Pantry'] as const;

function RuleTargetInput({
  value,
  onChangeValue,
  ariaLabel,
}: {
  value: number;
  onChangeValue: (val: number) => void;
  ariaLabel: string;
}) {
  const focusedRef = useRef(false);
  const [draft, setDraft] = useState<string>(() => String(value));

  useEffect(() => {
    if (!focusedRef.current) {
      setDraft(String(value));
    }
  }, [value]);

  return (
    <input
      type="number"
      step={50}
      placeholder="0"
      value={draft}
      onFocus={() => {
        focusedRef.current = true;
        if (draft === '0') setDraft('');
      }}
      onChange={(e) => {
        const raw = e.target.value;
        const normalized = raw.replace(/^(-?)0+(?=\d)/, '$1');
        if (normalized !== raw) {
          e.target.value = normalized;
        }
        setDraft(normalized);
        onChangeValue(parseFloat(normalized) || 0);
      }}
      onBlur={() => {
        focusedRef.current = false;
        setDraft(String(value));
      }}
      aria-label={ariaLabel}
      className="w-24 rounded-xl border-2 border-[#CFDDEE] bg-white px-2.5 py-1 text-right font-mono text-xs font-bold text-[#26324A] tabular-nums placeholder:text-[#55637F]/45 focus:border-[#3F5FA8] focus:outline-none"
    />
  );
}

export function BudgetBalancer({
  rules,
  onChangeRules,
  activeCase,
  onSelectCase,
  budgetCapPhp,
  currency,
  freeSliderValue,
  onChangeFreeSlider,
  solveResult,
  redundancyInfo,
  onApplySplitToBasket,
  onOpenMathRref,
}: BudgetBalancerProps) {
  const currencySym = getCurrencySymbol(currency);

  const effectiveSolution = useMemo<[number, number, number] | null>(() => {
    if (!solveResult) return null;
    if (solveResult.status === 'unique' && solveResult.solution) {
      return [
        solveResult.solution[0] ?? 0,
        solveResult.solution[1] ?? 0,
        solveResult.solution[2] ?? 0,
      ];
    }
    if (solveResult.status === 'infinite' && solveResult.parametricForm) {
      const firstFree = solveResult.parametricForm.freeIndices[0];
      const evaluated = evaluateParametricSolution(solveResult.parametricForm, {
        [firstFree]: freeSliderValue,
      });
      return [evaluated[0] ?? 0, evaluated[1] ?? 0, evaluated[2] ?? 0];
    }
    return null;
  }, [solveResult, freeSliderValue]);

  const hasNegative = effectiveSolution ? effectiveSolution.some((v) => v < -0.5) : false;

  const isSingular = solveResult?.isSingular === true;
  const statusTone: 'good' | 'warn' | 'bad' =
    solveResult?.status === 'inconsistent'
      ? 'bad'
      : isSingular || solveResult?.status === 'infinite' || hasNegative
        ? 'warn'
        : 'good';

  const statusHeadline =
    solveResult?.status === 'inconsistent'
      ? "Your category targets don't match your total budget — try adjusting one target."
      : isSingular
        ? 'Two of your rules overlap — remove or change one rule to get a single answer.'
        : solveResult?.status === 'infinite'
          ? 'Multiple combinations work! Use the slider to choose your preference.'
          : 'Exact plan found!';

  const StatusIcon =
    statusTone === 'bad' ? AlertCircle : statusTone === 'warn' ? AlertTriangle : CheckCircle2;

  const bannerClasses =
    statusTone === 'bad'
      ? 'border-[#F0A3B7] bg-[#FFD9E2] text-[#8A1F3A]'
      : statusTone === 'warn'
        ? 'border-[#E8C95C] bg-[#FFE9A0] text-[#6B4E00]'
        : 'border-[#8FD3AE] bg-[#D3F2E0] text-[#1B5E3A]';

  const updateRule = (id: string, patch: Partial<ConstraintRuleConfig>) => {
    onChangeRules(rules.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const maxBar = effectiveSolution
    ? Math.max(...effectiveSolution.map((v) => Math.max(0, v)), budgetCapPhp * 0.5, 1)
    : 1;

  const sliderBounds = useMemo(() => {
    if (!solveResult?.parametricForm || solveResult.parametricForm.freeIndices.length === 0) {
      return { min: 0, max: budgetCapPhp };
    }
    return { min: 0, max: Math.max(200, Math.round(budgetCapPhp * 0.65)) };
  }, [solveResult, budgetCapPhp]);

  return (
    <section
      aria-label="Auto-balance my budget"
      className="pabili-card overflow-hidden"
    >
      {/* Header */}
      <div className="flex flex-col gap-3 border-b-2 border-[#D9E4F2] bg-[#E6DEFF]/50 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <h2 className="font-display text-xl font-extrabold text-[#3F5FA8]">
            Auto-Balance My Budget
          </h2>
          <p className="text-xs font-semibold text-[#55637F]">
            Set rules for Produce, Protein, and Pantry to calculate the ideal spending split.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenMathRref}
          className="pabili-btn pabili-btn-white px-3 py-1.5 text-xs whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Sigma className="h-3.5 w-3.5" aria-hidden="true" />
          <span>View RREF steps</span>
        </button>
      </div>

      <div className="p-4 sm:p-6 space-y-6">
        {/* Scenario Switcher */}
        <div className="space-y-2">
          <p className="text-xs font-extrabold text-[#55637F]">Try a scenario:</p>
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'unique', label: 'Exact Plan', cls: 'pabili-btn-mint' },
                { id: 'infinite', label: 'Multiple Options', cls: 'pabili-btn-lav' },
                { id: 'inconsistent', label: 'Conflict', cls: 'pabili-btn-pink' },
                { id: 'singular', label: 'Overlapping Rules', cls: '' },
              ] as const
            ).map((btn) => {
              const isActive = activeCase === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => onSelectCase(btn.id)}
                  className={`pabili-btn px-3.5 py-2 text-xs whitespace-nowrap cursor-pointer ${
                    isActive ? btn.cls : 'pabili-btn-white'
                  }`}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Plain-Language Status Banner */}
        <div
          role="status"
          className={`flex flex-col gap-3 rounded-2xl border-2 border-b-4 p-4 sm:flex-row sm:items-center sm:justify-between ${bannerClasses}`}
        >
          <div className="flex items-start gap-2.5">
            <StatusIcon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-display text-base font-extrabold leading-snug">
                {statusHeadline}
              </p>
              {solveResult?.status === 'inconsistent' && (
                <p className="mt-0.5 text-xs font-bold opacity-90">
                  Tip: Make sure your combined category targets fit within your total budget.
                </p>
              )}
              {isSingular && redundancyInfo && redundancyInfo.redundantLabels.length > 0 && (
                <p className="mt-0.5 text-xs font-bold opacity-90">
                  Overlapping rule(s): <strong>{redundancyInfo.redundantLabels.join(', ')}</strong>.
                  Try unchecking one below.
                </p>
              )}
              {hasNegative && effectiveSolution && (
                <p className="mt-0.5 text-xs font-bold opacity-90">
                  One category dropped below zero. Relax a rule or move the slider.
                </p>
              )}
            </div>
          </div>

          {solveResult?.status === 'inconsistent' && (
            <button
              type="button"
              onClick={() => onSelectCase('unique')}
              className="pabili-btn pabili-btn-white px-3.5 py-1.5 text-xs whitespace-nowrap shrink-0 cursor-pointer"
            >
              Fix Targets
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Editable Rules */}
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-extrabold text-[#3F5FA8]">
                Your Budget Rules
              </h3>
              <span className="text-xs font-bold text-[#55637F]">
                {rules.filter((r) => r.enabled).length} active
              </span>
            </div>

            <div className="divide-y divide-[#D9E4F2] rounded-2xl border-2 border-[#D9E4F2] bg-white overflow-hidden">
              {rules.map((rule, idx) => {
                const isRedundant =
                  isSingular && redundancyInfo?.redundantRowIndices.includes(idx);
                const enabledIndex =
                  rules.slice(0, idx + 1).filter((r) => r.enabled).length - 1;
                const isConflicting =
                  solveResult?.status === 'inconsistent' &&
                  rule.enabled &&
                  solveResult.inconsistentRowIndex === enabledIndex;

                return (
                  <div
                    key={rule.id}
                    className={`p-3.5 transition-colors ${
                      !rule.enabled
                        ? 'bg-[#F3F8FF] opacity-65'
                        : isConflicting
                          ? 'bg-[#FFD9E2]/40'
                          : isRedundant
                            ? 'bg-[#FFE9A0]/40'
                            : 'bg-white'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <label className="flex items-start gap-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={rule.enabled}
                          onChange={(e) => updateRule(rule.id, { enabled: e.target.checked })}
                          className="mt-0.5 h-5 w-5 rounded border-[#8FB4EE] accent-[#3F5FA8] cursor-pointer"
                        />
                        <div>
                          <span className="text-sm font-extrabold text-[#26324A]">
                            {rule.label}
                          </span>
                          {isRedundant && (
                            <span className="ml-2 text-[11px] font-extrabold text-[#6B4E00]">
                              Overlaps
                            </span>
                          )}
                          {isConflicting && (
                            <span className="ml-2 text-[11px] font-extrabold text-[#8A1F3A]">
                              Conflict
                            </span>
                          )}
                          <p className="mt-0.5 text-xs font-semibold text-[#55637F]">
                            {rule.description}
                          </p>
                        </div>
                      </label>

                      <div className="flex items-center gap-1 shrink-0">
                        <span className="text-xs font-bold text-[#55637F] font-mono">
                          {currencySym}
                        </span>
                        <RuleTargetInput
                          value={toDisplayAmount(rule.target, currency)}
                          onChangeValue={(val) =>
                            updateRule(rule.id, { target: fromDisplayAmount(val, currency) })
                          }
                          ariaLabel={`Target for ${rule.label}`}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Recommended Allocation */}
          <div className="lg:col-span-5 space-y-3">
            <h3 className="font-display text-base font-extrabold text-[#3F5FA8]">
              Recommended Food Split
            </h3>

            {effectiveSolution ? (
              <div className="space-y-4 rounded-2xl border-2 border-[#D9E4F2] bg-[#F3F8FF]/70 p-4">
                {FOOD_LABELS.map((catLabel, i) => {
                  const val = effectiveSolution[i];
                  const isNeg = val < -0.01;
                  const pct = Math.max(
                    0,
                    Math.min(100, Math.round((Math.max(0, val) / maxBar) * 100))
                  );
                  const totalPos = effectiveSolution.reduce((s, v) => s + Math.max(0, v), 0) || 1;
                  const sharePct = Math.round((Math.max(0, val) / totalPos) * 100);

                  return (
                    <div key={catLabel} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-extrabold text-[#26324A]">{catLabel}</span>
                        <div className="flex items-center gap-2 tabular-nums">
                          <span
                            className={`text-xs ${
                              isNeg
                                ? 'rounded-full bg-[#FFD9E2] px-2 py-0.5 font-mono font-bold text-[#8A1F3A]'
                                : 'pabili-price-tag'
                            }`}
                          >
                            {formatMoney(val, currency)}
                          </span>
                          <span className="text-[11px] font-bold text-[#55637F]">{sharePct}%</span>
                        </div>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-white border border-[#D9E4F2] overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-150 ${
                            isNeg ? 'bg-[#E87A96]' : i === 0 ? 'bg-[#5CB987]' : i === 1 ? 'bg-[#B3A2EE]' : 'bg-[#8FB4EE]'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}

                {solveResult?.status === 'infinite' && (
                  <div className="border-t-2 border-[#D9E4F2] pt-3.5 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1.5 font-extrabold text-[#26324A]">
                        <SlidersHorizontal className="h-3.5 w-3.5 text-[#3F5FA8]" aria-hidden="true" />
                        <span>Adjust your preferred split</span>
                      </span>
                      <span className="font-mono font-bold text-[#3F5FA8] tabular-nums">
                        {formatMoney(freeSliderValue, currency)}
                      </span>
                    </div>
                    <input
                      type="range"
                      className="cm-slider w-full"
                      min={sliderBounds.min}
                      max={sliderBounds.max}
                      step={25}
                      value={Math.min(sliderBounds.max, Math.max(sliderBounds.min, freeSliderValue))}
                      onChange={(e) => onChangeFreeSlider(Number(e.target.value))}
                      aria-label="Adjust budget balance"
                    />
                    <div className="flex justify-between text-[11px] font-bold text-[#55637F]">
                      <span>More Produce</span>
                      <span>More Pantry</span>
                    </div>
                  </div>
                )}

                <div className="border-t-2 border-[#D9E4F2] pt-3 flex items-center justify-between gap-3">
                  <div className="text-xs font-bold text-[#55637F]">
                    Total:{' '}
                    <span className="font-mono font-extrabold text-[#26324A] tabular-nums">
                      {formatMoney(
                        effectiveSolution[0] + effectiveSolution[1] + effectiveSolution[2],
                        currency
                      )}
                    </span>
                  </div>
                  <button
                    type="button"
                    disabled={hasNegative}
                    onClick={() => onApplySplitToBasket(effectiveSolution)}
                    className="pabili-btn pabili-btn-mint px-3.5 py-2 text-xs whitespace-nowrap cursor-pointer"
                    title="Adjust basket quantities to match this split"
                  >
                    <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Apply to Basket</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border-2 border-dashed border-[#B3A2EE] bg-white p-6 text-center">
                <p className="font-display text-base font-extrabold text-[#26324A]">
                  No matching split yet
                </p>
                <p className="mt-1 text-xs font-semibold text-[#55637F]">
                  Adjust one of the targets or tap &ldquo;Fix Targets&rdquo;.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
