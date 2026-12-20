# Pabili: plan your basket before you spend
A friendly grocery budget planner for supermarkets and local markets that
compares store prices, checks nutrition facts, and balances your budget
using Linear Algebra. It is built for MATH 018 Long Exam 2
(Linear Algebra Programming Project). Store totals (`C = P q`), what-if
price changes (`P D q`), and the budget balancer (Gauss-Jordan elimination,
determinant, and inverse) are all computed by code written from scratch,
with no math libraries.


## 1. How to run the program

### Option A: Just open the app (no install)
Requirements: any modern web browser (Chrome, Edge, Safari).
No other installation, no build step, no libraries to download.
  1. Download or unzip the project folder `pabili`.
  2. Open the built file `index.html` (or `dist/index.html`) by double-clicking it, or drag it into a browser window.
  3. That's it. The app runs fully offline.
    *(If you are online, it also loads Google Fonts for nicer text. Offline, it falls back to system fonts.)*

### Option B: Run from the source code
Requirements: Node.js 20 or newer and npm.
(If not installed, try open Powershell and paste this command) 
winget install OpenJS.NodeJS.LTS

1. Open a terminal inside the project folder.
2. Install the packages:

        npm install --legacy-peer-deps

3. Start the local test server:

        npm run dev

4. Open the link shown in the terminal (usually `http://localhost:5173`).

### Option C: Build your own single file
1. Do steps 1 and 2 from Option B.
2. Run:

        npm run build

3. The finished app is created at `dist/index.html`. It is one readable,
   non-minified file, so you can open it directly or share it.
4. To test the finished build, run `npm run preview`.

### Commands at a glance

| Command | What it does |
|---|---|
| `npm install --legacy-peer-deps` | Installs the packages |
| `npm run dev` | Starts the local test server |
| `npm run build` | Creates `dist/index.html` |
| `npm run preview` | Opens the built app for testing |

## 2. How to use the app
1. On the front screen, meet the cats and tap the button to continue to your basket.
2. Choose a store at the top. Prices change per store, and you can add or edit
   stores in the store manager.
3. Set your budget.
4. Pick a ready-made basket (Dorm Run or Family Meal Prep), or browse
   the catalog and tap "Add" on each product. Use "−" and "+" to change the quantity.
5. Check the summary cards at the top. They show your basket total and how much
   budget is left.
6. Open each tab to explore your basket:
    - Basket: your items, quantities, the product catalog, and nutrition facts.
    - Compare: the same basket priced in every store (`C = P q`), plus a
      what-if simulator where you can raise or lower prices (`P D q`) and see
      how the totals change.
    - Balance: the budget balancer. It splits your budget across categories
      by solving a system of equations with Gauss-Jordan elimination (RREF).
    - Aisle: your shopping checklist to tick off while you shop.
7. Open the Math Inspector to see the actual Linear Algebra behind your
   basket: the matrices, each RREF step, and the determinant and inverse.
8. Tap the PDF button to export your list and results as a PDF.

## 3. The Linear Algebra used
| Feature | Linear Algebra concept |
|---|---|
| Store totals | Matrix-vector product `C = P q` (prices `P`, quantities `q`) |
| What-if simulator | Diagonal scaling matrix `D`, computed as `P D q` |
| Budget balancer | Gauss-Jordan elimination (RREF) on an augmented matrix |
| Solvability check | Determinant (a determinant of 0 means no unique split) |
| Exact solution | Matrix inverse |
| Nutrition totals | Dot products of nutrition values and quantities |
All of this lives in `src/core/math/linearAlgebra.js`.


## 4. Tools and libraries
| Tool | Used for |
|---|---|
| React 19 | The screens |
| TypeScript | Types for the screens |
| Vite + `vite-plugin-singlefile` | Dev server, and building everything into one HTML file |
| Tailwind CSS 4 | Styling |
| lucide-react | Icons |
| jsPDF + jspdf-autotable | PDF export |
The Linear Algebra itself uses no math library. It is plain JavaScript.

## 5. Notes and credits
- Prices are estimates for planning only, not live store prices.
- The Linear Algebra and data layer is plain JavaScript (ES modules). The screens use React.
- The `.d.ts` files next to the JS modules only describe their types for the
  TypeScript screens. They are not run.
- If `npm install` shows a peer dependency error, use the `--legacy-peer-deps` flag as shown above.
- The built file is intentionally not minified so the code stays readable for checking.
