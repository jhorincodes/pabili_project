/**
 * @fileoverview CartMatrix Linear Algebra Engine (Built from scratch)
 *
 * Zero external math dependencies. Implements the core concepts from
 * Math 018 (Linear Algebra with Simulation Software, Lessons 1.1 – 2.4):
 *   - Lesson 1.1: Vectors in R^n (addition, subtraction, scalar multiplication)
 *   - Lesson 1.2: Dot products, norms, distances, angles, orthogonality
 *   - Lesson 1.3: Matrix operations & multiplication (C = PQ)
 *   - Lesson 2.1: Linear systems, Elementary Row Operations, REF & RREF (Gauss-Jordan)
 *   - Lesson 2.2: Existence/uniqueness of solutions, matrix inverses (A^-1)
 *   - Lesson 2.3: Transpose (P^T), diagonal scaling matrices (D), Unifying Theorem
 *   - Lesson 2.4: Determinants (row-reduction & Laplace cofactor expansion)
 *
 * Every key function includes plain-language context linking the math
 * directly to grocery planning inside CartMatrix.
 */

export const EPSILON = 1e-9;

// ---------------------------------------------------------------------------
// Formatting & Validation Helpers
// ---------------------------------------------------------------------------

/**
 * Eliminates floating-point noise near zero (including -0).
 * @param {number} value
 * @param {number} [eps=EPSILON]
 * @returns {number}
 */
export function cleanZero(value, eps = EPSILON) {
  if (Math.abs(value) < eps) return 0;
  const rounded = Math.round(value);
  if (Math.abs(value - rounded) < eps) return rounded === 0 ? 0 : rounded;
  return value;
}

/**
 * Formats a scalar cleanly for human-readable row operation descriptions.
 * @param {number} value
 * @param {number} [decimals=2]
 * @returns {string}
 */
export function formatScalar(value, decimals = 2) {
  const cleaned = cleanZero(value);
  if (Number.isInteger(cleaned)) return String(cleaned);
  return cleaned.toFixed(decimals).replace(/\.?0+$/, '');
}

/**
 * Returns a deep copy of a 2D numeric matrix.
 * @param {number[][]} matrix
 * @returns {number[][]}
 */
export function cloneMatrix(matrix) {
  assertValidMatrix(matrix, 'matrix');
  return matrix.map((row) => row.map((v) => cleanZero(Number(v))));
}

/**
 * Returns the dimensions { rows, cols } of a matrix.
 * @param {number[][]} matrix
 * @returns {{ rows: number, cols: number }}
 */
export function getDimensions(matrix) {
  assertValidMatrix(matrix, 'matrix');
  return { rows: matrix.length, cols: matrix[0].length };
}

/**
 * Validates that an input is a non-empty rectangular 2D array of finite numbers.
 * @param {number[][]} matrix
 * @param {string} [label='matrix']
 */
export function assertValidMatrix(matrix, label = 'matrix') {
  if (!Array.isArray(matrix) || matrix.length === 0) {
    throw new Error(`${label} must be a non-empty 2D array.`);
  }
  const cols = matrix[0]?.length;
  if (!Array.isArray(matrix[0]) || cols === 0) {
    throw new Error(`${label} rows must be non-empty arrays.`);
  }
  for (let r = 0; r < matrix.length; r++) {
    if (!Array.isArray(matrix[r]) || matrix[r].length !== cols) {
      throw new Error(`${label} must be rectangular (row ${r + 1} has mismatched length).`);
    }
    for (let c = 0; c < cols; c++) {
      if (typeof matrix[r][c] !== 'number' || Number.isNaN(matrix[r][c]) || !Number.isFinite(matrix[r][c])) {
        throw new Error(`${label}[${r}][${c}] must be a finite number.`);
      }
    }
  }
}

/**
 * Validates that an input is a non-empty 1D array of finite numbers.
 * @param {number[]} vector
 * @param {string} [label='vector']
 */
export function assertValidVector(vector, label = 'vector') {
  if (!Array.isArray(vector) || vector.length === 0) {
    throw new Error(`${label} must be a non-empty array.`);
  }
  for (let i = 0; i < vector.length; i++) {
    if (typeof vector[i] !== 'number' || Number.isNaN(vector[i]) || !Number.isFinite(vector[i])) {
      throw new Error(`${label}[${i}] must be a finite number.`);
    }
  }
}

// ---------------------------------------------------------------------------
// Lesson 1.1 & 1.2: Vectors, Dot Products, Norms & Orthogonality
// ---------------------------------------------------------------------------

/**
 * Vector addition: u + v
 * @param {number[]} u
 * @param {number[]} v
 * @returns {number[]}
 */
export function addVectors(u, v) {
  assertValidVector(u, 'u');
  assertValidVector(v, 'v');
  if (u.length !== v.length) {
    throw new Error(`Vector dimension mismatch: ${u.length} vs ${v.length}.`);
  }
  return u.map((val, i) => cleanZero(val + v[i]));
}

/**
 * Vector subtraction: u - v
 * @param {number[]} u
 * @param {number[]} v
 * @returns {number[]}
 */
export function subtractVectors(u, v) {
  assertValidVector(u, 'u');
  assertValidVector(v, 'v');
  if (u.length !== v.length) {
    throw new Error(`Vector dimension mismatch: ${u.length} vs ${v.length}.`);
  }
  return u.map((val, i) => cleanZero(val - v[i]));
}

/**
 * Scalar multiplication: c * v
 * @param {number} scalar
 * @param {number[]} v
 * @returns {number[]}
 */
export function scaleVector(scalar, v) {
  assertValidVector(v, 'v');
  return v.map((val) => cleanZero(scalar * val));
}

/**
 * Vector dot product (inner product): u · v = Σ u_i * v_i
 *
 * CartMatrix connection:
 *   Total cost of a grocery basket at one store is p · q, where
 *   p is the store's unit-price vector and q is the item quantity vector.
 *
 * @param {number[]} u
 * @param {number[]} v
 * @returns {number}
 */
