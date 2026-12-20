import { formatScalar } from '../../core/math/linearAlgebra.js';

interface MatrixDisplayProps {
  matrix: number[][];
  rowLabels?: string[];
  colLabels?: string[];
  decimals?: number;
  augmentedAtCol?: number;
  highlightPivot?: { row: number; col: number } | null;
  highlightRow?: number | null;
  prefix?: string;
  compact?: boolean;
}

export function MatrixDisplay({
  matrix,
  rowLabels,
  colLabels,
  decimals = 2,
  augmentedAtCol,
  highlightPivot = null,
  highlightRow = null,
  prefix,
  compact = false,
}: MatrixDisplayProps) {
  if (!matrix || matrix.length === 0) return null;
  const cols = matrix[0].length;

  return (
    <div className="overflow-x-auto pb-1">
      <div className="inline-flex items-center gap-2.5 align-middle">
        {prefix && (
          <span className="font-mono text-xs font-semibold text-[#3F5FA8] whitespace-nowrap">
            {prefix}
          </span>
        )}
        <div className="inline-flex flex-col">
          {colLabels && colLabels.length === cols && (
            <div
              className="flex items-end mb-1"
              style={{ paddingLeft: rowLabels ? '68px' : '12px', paddingRight: '12px' }}
            >
              {colLabels.map((label, c) => (
                <div
                  key={c}
                  className={`${compact ? 'w-14 text-[10px]' : 'w-16 text-[11px]'} text-center font-bold text-[#55637F] truncate px-0.5`}
                  title={label}
                >
                  {label}
                </div>
              ))}
            </div>
          )}
          <div className="inline-flex items-stretch">
            {rowLabels && (
              <div className="flex flex-col justify-around pr-2 text-right">
                {rowLabels.map((label, r) => (
                  <span
                    key={r}
                    className={`${compact ? 'text-[10px]' : 'text-[11px]'} font-bold text-[#55637F] whitespace-nowrap max-w-[64px] truncate`}
                    title={label}
                  >
                    {label}
                  </span>
                ))}
              </div>
            )}
            <div
              className="matrix-bracket bg-[#F3F8FF]/60 rounded-lg"
              style={{
                gridTemplateColumns: `repeat(${cols}, minmax(${compact ? '48px' : '56px'}, auto))`,
                rowGap: compact ? '2px' : '4px',
                columnGap: compact ? '4px' : '6px',
              }}
            >
              {matrix.map((row, r) =>
                row.map((val, c) => {
                  const isPivot = highlightPivot?.row === r && highlightPivot?.col === c;
                  const isHighlightRow = highlightRow === r;
                  const isAugBoundary = typeof augmentedAtCol === 'number' && c === augmentedAtCol;

                  return (
                    <span
                      key={`${r}-${c}`}
                      className={`font-mono tabular-nums text-right px-1.5 py-0.5 rounded-md ${
                        compact ? 'text-[11px]' : 'text-xs'
                      } ${
                        isPivot
                          ? 'bg-[#FFE9A0] text-[#26324A] font-bold'
                          : isHighlightRow
                            ? 'bg-[#FFD9E2] text-[#8A1F3A] font-semibold'
                            : 'text-[#26324A]'
                      } ${isAugBoundary ? 'border-l-2 border-dashed border-[#8FB4EE] pl-2.5' : ''}`}
                    >
                      {formatScalar(val, decimals)}
                    </span>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
