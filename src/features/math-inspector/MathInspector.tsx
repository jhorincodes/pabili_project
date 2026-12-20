import { useState, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, CheckCircle2, XCircle, List } from 'lucide-react';
import { GroceryItem, MathInspectorTab, Store } from '../../types';
import { MatrixDisplay } from './MatrixDisplay';
import {
  determinantWithExplanation,
  formatScalar,
  unifyingTheoremCheck,
} from '../../core/math/linearAlgebra.js';

interface MathInspectorProps {
  open: boolean;
  onClose: () => void;
  activeTab: MathInspectorTab;
  onSelectTab: (tab: MathInspectorTab) => void;
  stores: Store[];
  items: GroceryItem[];
  baselinePrices: number[][];
  adjustedPrices: number[][];
  diagonalMultipliers: number[];
  diagonalMatrix: number[][];
  hasWhatIfChanges: boolean;
  totals: number[];
  dotBreakdowns: Array<{
    storeIndex: number;
    total: number;
    terms: Array<{ index: number; left: number; right: number; product: number }>;
  }>;
  transposedPrices: number[][];
  constraintA: number[][];
  constraintB: number[];
  solveResult: any;
}

export function MathInspector({
  open,
  onClose,
  activeTab,
  onSelectTab,
  stores,
  items,
  baselinePrices,
  adjustedPrices,
  diagonalMatrix,
  hasWhatIfChanges,
  totals,
  dotBreakdowns,
  transposedPrices,
  constraintA,
  constraintB,
  solveResult,
}: MathInspectorProps) {
  const [selectedDotStore, setSelectedDotStore] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);
  const [showAllSteps, setShowAllSteps] = useState(false);

  const steps = solveResult?.steps ?? [];

  useEffect(() => {
    setStepIdx(Math.max(0, steps.length - 1));
  }, [steps.length]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const quantities = items.map((i) => i.quantity);
  const Q = quantities.map((q) => [q]);
  const C = totals.map((t) => [t]);
  const safeDotStore = Math.min(selectedDotStore, Math.max(0, dotBreakdowns.length - 1));
  const currentDot = dotBreakdowns[safeDotStore];
  const currentStep = steps[Math.min(stepIdx, Math.max(0, steps.length - 1))];

  const isSquareA =
    constraintA.length > 0 && constraintA.length === (constraintA[0]?.length ?? 0);
  const detInfo = isSquareA ? determinantWithExplanation(constraintA) : null;
  const theorem = constraintA.length > 0 ? unifyingTheoremCheck(constraintA) : null;

  const itemShortLabels = items.map((i) => i.name.split(' ')[0]);
  const storeShortLabels = stores.map((s) => s.shortName);
  const catColLabels = ['Produce', 'Protein', 'Pantry'];

  return (
    <div
      className="no-print fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Linear Algebra Inspector"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#26324A]/35 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Slide-over pastel drawer */}
      <aside className="relative z-10 flex h-full w-full max-w-xl flex-col border-l-2 border-[#8FB4EE] bg-[#F3F8FF] shadow-2xl">
        {/* Header (sky blue Pabili modal header) */}
        <div className="flex items-start justify-between gap-4 border-b-2 border-[#8FB4EE] bg-[#CFE3FF] px-5 py-4">
          <div>
            <h2 className="font-display text-lg font-extrabold text-[#26324A]">
              Show the Math (Linear Algebra)
            </h2>
            <p className="text-xs font-bold text-[#3F5FA8]">
              Live matrices and solutions powering your Pabili basket.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Math Inspector"
            className="pabili-btn pabili-btn-pink px-3 py-1.5 text-xs cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
            <span>Close</span>
          </button>
        </div>

        {/* Segmented Tabs */}
        <div className="border-b-2 border-[#D9E4F2] bg-white px-5 py-2.5">
          <div className="grid grid-cols-3 gap-1.5 rounded-[14px] bg-[#E6EEF9] p-1">
            {(
              [
                { id: 'matrices', label: 'Matrices & PQ' },
                { id: 'rref', label: 'RREF Steps' },
                { id: 'determinant', label: 'Det & Inverse' },
              ] as const
            ).map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onSelectTab(tab.id)}
                  className={`rounded-[10px] px-3 py-1.5 font-display text-xs font-extrabold whitespace-nowrap cursor-pointer transition-colors ${
                    isActive
                      ? 'bg-[#FFE9A0] text-[#26324A] shadow-[inset_0_0_0_2px_#E8C95C]'
                      : 'text-[#55637F] hover:text-[#26324A]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5 text-xs">
          {/* TAB 1: Matrices & Totals */}
          {activeTab === 'matrices' && (
            <>
              <div className="pabili-card p-4 space-y-3">
                <h3 className="font-display text-base font-extrabold text-[#3F5FA8]">
                  1. Matrix Multiplication (C = P · Q)
                </h3>
                <p className="text-[#55637F] font-semibold leading-relaxed">
                  Placing {stores.length} stores as rows of the price matrix{' '}
                  <strong>P</strong> ({stores.length}×{items.length}) and item quantities as the
                  column vector <strong>q</strong> ({items.length}×1) computes every store total
                  in one multiplication.
                </p>

                {items.length > 0 ? (
                  <div className="space-y-4 pt-1">
                    <div>
                      <p className="mb-1.5 text-[11px] font-extrabold text-[#55637F]">
                        Price Matrix P ({stores.length}×{items.length}) —{' '}
                        {hasWhatIfChanges ? 'scaled by D' : 'baseline prices'}
                      </p>
                      <MatrixDisplay
                        matrix={adjustedPrices}
                        rowLabels={storeShortLabels}
                        colLabels={itemShortLabels}
                        decimals={1}
                        compact
                      />
                    </div>

                    <div className="flex flex-wrap items-start gap-6">
                      <div>
                        <p className="mb-1.5 text-[11px] font-extrabold text-[#55637F]">
                          Quantity Vector q ({items.length}×1)
                        </p>
                        <MatrixDisplay
                          matrix={Q}
                          rowLabels={itemShortLabels}
                          decimals={1}
                          compact
                        />
                      </div>

                      <div>
                        <p className="mb-1.5 text-[11px] font-extrabold text-[#55637F]">
                          Totals C = P · q ({stores.length}×1)
                        </p>
                        <MatrixDisplay
                          matrix={C}
                          rowLabels={storeShortLabels}
                          decimals={2}
                          compact
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-[#55637F] italic">Add items to see the matrices.</p>
                )}
              </div>

              {/* Dot Product Breakdown */}
              {currentDot && items.length > 0 && (
                <div className="pabili-card p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-base font-extrabold text-[#3F5FA8]">
                      2. Dot Product (p · q)
                    </h3>
                    <select
                      value={safeDotStore}
                      onChange={(e) => setSelectedDotStore(Number(e.target.value))}
                      aria-label="Select store for dot product"
                      className="rounded-xl border-2 border-[#CFDDEE] bg-white px-2.5 py-1 text-[11px] font-bold text-[#26324A] cursor-pointer"
                    >
                      {stores.map((s, idx) => (
                        <option key={s.id} value={idx}>
                          {s.shortName}
                        </option>
                      ))}
                    </select>
                  </div>
                  <p className="text-[#55637F] font-semibold">
                    Each entry in <strong>C</strong> is the dot product of prices and quantities:
                  </p>
                  <div className="rounded-xl border-2 border-[#D9E4F2] bg-[#F3F8FF] p-3 font-mono text-[11px] text-[#26324A] leading-relaxed break-words tabular-nums">
                    {currentDot.terms.map((t, i) => (
                      <span key={t.index}>
                        {i > 0 && ' + '}
                        <span className="text-[#55637F]">
                          ({formatScalar(t.left, 1)}×{formatScalar(t.right, 1)})
                        </span>
                      </span>
                    ))}
                    <div className="mt-2 border-t border-[#CFDDEE] pt-2 font-bold text-[#1B5E3A]">
                      = {formatScalar(currentDot.total, 2)} ({stores[safeDotStore]?.name})
                    </div>
                  </div>
                </div>
              )}

              {/* Transpose P^T */}
              {items.length > 0 && (
                <div className="pabili-card p-4 space-y-2">
                  <h3 className="font-display text-base font-extrabold text-[#3F5FA8]">
                    3. Matrix Transpose (Pᵀ)
                  </h3>
                  <p className="text-[#55637F] font-semibold">
                    Swaps rows and columns to turn the table into Items×Stores ({items.length}×
                    {stores.length}).
                  </p>
                  <MatrixDisplay
                    matrix={transposedPrices}
                    rowLabels={itemShortLabels}
                    colLabels={storeShortLabels}
                    decimals={1}
                    compact
                  />
                </div>
              )}

              {/* Diagonal Scaling Matrix D */}
              {items.length > 0 && (
                <div className="pabili-card p-4 space-y-2">
                  <h3 className="font-display text-base font-extrabold text-[#3F5FA8]">
                    4. Diagonal Scaling Matrix (P&rsquo; = P · D)
                  </h3>
                  <p className="text-[#55637F] font-semibold">
                    {hasWhatIfChanges
                      ? 'The "What If?" sliders place each category multiplier along the diagonal of D.'
                      : 'Currently D = I (all 1s on the diagonal) because no sliders have been adjusted.'}
                  </p>
                  <MatrixDisplay
                    matrix={diagonalMatrix}
                    rowLabels={itemShortLabels}
                    colLabels={itemShortLabels}
                    decimals={2}
                    compact
                  />
                  {hasWhatIfChanges && (
                    <p className="text-[11px] font-bold text-[#55637F]">
                      Example: {stores[0]?.shortName} {items[0]?.name} ={' '}
                      <span className="font-mono">
                        {formatScalar(baselinePrices[0]?.[0] ?? 0, 2)}
                      </span>
                      {' → '}
                      <span className="font-mono text-[#1B5E3A]">
                        {formatScalar(adjustedPrices[0]?.[0] ?? 0, 2)}
                      </span>
                    </p>
                  )}
                </div>
              )}
            </>
          )}

          {/* TAB 2: Gauss-Jordan RREF Step-by-Step */}
          {activeTab === 'rref' && (
            <>
              <div className="pabili-card p-4 space-y-3">
                <h3 className="font-display text-base font-extrabold text-[#3F5FA8]">
                  Augmented System [A | b] → RREF
                </h3>
                <p className="text-[#55637F] font-semibold leading-relaxed">
                  Gauss-Jordan elimination turns each leading entry into 1 and every other number
                  in its column into 0.
                </p>

                {solveResult ? (
                  <div className="grid grid-cols-3 gap-2 rounded-xl border-2 border-[#D9E4F2] bg-[#F3F8FF] p-3 text-[11px]">
                    <div>
                      <span className="text-[#55637F] font-bold block">Rank (A)</span>
                      <span className="font-mono font-bold text-[#26324A]">
                        {solveResult.rankA} / {constraintA[0]?.length ?? 0}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#55637F] font-bold block">Free Vars</span>
                      <span className="font-mono font-bold text-[#26324A]">
                        {solveResult.freeColumns.length === 0
                          ? 'None'
                          : solveResult.freeColumns
                              .map((c: number) => catColLabels[c] ?? `x${c + 1}`)
                              .join(', ')}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#55637F] font-bold block">Type</span>
                      <span className="font-extrabold text-[#1B5E3A] capitalize">
                        {solveResult.status}
                      </span>
                    </div>
                  </div>
                ) : (
                  <p className="text-[#55637F] italic">
                    Enable at least one rule in the Balance tab first.
                  </p>
                )}
              </div>

              {solveResult && steps.length > 0 && (
                <div className="pabili-card p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={stepIdx <= 0 || showAllSteps}
                        onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                        className="pabili-btn pabili-btn-white px-2.5 py-1 text-[11px] cursor-pointer"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" />
                        Previous
                      </button>
                      <button
                        type="button"
                        disabled={stepIdx >= steps.length - 1 || showAllSteps}
                        onClick={() => setStepIdx((i) => Math.min(steps.length - 1, i + 1))}
                        className="pabili-btn pabili-btn-sky px-2.5 py-1 text-[11px] cursor-pointer"
                      >
                        Next
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowAllSteps((prev) => !prev)}
                      className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#3F5FA8] hover:underline cursor-pointer"
                    >
                      <List className="h-3.5 w-3.5" />
                      <span>{showAllSteps ? 'Step-by-step' : `All (${steps.length})`}</span>
                    </button>
                  </div>

                  {showAllSteps ? (
                    <div className="space-y-3">
                      {steps.map((st: any) => (
                        <div
                          key={st.stepNumber}
                          className="rounded-xl border-2 border-[#D9E4F2] bg-[#F3F8FF]/60 p-3 space-y-2"
                        >
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="font-mono text-xs font-bold text-[#3F5FA8]">
                              {st.notation}
                            </span>
                            <span className="text-[10px] font-bold text-[#55637F]">
                              Step {st.stepNumber} / {steps.length - 1}
                            </span>
                          </div>
                          <p className="text-[11px] font-semibold text-[#55637F]">
                            {st.description}
                          </p>
                          <MatrixDisplay
                            matrix={st.matrix}
                            colLabels={[...catColLabels, 'b']}
                            augmentedAtCol={3}
                            highlightPivot={st.pivot}
                            highlightRow={
                              st.type === 'final' ? solveResult.inconsistentRowIndex : null
                            }
                            decimals={2}
                            compact
                          />
                        </div>
                      ))}
                    </div>
                  ) : (
                    currentStep && (
                      <div className="rounded-xl border-2 border-[#8FB4EE] bg-[#F3F8FF]/60 p-4 space-y-3">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="font-mono text-sm font-bold text-[#3F5FA8]">
                            {currentStep.notation}
                          </span>
                          <span className="text-[11px] font-bold text-[#55637F] tabular-nums">
                            Step {currentStep.stepNumber} of {steps.length - 1}
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-[#55637F]">
                          {currentStep.description}
                        </p>
                        <MatrixDisplay
                          matrix={currentStep.matrix}
                          colLabels={[...catColLabels, 'b']}
                          augmentedAtCol={3}
                          highlightPivot={currentStep.pivot}
                          highlightRow={
                            currentStep.type === 'final' ? solveResult.inconsistentRowIndex : null
                          }
                          decimals={2}
                        />
                      </div>
                    )
                  )}
                </div>
              )}

              {constraintB.length > 0 && (
                <div className="text-[11px] font-bold text-[#55637F] px-1">
                  Target vector <strong className="font-mono text-[#26324A]">b</strong> = [
                  {constraintB.map((v) => formatScalar(v, 0)).join(', ')}]
                </div>
              )}
            </>
          )}

          {/* TAB 3: Determinant, Inverse & Unifying Theorem */}
          {activeTab === 'determinant' && (
            <>
              <div className="pabili-card p-4 space-y-2.5">
                <h3 className="font-display text-base font-extrabold text-[#3F5FA8]">
                  Coefficient Matrix A &amp; Determinant
                </h3>
                {constraintA.length > 0 ? (
                  <MatrixDisplay
                    matrix={constraintA}
                    colLabels={catColLabels}
                    decimals={2}
                    prefix="A ="
                  />
                ) : (
                  <p className="text-[#55637F] italic">Enable some rules first.</p>
                )}
              </div>

              {isSquareA && detInfo ? (
                <div className="pabili-card p-4 space-y-3">
                  <div className="flex items-baseline justify-between">
                    <h4 className="font-display text-base font-extrabold text-[#26324A]">det(A)</h4>
                    <span
                      className={`font-mono text-xl font-bold tabular-nums ${
                        Math.abs(detInfo.determinant) < 1e-7
                          ? 'text-[#8A1F3A]'
                          : 'text-[#1B5E3A]'
                      }`}
                    >
                      {formatScalar(detInfo.determinant, 4)}
                    </span>
                  </div>
                  <p className="text-[11px] font-bold text-[#55637F]">Method: {detInfo.method}</p>

                  {detInfo.expansionTerms.length > 0 && (
                    <div className="rounded-xl border-2 border-[#D9E4F2] bg-[#F3F8FF] p-3 space-y-1.5 font-mono text-[11px]">
                      {detInfo.expansionTerms.map((term: any) => (
                        <div key={term.col} className="flex items-center justify-between gap-2">
                          <span className="text-[#55637F]">
                            ({term.sign > 0 ? '+' : '−'}) {formatScalar(term.entry, 2)} × M
                            <sub>1{term.col + 1}</sub>({formatScalar(term.minor, 2)})
                          </span>
                          <span className="font-bold text-[#26324A] tabular-nums">
                            {formatScalar(term.contribution, 2)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-2xl border-2 border-[#E8C95C] bg-[#FFE9A0] p-3.5 text-xs font-bold text-[#6B4E00]">
                  Matrix A is {constraintA.length}×{constraintA[0]?.length ?? 0} (not square), so
                  det(A) and A⁻¹ do not exist. Enable 3 rules in the Balance tab.
                </div>
              )}

              {/* Inverse A^-1 */}
              {isSquareA && (
                <div className="pabili-card p-4 space-y-2.5">
                  <h4 className="font-display text-base font-extrabold text-[#3F5FA8]">
                    Matrix Inverse (A⁻¹)
                  </h4>
                  {solveResult?.inverse ? (
                    <>
                      <p className="text-[#55637F] font-semibold">
                        Computed via [A | I₃] → [I₃ | A⁻¹]. The solution is{' '}
                        <span className="font-mono text-[#26324A]">x = A⁻¹ · b</span>.
                      </p>
                      <MatrixDisplay matrix={solveResult.inverse} decimals={3} prefix="A⁻¹ =" />
                    </>
                  ) : (
                    <div className="rounded-xl border-2 border-[#F0A3B7] bg-[#FFD9E2] p-3 text-[#8A1F3A] font-bold">
                      <strong>Singular Matrix (det(A) = 0):</strong> A⁻¹ does not exist because
                      rules overlap.
                    </div>
                  )}
                </div>
              )}

              {/* Unifying Theorem Checklist */}
              {theorem && (
                <div className="pabili-card p-4 space-y-3">
                  <h4 className="font-display text-base font-extrabold text-[#3F5FA8]">
                    Unifying Theorem (Lesson 2.3)
                  </h4>
                  <p className="text-[11px] font-bold text-[#55637F]">{theorem.summary}</p>
                  <ul className="space-y-2">
                    {[
                      { label: 'A is square (n × n)', ok: theorem.isSquare },
                      { label: 'A is invertible (nonsingular)', ok: theorem.isInvertible },
                      {
                        label: 'det(A) ≠ 0',
                        ok: theorem.determinant !== null && Math.abs(theorem.determinant) > 1e-9,
                      },
                      { label: 'RREF(A) = Identity matrix Iₙ', ok: theorem.rowEquivalentToIdentity },
                      {
                        label: 'A·x = 0 has only the trivial solution',
                        ok: theorem.onlyTrivialHomogeneousSolution,
                      },
                      {
                        label: 'Unique solution for every target b',
                        ok: theorem.uniqueSolutionForEveryB,
                      },
                    ].map((row) => (
                      <li key={row.label} className="flex items-center gap-2 text-xs font-bold">
                        {row.ok ? (
                          <CheckCircle2 className="h-4 w-4 text-[#1B5E3A] shrink-0" />
                        ) : (
                          <XCircle className="h-4 w-4 text-[#8A1F3A] shrink-0" />
                        )}
                        <span className={row.ok ? 'text-[#26324A]' : 'text-[#55637F]'}>
                          {row.label}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