export function dotProduct(u, v) {
  assertValidVector(u, 'u');
  assertValidVector(v, 'v');
  if (u.length !== v.length) {
    throw new Error(`Dot product requires vectors of equal length (${u.length} vs ${v.length}).`);
  }
  let sum = 0;
  for (let i = 0; i < u.length; i++) {
    sum += u[i] * v[i];
  }
  return cleanZero(sum);
}

/**
 * Returns both the dot product value and the per-item term breakdown
 * for transparent display in the Math Inspector.
 *
 * @param {number[]} u
 * @param {number[]} v
 * @returns {{ value: number, terms: Array<{ index: number, left: number, right: number, product: number }> }}
 */
export function dotProductWithSteps(u, v) {
  assertValidVector(u, 'u');
  assertValidVector(v, 'v');
  if (u.length !== v.length) {
    throw new Error(`Dot product requires vectors of equal length (${u.length} vs ${v.length}).`);
  }
  const terms = [];
  let sum = 0;
  for (let i = 0; i < u.length; i++) {
    const product = cleanZero(u[i] * v[i]);
    sum += u[i] * v[i];
    terms.push({ index: i, left: cleanZero(u[i]), right: cleanZero(v[i]), product });
  }
  return { value: cleanZero(sum), terms };
}

/**
 * Euclidean norm (length): ||v|| = sqrt(v · v)
 * @param {number[]} v
 * @returns {number}
 */
export function vectorNorm(v) {
  return cleanZero(Math.sqrt(dotProduct(v, v)));
}

/**
 * Euclidean distance: d(u, v) = ||u - v||
 * @param {number[]} u
 * @param {number[]} v
 * @returns {number}
 */
export function vectorDistance(u, v) {
  return vectorNorm(subtractVectors(u, v));
}

/**
 * Normalizes a non-zero vector to unit length: v / ||v||
 * @param {number[]} v
 * @returns {number[]}
 */
export function normalizeVector(v) {
  const norm = vectorNorm(v);
  if (norm < EPSILON) {
    throw new Error('Cannot normalize the zero vector.');
  }
  return scaleVector(1 / norm, v);
}

/**
 * Returns the angle (in radians and degrees) between two non-zero vectors.
 * @param {number[]} u
 * @param {number[]} v
 * @returns {{ radians: number, degrees: number, cosine: number, orthogonal: boolean }}
 */
export function angleBetweenVectors(u, v) {
  const normU = vectorNorm(u);
  const normV = vectorNorm(v);
  if (normU < EPSILON || normV < EPSILON) {
    throw new Error('Angle is undefined for the zero vector.');
  }
  const dp = dotProduct(u, v);
  const cosine = Math.max(-1, Math.min(1, dp / (normU * normV)));
  const radians = Math.acos(cosine);
  return {
    radians: cleanZero(radians),
    degrees: cleanZero((radians * 180) / Math.PI),
    cosine: cleanZero(cosine),
    orthogonal: Math.abs(dp) < EPSILON,
  };
}

// ---------------------------------------------------------------------------
// Lesson 1.3 & 2.3: Matrix Builders, Classification & Basic Operations
// ---------------------------------------------------------------------------

/**
 * Creates an m × n matrix filled with a constant value (default 0).
 * @param {number} rows
 * @param {number} cols
 * @param {number} [fill=0]
 * @returns {number[][]}
 */
export function createMatrix(rows, cols, fill = 0) {
  if (rows <= 0 || cols <= 0) {
    throw new Error('Matrix dimensions must be positive integers.');
  }
  return Array.from({ length: rows }, () => Array.from({ length: cols }, () => fill));
}

/**
 * Creates the n × n identity matrix I_n.
 * @param {number} size
 * @returns {number[][]}
 */
export function identityMatrix(size) {
  if (size <= 0) throw new Error('Identity matrix size must be positive.');
  return Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (__, c) => (r === c ? 1 : 0))
  );
}

/**
 * Creates a square diagonal matrix D from a vector of diagonal entries.
 *
 * CartMatrix connection:
 *   Powers the What-If Price Simulator — e.g. multiplying by diag(1.10, 0.85, ...)
 *   applies +10% inflation to Produce and a -15% promo to Pantry in one operation.
 *
 * @param {number[]} diagonalEntries
 * @returns {number[][]}
 */
export function diagonalMatrix(diagonalEntries) {
  assertValidVector(diagonalEntries, 'diagonalEntries');
  const n = diagonalEntries.length;
  return Array.from({ length: n }, (_, r) =>
    Array.from({ length: n }, (__, c) => (r === c ? cleanZero(diagonalEntries[r]) : 0))
  );
}

/**
 * Matrix addition: A + B
 * @param {number[][]} A
 * @param {number[][]} B
 * @returns {number[][]}
 */
export function addMatrices(A, B) {
  const dimA = getDimensions(A);
  const dimB = getDimensions(B);
  if (dimA.rows !== dimB.rows || dimA.cols !== dimB.cols) {
    throw new Error(`Matrix addition size mismatch: ${dimA.rows}x${dimA.cols} vs ${dimB.rows}x${dimB.cols}.`);
  }
  return A.map((row, r) => row.map((val, c) => cleanZero(val + B[r][c])));
}

/**
 * Matrix subtraction: A - B
 * @param {number[][]} A
 * @param {number[][]} B
 * @returns {number[][]}
 */
export function subtractMatrices(A, B) {
  const dimA = getDimensions(A);
  const dimB = getDimensions(B);
  if (dimA.rows !== dimB.rows || dimA.cols !== dimB.cols) {
    throw new Error(`Matrix subtraction size mismatch: ${dimA.rows}x${dimA.cols} vs ${dimB.rows}x${dimB.cols}.`);
  }
  return A.map((row, r) => row.map((val, c) => cleanZero(val - B[r][c])));
}

/**
 * Scalar multiplication of a matrix: c * A
 * @param {number} scalar
 * @param {number[][]} A
 * @returns {number[][]}
 */
export function scaleMatrix(scalar, A) {
  assertValidMatrix(A, 'A');
  return A.map((row) => row.map((val) => cleanZero(scalar * val)));
}

/**
 * Matrix multiplication: C = A * B
 * If A is m × p and B is p × n, result C is m × n where C[i][j] = row_i(A) · col_j(B).
 *
 * CartMatrix connection:
 *   Stacking m stores into price matrix P (m × n) and k basket scenarios into
 *   quantity matrix Q (n × k), C = P * Q computes every store's total cost in one pass.
 *
 * @param {number[][]} A
 * @param {number[][]} B
 * @returns {number[][]}
 */
export function multiplyMatrices(A, B) {
  const dimA = getDimensions(A);
  const dimB = getDimensions(B);
  if (dimA.cols !== dimB.rows) {
    throw new Error(
      `Incompatible matrix dimensions for multiplication: (${dimA.rows}×${dimA.cols}) × (${dimB.rows}×${dimB.cols}).`
    );
  }
  const result = createMatrix(dimA.rows, dimB.cols, 0);
  for (let i = 0; i < dimA.rows; i++) {
    for (let j = 0; j < dimB.cols; j++) {
      let sum = 0;
      for (let k = 0; k < dimA.cols; k++) {
        sum += A[i][k] * B[k][j];
      }
      result[i][j] = cleanZero(sum);
    }
  }
  return result;
}

/**
 * Matrix transpose: A^T where (A^T)[i][j] = A[j][i].
 *
 * CartMatrix connection:
 *   Flips the Store × Item price matrix P into the Item × Store comparison view P^T.
 *
 * @param {number[][]} matrix
 * @returns {number[][]}
 */
export function transpose(matrix) {
  const { rows, cols } = getDimensions(matrix);
  return Array.from({ length: cols }, (_, c) =>
    Array.from({ length: rows }, (__, r) => cleanZero(matrix[r][c]))
  );
}

/**
 * Checks whether two matrices are equal within a tolerance.
 * @param {number[][]} A
 * @param {number[][]} B
 * @param {number} [eps=EPSILON]
 * @returns {boolean}
 */
export function matricesEqual(A, B, eps = EPSILON) {
  const dimA = getDimensions(A);
  const dimB = getDimensions(B);
  if (dimA.rows !== dimB.rows || dimA.cols !== dimB.cols) return false;
  for (let r = 0; r < dimA.rows; r++) {
    for (let c = 0; c < dimA.cols; c++) {
      if (Math.abs(A[r][c] - B[r][c]) > eps) return false;
    }
  }
  return true;
}

/** @param {number[][]} A */
export function isSquare(A) {
  const { rows, cols } = getDimensions(A);
  return rows === cols;
}

/** @param {number[][]} A */
export function isSymmetric(A, eps = EPSILON) {
  return isSquare(A) && matricesEqual(A, transpose(A), eps);
}

/** @param {number[][]} A */
export function isDiagonal(A, eps = EPSILON) {
  if (!isSquare(A)) return false;
  const n = A.length;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (r !== c && Math.abs(A[r][c]) > eps) return false;
    }
  }
  return true;
}

/** @param {number[][]} A */
export function isUpperTriangular(A, eps = EPSILON) {
  if (!isSquare(A)) return false;
  const n = A.length;
  for (let r = 1; r < n; r++) {
    for (let c = 0; c < r; c++) {
      if (Math.abs(A[r][c]) > eps) return false;
    }
  }
  return true;
}

/** @param {number[][]} A */
export function isLowerTriangular(A, eps = EPSILON) {
  if (!isSquare(A)) return false;
  const n = A.length;
  for (let r = 0; r < n; r++) {
    for (let c = r + 1; c < n; c++) {
      if (Math.abs(A[r][c]) > eps) return false;
    }
  }
  return true;
}

// ---------------------------------------------------------------------------
// Lesson 2.1: Gauss-Jordan Elimination & RREF (with step-by-step ERO log)
// ---------------------------------------------------------------------------

/**
 * @typedef {Object} RowOperationStep
 * @property {number} stepNumber
 * @property {'initial' | 'swap' | 'scale' | 'replace' | 'final'} type
 * @property {string} notation - Mathematical shorthand, e.g. "R2 ← R2 - 2·R1"
 * @property {string} description - Human-readable explanation of the row operation
 * @property {{ row: number, col: number } | null} pivot
 * @property {number[][]} matrix - Snapshot of the matrix after this step
 */

/**
 * Converts a matrix to Reduced Row Echelon Form (RREF) via Gauss-Jordan
 * elimination, using partial pivoting for numerical stability and recording
 * every Elementary Row Operation (ERO) as a human-readable step.
 *
 * Also captures the intermediate Row Echelon Form (REF) snapshot before
 * back-elimination clears entries above each leading 1.
 *
 * @param {number[][]} inputMatrix
 * @param {Object} [options]
 * @param {boolean} [options.augmented=false] - Treat the last column as the constant vector b (no pivots placed there)
 * @param {number} [options.pivotColLimit] - Custom exclusive upper bound on columns allowed to hold pivots
 * @param {number} [options.eps=EPSILON] - Zero threshold
 * @returns {{
 *   matrix: number[][],
 *   ref: number[][],
 *   steps: RowOperationStep[],
 *   pivotColumns: number[],
 *   freeColumns: number[],
 *   rank: number,
 *   rowSwaps: number,
 *   scaleProduct: number,
 *   pivotPositions: Array<{ row: number, col: number }>
 * }}
 */
export function rref(inputMatrix, options = {}) {
  const { augmented = false, eps = EPSILON } = options;
  const mat = cloneMatrix(inputMatrix);
  const { rows, cols } = getDimensions(mat);
  const maxPivotCol =
    typeof options.pivotColLimit === 'number'
      ? Math.min(options.pivotColLimit, cols)
      : augmented
        ? cols - 1
        : cols;

  /** @type {RowOperationStep[]} */
  const steps = [
    {
      stepNumber: 0,
      type: 'initial',
      notation: 'Start',
      description: augmented
        ? 'Initial augmented matrix [A | b] representing the budget rules.'
        : 'Initial matrix before row reduction.',
      pivot: null,
      matrix: cloneMatrix(mat),
    },
  ];

  const pivotColumns = [];
  const pivotPositions = [];
  let leadRow = 0;
  let rowSwaps = 0;
  let scaleProduct = 1;
  let stepCounter = 1;

  // --- Phase 1: Forward Elimination (to Row Echelon Form with leading 1s) ---
  for (let col = 0; col < maxPivotCol && leadRow < rows; col++) {
    // Partial pivoting: pick the row with largest absolute value in this column
    let pivotRow = leadRow;
    let maxAbs = Math.abs(mat[leadRow][col]);
    for (let r = leadRow + 1; r < rows; r++) {
      const candidate = Math.abs(mat[r][col]);
      if (candidate > maxAbs) {
        maxAbs = candidate;
        pivotRow = r;
      }
    }

    if (maxAbs < eps) {
      // Column has no non-zero pivot below leadRow -> free variable column
      continue;
    }

    // 1. Row Swap (R_lead <-> R_pivot) if needed
    if (pivotRow !== leadRow) {
      const temp = mat[leadRow];
      mat[leadRow] = mat[pivotRow];
      mat[pivotRow] = temp;
      rowSwaps++;
      steps.push({
        stepNumber: stepCounter++,
        type: 'swap',
        notation: `R${leadRow + 1} ↔ R${pivotRow + 1}`,
        description: `Swap row ${leadRow + 1} and row ${pivotRow + 1} to place the largest pivot (${formatScalar(mat[leadRow][col])}) on top.`,
        pivot: { row: leadRow, col },
        matrix: cloneMatrix(mat),
      });
    }

    // 2. Row Scaling (make leading entry equal to 1)
    const pivotVal = mat[leadRow][col];
    if (Math.abs(pivotVal - 1) > eps) {
      for (let c = col; c < cols; c++) {
        mat[leadRow][c] = cleanZero(mat[leadRow][c] / pivotVal, eps);
      }
      mat[leadRow][col] = 1;
      scaleProduct *= pivotVal;
      steps.push({
        stepNumber: stepCounter++,
        type: 'scale',
        notation: `R${leadRow + 1} ← (1 / ${formatScalar(pivotVal)})·R${leadRow + 1}`,
        description: `Divide row ${leadRow + 1} by ${formatScalar(pivotVal)} to create a leading 1 in column ${col + 1}.`,
        pivot: { row: leadRow, col },
        matrix: cloneMatrix(mat),
      });
    }

    // 3. Eliminate entries BELOW the pivot (forward elimination)
    for (let r = leadRow + 1; r < rows; r++) {
      const factor = mat[r][col];
      if (Math.abs(factor) > eps) {
        for (let c = col; c < cols; c++) {
          mat[r][c] = cleanZero(mat[r][c] - factor * mat[leadRow][c], eps);
        }
        mat[r][col] = 0;
        const sign = factor > 0 ? '−' : '+';
        const absFactor = formatScalar(Math.abs(factor));
        const term = absFactor === '1' ? `R${leadRow + 1}` : `${absFactor}·R${leadRow + 1}`;
        steps.push({
          stepNumber: stepCounter++,
          type: 'replace',
          notation: `R${r + 1} ← R${r + 1} ${sign} ${term}`,
          description: `Eliminate entry below the pivot in row ${r + 1}, column ${col + 1}.`,
          pivot: { row: leadRow, col },
          matrix: cloneMatrix(mat),
        });
      }
    }

    pivotColumns.push(col);
    pivotPositions.push({ row: leadRow, col });
    leadRow++;
  }

  const refSnapshot = cloneMatrix(mat);

  // --- Phase 2: Back-Elimination (Gauss-Jordan: clear ABOVE each leading 1) ---
  for (let i = pivotPositions.length - 1; i >= 0; i--) {
    const { row: pRow, col: pCol } = pivotPositions[i];
    for (let r = pRow - 1; r >= 0; r--) {
      const factor = mat[r][pCol];
      if (Math.abs(factor) > eps) {
        for (let c = pCol; c < cols; c++) {
          mat[r][c] = cleanZero(mat[r][c] - factor * mat[pRow][c], eps);
        }
        mat[r][pCol] = 0;
        const sign = factor > 0 ? '−' : '+';
        const absFactor = formatScalar(Math.abs(factor));
        const term = absFactor === '1' ? `R${pRow + 1}` : `${absFactor}·R${pRow + 1}`;
        steps.push({
          stepNumber: stepCounter++,
          type: 'replace',
          notation: `R${r + 1} ← R${r + 1} ${sign} ${term}`,
          description: `Clear entry above the leading 1 in row ${r + 1}, column ${pCol + 1}.`,
          pivot: { row: pRow, col: pCol },
          matrix: cloneMatrix(mat),
        });
      }
    }
  }

  const freeColumns = [];
  for (let c = 0; c < maxPivotCol; c++) {
    if (!pivotColumns.includes(c)) freeColumns.push(c);
  }

  const finalMatrix = cloneMatrix(mat);
  steps.push({
    stepNumber: stepCounter,
    type: 'final',
    notation: 'RREF',
    description: 'Reduced Row Echelon Form reached. Solutions can now be read directly.',
    pivot: null,
    matrix: cloneMatrix(finalMatrix),
  });

  return {
    matrix: finalMatrix,
    ref: refSnapshot,
    steps,
    pivotColumns,
    freeColumns,
    rank: pivotColumns.length,
    rowSwaps,
    scaleProduct: cleanZero(scaleProduct, eps),
    pivotPositions,
  };
}

// ---------------------------------------------------------------------------
// Lesson 2.4: Determinants (Row-Reduction & Cofactor Expansion)
// ---------------------------------------------------------------------------

/**
 * Computes the determinant of a square matrix using elementary row operations
 * (Gauss elimination to upper-triangular form).
 *
 * Properties applied (Lesson 2.4):
 *   - Swapping two rows negates det(A)
 *   - Scaling a row by c multiplies det(A) by c
 *   - Row replacement leaves det(A) unchanged
 *   - det(triangular) = product of main diagonal entries
 *
 * Time complexity: O(n^3) — fast and accurate for any practical matrix size.
 *
 * @param {number[][]} matrix
 * @param {number} [eps=EPSILON]
 * @returns {number}
 */
export function determinant(matrix, eps = EPSILON) {
  if (!isSquare(matrix)) {
    throw new Error('Determinant is only defined for square matrices.');
  }
  const n = matrix.length;
  if (n === 1) return cleanZero(matrix[0][0], eps);
  if (n === 2) return cleanZero(matrix[0][0] * matrix[1][1] - matrix[0][1] * matrix[1][0], eps);

  const mat = cloneMatrix(matrix);
  let sign = 1;

  for (let col = 0; col < n; col++) {
    // Partial pivot selection
    let pivotRow = col;
    let maxAbs = Math.abs(mat[col][col]);
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(mat[r][col]) > maxAbs) {
        maxAbs = Math.abs(mat[r][col]);
        pivotRow = r;
      }
    }

    if (maxAbs < eps) {
      return 0; // Zero pivot means singular matrix (det = 0)
    }

    if (pivotRow !== col) {
      const temp = mat[col];
      mat[col] = mat[pivotRow];
      mat[pivotRow] = temp;
      sign *= -1;
    }

    const pivotVal = mat[col][col];
    for (let r = col + 1; r < n; r++) {
      const factor = mat[r][col] / pivotVal;
      if (Math.abs(factor) > eps) {
        for (let c = col; c < n; c++) {
          mat[r][c] -= factor * mat[col][c];
        }
      }
    }
  }

  let det = sign;
  for (let i = 0; i < n; i++) {
    det *= mat[i][i];
  }
  return cleanZero(det, eps);
}

/**
 * Returns the (n-1)×(n-1) submatrix obtained by deleting row i and column j.
 * Used for Laplace cofactor expansion (Lesson 2.4).
 *
 * @param {number[][]} matrix
 * @param {number} rowToRemove
 * @param {number} colToRemove
 * @returns {number[][]}
 */
export function submatrix(matrix, rowToRemove, colToRemove) {
  assertValidMatrix(matrix, 'matrix');
  return matrix
    .filter((_, r) => r !== rowToRemove)
    .map((row) => row.filter((__, c) => c !== colToRemove));
}

/**
 * Computes minor M_ij and cofactor C_ij = (-1)^(i+j) * M_ij (0-indexed i, j).
 * @param {number[][]} matrix
 * @param {number} i
 * @param {number} j
 * @returns {{ minor: number, sign: number, cofactor: number }}
 */
export function cofactor(matrix, i, j) {
  if (!isSquare(matrix)) {
    throw new Error('Cofactors are only defined for square matrices.');
  }
  const minorVal = determinant(submatrix(matrix, i, j));
  const sign = (i + j) % 2 === 0 ? 1 : -1;
  return {
    minor: cleanZero(minorVal),
    sign,
    cofactor: cleanZero(sign * minorVal),
  };
}

/**
 * Computes determinant via Laplace cofactor expansion along row 0 (best for
 * small matrices up to 5×5 when showing textbook steps in the Math Inspector).
 *
 * @param {number[][]} matrix
 * @returns {{ determinant: number, method: string, expansionTerms: Array<{ col: number, entry: number, sign: number, minor: number, cofactor: number, contribution: number }> }}
 */
export function determinantWithExplanation(matrix) {
  if (!isSquare(matrix)) {
    throw new Error('Determinant is only defined for square matrices.');
  }
  const n = matrix.length;
  if (n === 1) {
    const val = cleanZero(matrix[0][0]);
    return { determinant: val, method: '1×1 direct', expansionTerms: [] };
  }
  if (n === 2) {
    const ad = cleanZero(matrix[0][0] * matrix[1][1]);
    const bc = cleanZero(matrix[0][1] * matrix[1][0]);
    return {
      determinant: cleanZero(ad - bc),
      method: '2×2 formula (ad − bc)',
      expansionTerms: [
        { col: 0, entry: matrix[0][0], sign: 1, minor: matrix[1][1], cofactor: matrix[1][1], contribution: ad },
        { col: 1, entry: matrix[0][1], sign: -1, minor: matrix[1][0], cofactor: -matrix[1][0], contribution: -bc },
      ],
    };
  }
  if (n <= 5) {
    const terms = [];
    let total = 0;
    for (let j = 0; j < n; j++) {
      const entry = cleanZero(matrix[0][j]);
      const cf = cofactor(matrix, 0, j);
      const contribution = cleanZero(entry * cf.cofactor);
      total += entry * cf.cofactor;
      terms.push({ col: j, entry, sign: cf.sign, minor: cf.minor, cofactor: cf.cofactor, contribution });
    }
    return {
      determinant: cleanZero(total),
      method: 'Cofactor expansion along Row 1',
      expansionTerms: terms,
    };
  }
  return {
    determinant: determinant(matrix),
    method: 'Row reduction (upper-triangular product)',
    expansionTerms: [],
  };
}

// ---------------------------------------------------------------------------
// Lesson 2.2: Matrix Inverse via Gauss-Jordan Elimination on [A | I_n]
// ---------------------------------------------------------------------------

/**
 * Computes the inverse A^-1 of a square matrix using Gauss-Jordan elimination
 * on the augmented matrix [A | I_n] → [I_n | A^-1].
 *
 * If A is singular (det(A) = 0), returns invertible: false with a clear explanation.
 *
 * @param {number[][]} matrix
 * @param {number} [eps=EPSILON]
 * @returns {{
 *   invertible: boolean,
 *   inverse: number[][] | null,
 *   determinant: number,
 *   reason: string,
 *   steps: RowOperationStep[],
 *   augmentedInitial: number[][],
 *   augmentedFinal: number[][]
 * }}
 */
export function inverse(matrix, eps = EPSILON) {
  if (!isSquare(matrix)) {
    throw new Error('Matrix inverse is only defined for square matrices.');
  }
  const n = matrix.length;
  const det = determinant(matrix, eps);
  const id = identityMatrix(n);
  const augmentedInitial = matrix.map((row, r) => [...row.map((v) => cleanZero(v, eps)), ...id[r]]);

  const reduction = rref(augmentedInitial, { pivotColLimit: n, eps });
  const leftReduced = reduction.matrix.map((row) => row.slice(0, n));
  const isIdentityOnLeft = matricesEqual(leftReduced, id, eps);

  if (!isIdentityOnLeft || Math.abs(det) < eps) {
    return {
      invertible: false,
      inverse: null,
      determinant: det,
      reason: 'Two of your rules overlap — remove or change one rule to get a single answer.',
      steps: reduction.steps,
      augmentedInitial,
      augmentedFinal: reduction.matrix,
    };
  }

  const inv = reduction.matrix.map((row) => row.slice(n).map((v) => cleanZero(v, eps)));
  return {
    invertible: true,
    inverse: inv,
    determinant: det,
    reason: 'Matrix is nonsingular (det(A) ≠ 0); unique inverse A⁻¹ exists.',
    steps: reduction.steps,
    augmentedInitial,
    augmentedFinal: reduction.matrix,
  };
}

// ---------------------------------------------------------------------------
// Lesson 2.2: Linear System Solver (A * x = b)
// ---------------------------------------------------------------------------

/**
 * Plain-English status messages for non-technical shoppers.
 */
export const PLAIN_LANGUAGE_STATUS = {
  unique: 'Exact plan found!',
  inconsistent:
    "Your category targets don't match your total budget — try adjusting one target.",
  infinite:
    'Multiple combinations work! Use the slider to choose your preference.',
  singular:
    'Two of your rules overlap — remove or change one rule to get a single answer.',
};

/**
 * Solves the linear system A * x = b using Gauss-Jordan elimination on [A | b].
 *
 * Classifies the system into:
 *   - 'unique': consistent, no free variables (every column of A has a pivot)
 *   - 'infinite': consistent, at least one free variable (parametric form returned)
 *   - 'inconsistent': row [0 ... 0 | c] with c ≠ 0 (no solution exists)
 *
 * Also flags singular square matrices (det(A) = 0) and checks whether all
 * solved quantities are non-negative (realistic for grocery shopping).
 *
 * @param {number[][]} A - Coefficient matrix (m × n)
 * @param {number[]} b - Target constants vector (length m)
 * @param {Object} [options]
 * @param {number} [options.eps=EPSILON]
 * @param {number} [options.singularTolerance=1e-7]
 * @returns {{
 *   status: 'unique' | 'infinite' | 'inconsistent',
 *   plainLanguage: string,
 *   solution: number[] | null,
 *   parametricForm: { particular: number[], freeIndices: number[], directions: Array<{ freeIndex: number, vector: number[] }> } | null,
 *   hasNegativeValues: boolean,
 *   augmentedMatrix: number[][],
 *   rref: number[][],
 *   ref: number[][],
 *   steps: RowOperationStep[],
 *   pivotColumns: number[],
 *   freeColumns: number[],
 *   rankA: number,
 *   rankAugmented: number,
 *   inconsistentRowIndex: number | null,
 *   isSquare: boolean,
 *   determinant: number | null,
 *   isSingular: boolean,
 *   inverse: number[][] | null,
 *   residual: number | null
 * }}
 */
export function solveLinearSystem(A, b, options = {}) {
  const { eps = EPSILON, singularTolerance = 1e-7 } = options;
  const { rows: m, cols: n } = getDimensions(A);
  assertValidVector(b, 'b');
  if (b.length !== m) {
    throw new Error(`Row count mismatch: A has ${m} rows, but b has ${b.length} entries.`);
  }

  // Build augmented matrix [A | b]
  const augmentedMatrix = A.map((row, r) => [...row.map((v) => cleanZero(v, eps)), cleanZero(b[r], eps)]);
  const reduction = rref(augmentedMatrix, { augmented: true, eps });
  const R = reduction.matrix;

  // Check consistency: any row [0 0 ... 0 | c] with c ≠ 0?
  let inconsistentRowIndex = null;
  let rankAugmented = reduction.rank;
  for (let r = 0; r < m; r++) {
    const allZeroCoeffs = R[r].slice(0, n).every((val) => Math.abs(val) < eps);
    const rhs = R[r][n];
    if (allZeroCoeffs && Math.abs(rhs) >= eps) {
      if (inconsistentRowIndex === null) inconsistentRowIndex = r;
      rankAugmented = Math.max(rankAugmented, reduction.rank + 1);
    }
  }

  const square = m === n;
  const det = square ? determinant(A, eps) : null;
  const singular = square && Math.abs(det) < singularTolerance;
  let inv = null;
  if (square && !singular) {
    const invResult = inverse(A, eps);
    inv = invResult.invertible ? invResult.inverse : null;
  }

  // Case 1: Inconsistent (No solution)
  if (inconsistentRowIndex !== null) {
    return {
      status: 'inconsistent',
      plainLanguage: singular ? PLAIN_LANGUAGE_STATUS.singular : PLAIN_LANGUAGE_STATUS.inconsistent,
      solution: null,
      parametricForm: null,
      hasNegativeValues: false,
      augmentedMatrix,
      rref: R,
      ref: reduction.ref,
      steps: reduction.steps,
      pivotColumns: reduction.pivotColumns,
      freeColumns: reduction.freeColumns,
      rankA: reduction.rank,
      rankAugmented,
      inconsistentRowIndex,
      isSquare: square,
      determinant: det,
      isSingular: singular,
      inverse: inv,
      residual: null,
    };
  }

  // Build particular solution (free variables set to 0)
  const particular = new Array(n).fill(0);
  reduction.pivotPositions.forEach(({ row, col }) => {
    particular[col] = cleanZero(R[row][n], eps);
  });

  // Case 2: Unique solution (no free variables)
  if (reduction.freeColumns.length === 0) {
    const Ax = multiplyMatrices(A, particular.map((v) => [v])).map((row) => row[0]);
    const residual = vectorNorm(subtractVectors(Ax, b));
    return {
      status: 'unique',
      plainLanguage: PLAIN_LANGUAGE_STATUS.unique,
      solution: particular,
      parametricForm: null,
      hasNegativeValues: particular.some((v) => v < -eps),
      augmentedMatrix,
      rref: R,
      ref: reduction.ref,
      steps: reduction.steps,
      pivotColumns: reduction.pivotColumns,
      freeColumns: [],
      rankA: reduction.rank,
      rankAugmented: reduction.rank,
      inconsistentRowIndex: null,
      isSquare: square,
      determinant: det,
      isSingular: singular,
      inverse: inv,
      residual: cleanZero(residual, eps),
    };
  }

  // Case 3: Infinitely many solutions (at least one free variable)
  const directions = reduction.freeColumns.map((freeCol) => {
    const vec = new Array(n).fill(0);
    vec[freeCol] = 1;
    reduction.pivotPositions.forEach(({ row, col }) => {
      vec[col] = cleanZero(-R[row][freeCol], eps);
    });
    return { freeIndex: freeCol, vector: vec };
  });

  const Ax = multiplyMatrices(A, particular.map((v) => [v])).map((row) => row[0]);
  const residual = vectorNorm(subtractVectors(Ax, b));

  return {
    status: 'infinite',
    plainLanguage: singular ? PLAIN_LANGUAGE_STATUS.singular : PLAIN_LANGUAGE_STATUS.infinite,
    solution: particular,
    parametricForm: {
      particular,
      freeIndices: reduction.freeColumns,
      directions,
    },
    hasNegativeValues: particular.some((v) => v < -eps),
    augmentedMatrix,
    rref: R,
    ref: reduction.ref,
    steps: reduction.steps,
    pivotColumns: reduction.pivotColumns,
    freeColumns: reduction.freeColumns,
    rankA: reduction.rank,
    rankAugmented: reduction.rank,
    inconsistentRowIndex: null,
    isSquare: square,
    determinant: det,
    isSingular: singular,
    inverse: inv,
    residual: cleanZero(residual, eps),
  };
}

/**
 * Evaluates a specific solution from a parametric solution set given user
 * slider values for each free variable:
 *   x(t) = x_particular + Σ t_k * direction_k
 *
 * @param {{ particular: number[], freeIndices: number[], directions: Array<{ freeIndex: number, vector: number[] }> }} parametricForm
 * @param {Record<number, number>} freeValues - Map from free variable index to chosen scalar t
 * @returns {number[]}
 */
export function evaluateParametricSolution(parametricForm, freeValues = {}) {
  let result = [...parametricForm.particular];
  for (const { freeIndex, vector } of parametricForm.directions) {
    const t = Number(freeValues[freeIndex] ?? 0);
    if (Math.abs(t) > EPSILON) {
      result = addVectors(result, scaleVector(t, vector));
    }
  }
  return result.map((v) => cleanZero(v));
}

// ---------------------------------------------------------------------------
// Lesson 2.3: Unifying Theorem (Invertible Matrix Theorem) Checker
// ---------------------------------------------------------------------------

/**
 * Evaluates all equivalent conditions of the Unifying Theorem for a square
 * matrix A (Lesson 2.3) so instructors/students can inspect them side by side.
 *
 * @param {number[][]} A
 * @returns {{
 *   isSquare: boolean,
 *   size: number | null,
 *   isInvertible: boolean,
 *   determinant: number | null,
 *   rank: number,
 *   rowEquivalentToIdentity: boolean,
 *   onlyTrivialHomogeneousSolution: boolean,
 *   uniqueSolutionForEveryB: boolean,
 *   summary: string
 * }}
 */
export function unifyingTheoremCheck(A) {
  const { rows, cols } = getDimensions(A);
  if (rows !== cols) {
    const red = rref(A);
    return {
      isSquare: false,
      size: null,
      isInvertible: false,
      determinant: null,
      rank: red.rank,
      rowEquivalentToIdentity: false,
      onlyTrivialHomogeneousSolution: red.freeColumns.length === 0,
      uniqueSolutionForEveryB: false,
      summary: `Matrix is ${rows}×${cols} (non-square). The Unifying Theorem applies only to square matrices.`,
    };
  }
  const n = rows;
  const det = determinant(A);
  const red = rref(A);
  const isId = matricesEqual(red.matrix, identityMatrix(n));
  const nonZeroDet = Math.abs(det) > EPSILON;
  const isInvertible = isId && nonZeroDet && red.rank === n;

  return {
    isSquare: true,
    size: n,
    isInvertible,
    determinant: det,
    rank: red.rank,
    rowEquivalentToIdentity: isId,
    onlyTrivialHomogeneousSolution: red.freeColumns.length === 0,
    uniqueSolutionForEveryB: isInvertible,
    summary: isInvertible
      ? `All conditions hold: A is invertible, det(A) = ${formatScalar(det)} ≠ 0, and RREF(A) = I${n}.`
      : `Singular matrix: det(A) = ${formatScalar(det)}, rank = ${red.rank}/${n}. Two or more rules overlap.`,
  };
}

// ---------------------------------------------------------------------------
// CartMatrix Domain Helpers (Direct Applications of the Matrix Engine)
// ---------------------------------------------------------------------------

/**
 * Computes store totals using matrix multiplication C = P * Q and returns
 * per-store dot-product breakdowns for the Math Inspector.
 *
 * @param {number[][]} priceMatrix - P (m stores × n items)
 * @param {number[]} quantities - q (length n items)
 * @returns {{
 *   costMatrix: number[][],
 *   totals: number[],
 *   cheapestIndex: number,
 *   mostExpensiveIndex: number,
 *   maxSavings: number,
 *   dotBreakdowns: Array<{ storeIndex: number, total: number, terms: Array<{ index: number, left: number, right: number, product: number }> }>,
 *   transposedPrices: number[][]
 * }}
 */
export function computeStoreTotals(priceMatrix, quantities) {
  const { rows: m, cols: n } = getDimensions(priceMatrix);
  assertValidVector(quantities, 'quantities');
  if (quantities.length !== n) {
    throw new Error(`Price matrix has ${n} items, but quantity vector has ${quantities.length}.`);
  }

  // Column matrix Q (n × 1)
  const Q = quantities.map((q) => [cleanZero(q)]);
  // C = P * Q (m × 1)
  const costMatrix = multiplyMatrices(priceMatrix, Q);
  const totals = costMatrix.map((row) => cleanZero(row[0]));

  const dotBreakdowns = priceMatrix.map((storePrices, storeIndex) => {
    const dp = dotProductWithSteps(storePrices, quantities);
    return { storeIndex, total: dp.value, terms: dp.terms };
  });

  let cheapestIndex = 0;
  let mostExpensiveIndex = 0;
  for (let i = 1; i < totals.length; i++) {
    if (totals[i] < totals[cheapestIndex]) cheapestIndex = i;
    if (totals[i] > totals[mostExpensiveIndex]) mostExpensiveIndex = i;
  }

  return {
    costMatrix,
    totals,
    cheapestIndex,
    mostExpensiveIndex,
    maxSavings: cleanZero(totals[mostExpensiveIndex] - totals[cheapestIndex]),
    dotBreakdowns,
    transposedPrices: transpose(priceMatrix),
  };
}

/**
 * Applies percentage multipliers using a diagonal scaling matrix D.
 *
 *   - axis = 'item':  P' = P * D_items  (e.g. Produce +10%, Pantry -15%)
 *   - axis = 'store': P' = D_stores * P (e.g. Store A member discount -5%)
 *
 * @param {number[][]} priceMatrix - P (m stores × n items)
 * @param {number[]} multipliers - e.g. [1.10, 0.85, 1.0, ...]
 * @param {'item' | 'store'} [axis='item']
 * @returns {{
 *   diagonalMatrix: number[][],
 *   adjustedPrices: number[][],
 *   deltaMatrix: number[][],
 *   formula: string
 * }}
 */
export function applyPriceMultipliers(priceMatrix, multipliers, axis = 'item') {
  const { rows: m, cols: n } = getDimensions(priceMatrix);
  assertValidVector(multipliers, 'multipliers');
  const D = diagonalMatrix(multipliers);

  let adjustedPrices;
  let formula;
  if (axis === 'item') {
    if (multipliers.length !== n) {
      throw new Error(`Expected ${n} item multipliers, received ${multipliers.length}.`);
    }
    adjustedPrices = multiplyMatrices(priceMatrix, D);
    formula = "P' = P · D";
  } else {
    if (multipliers.length !== m) {
      throw new Error(`Expected ${m} store multipliers, received ${multipliers.length}.`);
    }
    adjustedPrices = multiplyMatrices(D, priceMatrix);
    formula = "P' = D · P";
  }

  return {
    diagonalMatrix: D,
    adjustedPrices,
    deltaMatrix: subtractMatrices(adjustedPrices, priceMatrix),
    formula,
  };
}

/**
 * Computes the cost change of switching a single item from one store to another
 * using a sparse delta vector: Δcost = (p_to - p_from) * q_item.
 *
 * @param {number[][]} priceMatrix
 * @param {number[]} quantities
 * @param {number} itemIndex
 * @param {number} fromStoreIndex
 * @param {number} toStoreIndex
 * @returns {{ deltaPerUnit: number, totalDelta: number, deltaVector: number[] }}
 */
export function computeItemSwapDelta(priceMatrix, quantities, itemIndex, fromStoreIndex, toStoreIndex) {
  const { cols: n } = getDimensions(priceMatrix);
  const deltaPerUnit = cleanZero(priceMatrix[toStoreIndex][itemIndex] - priceMatrix[fromStoreIndex][itemIndex]);
  const deltaVector = Array.from({ length: n }, (_, i) => (i === itemIndex ? deltaPerUnit : 0));
  const totalDelta = dotProduct(deltaVector, quantities);
  return { deltaPerUnit, totalDelta, deltaVector };
}

/**
 * Detects redundant (linearly dependent) constraint rows in a linear system A * x = b
 * by row-reducing A^T so pivot columns of A^T correspond to independent rows of A.
 *
 * Helps shoppers understand which budget rule overlaps with another.
 *
 * @param {number[][]} A
 * @param {string[]} [rowLabels=[]]
 * @returns {{
 *   independentRowIndices: number[],
 *   redundantRowIndices: number[],
 *   redundantLabels: string[]
 * }}
 */
export function detectRedundantConstraints(A, rowLabels = []) {
  const { rows: m } = getDimensions(A);
  const AT = transpose(A);
  const reduction = rref(AT);
  const independentRowIndices = reduction.pivotColumns;
  const redundantRowIndices = [];
  for (let r = 0; r < m; r++) {
    if (!independentRowIndices.includes(r)) {
      redundantRowIndices.push(r);
    }
  }
  const redundantLabels = redundantRowIndices.map((idx) => rowLabels[idx] || `Rule ${idx + 1}`);
  return { independentRowIndices, redundantRowIndices, redundantLabels };
}
