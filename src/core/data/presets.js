

export const EXCHANGE_RATE_PHP_PER_USD = 56;

export const CATEGORY_LABELS = {
  Produce: 'Produce',
  Protein: 'Protein',
  Pantry: 'Pantry',
  Household: 'Household',
};

export const CATEGORY_SHORT_LABELS = {
  Produce: 'Produce',
  Protein: 'Protein',
  Pantry: 'Pantry',
  Household: 'Household',
};

export const CATEGORY_EMOJI = {
  Produce: '🥬',
  Protein: '🍗',
  Pantry: '🍚',
  Household: '🧼',
};

export const DEFAULT_CATEGORY_ADJUSTMENTS = {
  Produce: 0,
  Protein: 0,
  Pantry: 0,
  Household: 0,
};

export const UNIT_SUGGESTIONS = [
  'pc',
  'kg',
  'dozen',
  'L',
  'pack',
  'can',
  'bottle',
  'bag',
  'bundle',
  'tray',
  'sachet',
  'pouch',
];













/**
 * Rich Filipino grocery / sari-sari / palengke catalog with realistic available brands.
 */
export const CATALOG_ITEMS = [
  // Produce
  {
    key: 'cat-kamatis',
    name: 'Tomatoes',
    category: 'Produce',
    unit: 'kg',
    defaultStep: 0.5,
    basePricePhp: 85,
    availableBrands: ['Local Market', 'SM Bonus', 'Organic / Farm Fresh'],
  },
  {
    key: 'cat-sibuyas',
    name: 'Red Onions',
    category: 'Produce',
    unit: 'kg',
    defaultStep: 0.5,
    basePricePhp: 135,
    availableBrands: ['Local (Nueva Ecija)', 'Imported', 'SM Bonus'],
  },
  {
    key: 'cat-bawang',
    name: 'Garlic',
    category: 'Produce',
    unit: 'kg',
    defaultStep: 0.25,
    basePricePhp: 160,
    availableBrands: ['Local (Ilocos)', 'Imported', 'SM Bonus'],
  },
  {
    key: 'cat-kalamansi',
    name: 'Kalamansi',
    category: 'Produce',
    unit: 'kg',
    defaultStep: 0.25,
    basePricePhp: 80,
    availableBrands: ['Local Market', 'Farm Fresh', 'Puregold Fresh'],
  },
  {
    key: 'cat-kangkong',
    name: 'Kangkong (Water Spinach)',
    category: 'Produce',
    unit: 'bundle',
    defaultStep: 1,
    basePricePhp: 20,
    availableBrands: ['Local Market', 'Organic / Hydroponic'],
  },
  {
    key: 'cat-talong',
    name: 'Eggplant',
    category: 'Produce',
    unit: 'kg',
    defaultStep: 0.5,
    basePricePhp: 95,
    availableBrands: ['Local Market', 'SM Bonus', 'Organic'],
  },
  {
    key: 'cat-patatas',
    name: 'Potatoes',
    category: 'Produce',
    unit: 'kg',
    defaultStep: 0.5,
    basePricePhp: 100,
    availableBrands: ['Local (Benguet)', 'Imported', 'SM Bonus'],
  },
  {
    key: 'cat-mansanas',
    name: 'Apples',
    category: 'Produce',
    unit: 'pc',
    defaultStep: 1,
    basePricePhp: 25,
    availableBrands: ['Fuji', 'Red Delicious', 'Honeycrisp', 'Royal Gala'],
  },
  // Protein
  {
    key: 'cat-sardinas',
    name: 'Sardines (Tomato)',
    category: 'Protein',
    unit: 'can',
    defaultStep: 1,
    basePricePhp: 24,
    availableBrands: ['Mega', '555', 'Ligo', 'Young’s Town', 'Rose Bowl'],
  },
  {
    key: 'cat-tuna',
    name: 'Tuna Flakes',
    category: 'Protein',
    unit: 'can',
    defaultStep: 1,
    basePricePhp: 38,
    availableBrands: ['Century Tuna', 'San Marino', '555', 'Mega Tuna', 'Blue Bay'],
  },
  {
    key: 'cat-corned',
    name: 'Corned Beef',
    category: 'Protein',
    unit: 'can',
    defaultStep: 1,
    basePricePhp: 46,
    availableBrands: ['Purefoods', 'Argentina', 'CDO', 'Highlands', 'Delimondo'],
  },
  {
    key: 'cat-tokwa',
    name: 'Tofu (Tokwa)',
    category: 'Protein',
    unit: 'block',
    defaultStep: 1,
    basePricePhp: 38,
    availableBrands: ['Local Market', 'Mighty Tofu', 'House Foods', 'Puregold Fresh'],
  },
  {
    key: 'cat-bangus',
    name: 'Bangus (Milkfish)',
    category: 'Protein',
    unit: 'kg',
    defaultStep: 0.5,
    basePricePhp: 195,
    availableBrands: ['Dagupan', 'Sarangani Bay', 'Local Market'],
  },
  {
    key: 'cat-baboy',
    name: 'Pork Belly (Liempo)',
    category: 'Protein',
    unit: 'kg',
    defaultStep: 0.5,
    basePricePhp: 360,
    availableBrands: ['Local Market', 'Monterey', 'Magnolia', 'SM Bonus'],
  },
  // Pantry
  {
    key: 'cat-canton',
    name: 'Pancit Canton Original',
    category: 'Pantry',
    unit: 'pack',
    defaultStep: 1,
    basePricePhp: 15,
    availableBrands: ['Lucky Me!', 'Payless', 'Quickchow', 'Nissin Yakisoba'],
  },
  {
    key: 'cat-mami',
    name: 'Instant Mami Chicken',
    category: 'Pantry',
    unit: 'pack',
    defaultStep: 1,
    basePricePhp: 11,
    availableBrands: ['Lucky Me!', 'Payless', 'Ho-Mi', 'Quickchow'],
  },
  {
    key: 'cat-pandesal',
    name: 'Pandesal (6 pcs)',
    category: 'Pantry',
    unit: 'bag',
    defaultStep: 1,
    basePricePhp: 24,
    availableBrands: ['Local Bakery', 'Pan de Manila', 'Gardenia', 'Marby'],
  },
  {
    key: 'cat-toyo',
    name: 'Soy Sauce (200ml)',
    category: 'Pantry',
    unit: 'bottle',
    defaultStep: 1,
    basePricePhp: 16,
    availableBrands: ['Datu Puti', 'Silver Swan', 'Marca Piña', 'UFC', 'Kikkoman'],
  },
  {
    key: 'cat-suka',
    name: 'Vinegar (200ml)',
    category: 'Pantry',
    unit: 'bottle',
    defaultStep: 1,
    basePricePhp: 14,
    availableBrands: ['Datu Puti', 'Silver Swan', 'Marca Piña', 'Sukang Iloco Local'],
  },
  {
    key: 'cat-asukal',
    name: 'White Sugar',
    category: 'Pantry',
    unit: 'kg',
    defaultStep: 0.5,
    basePricePhp: 78,
    availableBrands: ['Local / Repacked', 'Victorias', 'SM Bonus', 'Puregold Basic'],
  },
  {
    key: 'cat-biskwit',
    name: 'SkyFlakes Crackers',
    category: 'Pantry',
    unit: 'pack',
    defaultStep: 1,
    basePricePhp: 8,
    availableBrands: ['M.Y. San', 'Rebisco', 'Fita', 'Nissin'],
  },
  {
    key: 'cat-3in1',
    name: '3-in-1 Coffee (Twin)',
    category: 'Pantry',
    unit: 'sachet',
    defaultStep: 1,
    basePricePhp: 15,
    availableBrands: ['Nescafé', 'Great Taste', 'Kopiko', 'San Mig Coffee'],
  },
  // Household
  {
    key: 'cat-sabon-laba',
    name: 'Laundry Detergent',
    category: 'Household',
    unit: 'sachet',
    defaultStep: 1,
    basePricePhp: 10,
    availableBrands: ['Surf', 'Tide', 'Ariel', 'Breeze', 'Champion'],
  },
  {
    key: 'cat-fabcon',
    name: 'Fabric Conditioner',
    category: 'Household',
    unit: 'sachet',
    defaultStep: 1,
    basePricePhp: 9,
    availableBrands: ['Downy', 'Surf Fabcon', 'Del', 'Champion'],
  },
  {
    key: 'cat-sabon-ligo',
    name: 'Bath Soap',
    category: 'Household',
    unit: 'pc',
    defaultStep: 1,
    basePricePhp: 24,
    availableBrands: ['Safeguard', 'Bioderm', 'Dove', 'Palmolive', 'Silka'],
  },
  {
    key: 'cat-toothpaste',
    name: 'Toothpaste Sachet',
    category: 'Household',
    unit: 'sachet',
    defaultStep: 1,
    basePricePhp: 10,
    availableBrands: ['Colgate', 'Close-Up', 'Pepsodent', 'Hapee'],
  },
  {
    key: 'cat-tissue',
    name: 'Tissue Roll',
    category: 'Household',
    unit: 'roll',
    defaultStep: 1,
    basePricePhp: 22,
    availableBrands: ['Sanicare', 'Femme', 'Kleenex', 'SM Bonus'],
  },
];

export const WEEKLY_DORM_RUN = {
  scenarioName: 'Weekly Dorm Run',
  budgetCap: 2200,
  currency: 'PHP',
  stores: [
    { id: 'sm', name: 'SM Hypermarket', shortName: 'SM' },
    { id: 'puregold', name: 'Puregold', shortName: 'Puregold' },
    { id: 'market', name: 'Local Market', shortName: 'Market' },
  ],
  items: [
    {
      id: 'rice',
      name: 'Rice (Dinorado)',
      category: 'Pantry',
      unit: 'kg',
      quantity: 3,
      selectedBrand: 'Local Market',
      availableBrands: ['Local Market', 'Harvester’s', 'Jordan Farms', 'Doña Maria'],
      prices: { sm: 62, puregold: 58, market: 54 },
      checked: false,
    },
    {
      id: 'eggs',
      name: 'Fresh Eggs',
      category: 'Protein',
      unit: 'dozen',
      quantity: 1,
      selectedBrand: 'Bounty Fresh',
      availableBrands: ['Bounty Fresh', 'Magnolia', 'Local Market', 'SM Bonus'],
      prices: { sm: 108, puregold: 102, market: 96 },
      checked: false,
    },
    {
      id: 'chicken',
      name: 'Chicken Breast',
      category: 'Protein',
      unit: 'kg',
      quantity: 1.5,
      selectedBrand: 'Magnolia',
      availableBrands: ['Magnolia', 'Bounty Fresh', 'Local Market', 'Purefoods'],
      prices: { sm: 235, puregold: 220, market: 205 },
      checked: false,
    },
    {
      id: 'oil',
      name: 'Cooking Oil',
      category: 'Pantry',
      unit: 'L',
      quantity: 1,
      selectedBrand: 'Minola',
      availableBrands: ['Minola', 'Baguio Oil', 'Golden Fiesta', 'Spring'],
      prices: { sm: 132, puregold: 118, market: 115 },
      checked: false,
    },
    {
      id: 'milk',
      name: 'Fresh Milk',
      category: 'Pantry',
      unit: 'L',
      quantity: 2,
      selectedBrand: 'Magnolia',
      availableBrands: ['Magnolia', 'Selecta', 'Alaska', 'Nestlé Fresh Milk', 'Arla'],
      prices: { sm: 98, puregold: 94, market: 105 },
      checked: false,
    },
    {
      id: 'veg',
      name: 'Mixed Vegetables',
      category: 'Produce',
      unit: 'kg',
      quantity: 2,
      selectedBrand: 'Local Market',
      availableBrands: ['Local Market', 'SM Bonus', 'Organic / Farm Fresh'],
      prices: { sm: 120, puregold: 112, market: 85 },
      checked: false,
    },
    {
      id: 'bananas',
      name: 'Lakatan Bananas',
      category: 'Produce',
      unit: 'kg',
      quantity: 1,
      selectedBrand: 'Local Market',
      availableBrands: ['Local Market', 'Dole', 'Del Monte', 'Tagum'],
      prices: { sm: 95, puregold: 88, market: 72 },
      checked: false,
    },
    {
      id: 'coffee',
      name: 'Ground Coffee',
      category: 'Pantry',
      unit: 'pack (250g)',
      quantity: 1,
      selectedBrand: 'Nescafé',
      availableBrands: ['Nescafé', 'Great Taste', 'Kopiko', 'Local Barako'],
      prices: { sm: 195, puregold: 182, market: 175 },
      checked: false,
    },
    {
      id: 'bread',
      name: 'Whole Wheat Bread',
      category: 'Pantry',
      unit: 'loaf',
      quantity: 1,
      selectedBrand: 'Gardenia',
      availableBrands: ['Gardenia', 'Marby', 'Walter', 'Pan de Manila'],
      prices: { sm: 88, puregold: 84, market: 80 },
      checked: false,
    },
    {
      id: 'dishsoap',
      name: 'Dishwashing Liquid',
      category: 'Household',
      unit: 'bottle',
      quantity: 1,
      selectedBrand: 'Joy',
      availableBrands: ['Joy', 'Axion', 'Smart', 'Surf'],
      prices: { sm: 115, puregold: 99, market: 110 },
      checked: false,
    },
  ],
  categoryAdjustments: { ...DEFAULT_CATEGORY_ADJUSTMENTS },
  storeAdjustments: { sm: 0, puregold: 0, market: 0 },
  activeStoreId: 'market',
  matrixView: 'store-item',
};

export const FAMILY_MEAL_PREP = {
  scenarioName: 'Family Meal Prep',
  budgetCap: 4500,
  currency: 'PHP',
  stores: [
    { id: 'sm', name: 'SM Hypermarket', shortName: 'SM' },
    { id: 'puregold', name: 'Puregold', shortName: 'Puregold' },
    { id: 'market', name: 'Local Market', shortName: 'Market' },
  ],
  items: [
    {
      id: 'rice-f',
      name: 'Rice (Sinandomeng)',
      category: 'Pantry',
      unit: 'kg',
      quantity: 10,
      selectedBrand: 'Local Market',
      availableBrands: ['Local Market', 'Harvester’s', 'Jordan Farms', 'Doña Maria'],
      prices: { sm: 60, puregold: 56, market: 52 },
      checked: false,
    },
    {
      id: 'chicken-f',
      name: 'Chicken (Breast & Thigh)',
      category: 'Protein',
      unit: 'kg',
      quantity: 3,
      selectedBrand: 'Magnolia',
      availableBrands: ['Magnolia', 'Bounty Fresh', 'Local Market', 'Purefoods'],
      prices: { sm: 225, puregold: 212, market: 195 },
      checked: false,
    },
    {
      id: 'pork-f',
      name: 'Pork Shoulder (Kasim)',
      category: 'Protein',
      unit: 'kg',
      quantity: 2,
      selectedBrand: 'Local Market',
      availableBrands: ['Local Market', 'Monterey', 'Magnolia', 'SM Bonus'],
      prices: { sm: 345, puregold: 330, market: 310 },
      checked: false,
    },
    {
      id: 'fish-f',
      name: 'Fresh Tilapia',
      category: 'Protein',
      unit: 'kg',
      quantity: 2,
      selectedBrand: 'Local Market',
      availableBrands: ['Local Market', 'SM Bonus', 'Batangas Lake'],
      prices: { sm: 185, puregold: 175, market: 150 },
      checked: false,
    },
    {
      id: 'eggs-f',
      name: 'Eggs (Medium)',
      category: 'Protein',
      unit: 'tray (30 pcs)',
      quantity: 1,
      selectedBrand: 'Local Market',
      availableBrands: ['Local Market', 'Bounty Fresh', 'Magnolia', 'SM Bonus'],
      prices: { sm: 265, puregold: 248, market: 235 },
      checked: false,
    },
    {
      id: 'produce-f',
      name: 'Leafy Greens & Squash',
      category: 'Produce',
      unit: 'kg',
      quantity: 4,
      selectedBrand: 'Local Market',
      availableBrands: ['Local Market', 'SM Bonus', 'Organic / Farm Fresh'],
      prices: { sm: 115, puregold: 104, market: 78 },
      checked: false,
    },
    {
      id: 'garlic-onion-f',
      name: 'Garlic & Red Onions',
      category: 'Produce',
      unit: 'kg',
      quantity: 1.5,
      selectedBrand: 'Local (Ilocos / Nueva Ecija)',
      availableBrands: ['Local (Ilocos / Nueva Ecija)', 'Imported', 'SM Bonus'],
      prices: { sm: 180, puregold: 165, market: 135 },
      checked: false,
    },
    {
      id: 'tomatoes-f',
      name: 'Tomatoes & Potatoes',
      category: 'Produce',
      unit: 'kg',
      quantity: 2,
      selectedBrand: 'Local (Benguet)',
      availableBrands: ['Local (Benguet)', 'Local Market', 'SM Bonus'],
      prices: { sm: 110, puregold: 98, market: 82 },
      checked: false,
    },
    {
      id: 'oil-f',
      name: 'Canola Oil',
      category: 'Pantry',
      unit: 'L',
      quantity: 2,
      selectedBrand: 'Golden Fiesta',
      availableBrands: ['Golden Fiesta', 'Baguio Oil', 'Minola', 'Jolly Heart Mate'],
      prices: { sm: 145, puregold: 132, market: 128 },
      checked: false,
    },
    {
      id: 'coffee-f',
      name: 'Coffee (Refill)',
      category: 'Pantry',
      unit: 'pack (250g)',
      quantity: 2,
      selectedBrand: 'Great Taste',
      availableBrands: ['Great Taste', 'Nescafé', 'Kopiko', 'Local Barako'],
      prices: { sm: 189, puregold: 178, market: 174 },
      checked: false,
    },
    {
      id: 'laundry-f',
      name: 'Laundry Detergent',
      category: 'Household',
      unit: 'pouch',
      quantity: 2,
      selectedBrand: 'Surf',
      availableBrands: ['Surf', 'Tide', 'Ariel', 'Breeze', 'Champion'],
      prices: { sm: 158, puregold: 142, market: 148 },
      checked: false,
    },
  ],
  categoryAdjustments: { ...DEFAULT_CATEGORY_ADJUSTMENTS },
  storeAdjustments: { sm: 0, puregold: 0, market: 0 },
  activeStoreId: 'market',
  matrixView: 'store-item',
};

/**
 * Formats a PHP value into the selected display currency (PHP or USD).
 */
export function formatMoney(amountPhp, currency, decimals = 0) {
  const converted = currency === 'USD' ? amountPhp / EXCHANGE_RATE_PHP_PER_USD : amountPhp;
  const symbol = currency === 'USD' ? '$' : '₱';
  const abs = Math.abs(converted);
  const formatted = abs.toLocaleString('en-US', {
    minimumFractionDigits: currency === 'USD' ? 2 : decimals,
    maximumFractionDigits: currency === 'USD' ? 2 : decimals,
  });
  return converted < -0.005 ? `-${symbol}${formatted}` : `${symbol}${formatted}`;
}

export function getCurrencySymbol(currency) {
  return currency === 'USD' ? '$' : '₱';
}

export function toDisplayAmount(amountPhp, currency) {
  return currency === 'USD'
    ? Number((amountPhp / EXCHANGE_RATE_PHP_PER_USD).toFixed(2))
    : Number(amountPhp.toFixed(2));
}

export function fromDisplayAmount(displayAmount, currency) {
  return currency === 'USD' ? displayAmount * EXCHANGE_RATE_PHP_PER_USD : displayAmount;
}

/**
 * Helper to look up default available brands by item name if an older saved item lacks them.
 */
export function findDefaultBrandsForItem(name) {
  const q = name.trim().toLowerCase();
  const inPresets = [...WEEKLY_DORM_RUN.items, ...FAMILY_MEAL_PREP.items].find(
    (i) => i.name.toLowerCase() === q
  );
  if (inPresets?.availableBrands?.length) return inPresets.availableBrands;

  const inCatalog = CATALOG_ITEMS.find((i) => i.name.toLowerCase() === q);
  if (inCatalog?.availableBrands?.length) return inCatalog.availableBrands;

  return ['Local Market', 'SM Bonus', 'Puregold Basic'];
}

/**
 * Returns a realistic relative price multiplier for Filipino grocery brands
 * so switching brands immediately updates prices across every store.
 */
export function getBrandPriceMultiplier(brand) {
  const b = brand.toLowerCase();
  // Premium / Imported / Organic / Specialty brands (+14% to +42%)
  if (b.includes('delimondo')) return 1.42;
  if (b.includes('doña maria') || b.includes('dona maria')) return 1.32;
  if (b.includes('organic') || b.includes('hydroponic')) return 1.35;
  if (b.includes('kikkoman')) return 1.38;
  if (b.includes('honeycrisp')) return 1.35;
  if (b.includes('arla') || b.includes('nestlé') || b.includes('nestle')) return 1.24;
  if (b.includes('highlands') || b.includes('jordan farms')) return 1.22;
  if (b.includes('dove') || b.includes('kleenex') || b.includes('ariel')) return 1.2;
  if (b.includes('imported') || b.includes('sanicare') || b.includes('tide') || b.includes('downy'))
    return 1.15;
  if (b.includes('monterey') || b.includes('purefoods') || b.includes('san marino')) return 1.14;
  if (b.includes('century tuna') || b.includes('harvester') || b.includes('sarangani') || b.includes('dole'))
    return 1.1;
  if (b.includes('jolly heart') || b.includes('del monte') || b.includes('dagupan')) return 1.08;
  if (b.includes('bounty fresh') || b.includes('magnolia') || b.includes('colgate')) return 1.05;
  if (b.includes('joy') || b.includes('gardenia') || b.includes('nescafé') || b.includes('nescafe'))
    return 1.04;

  // Budget / Local / Value / Store brands (-6% to -18%)
  if (b.includes('sm bonus') || b.includes('puregold basic') || b.includes('puregold fresh'))
    return 0.86;
  if (b.includes('repacked') || b.includes('quickchow') || b.includes('payless') || b.includes('smart'))
    return 0.85;
  if (b.includes('champion') || b.includes('hapee') || b.includes('young’s town') || b.includes('young'))
    return 0.88;
  if (b.includes('pepsodent') || b.includes('del ') || b.includes('marby') || b.includes('walter'))
    return 0.9;
  if (b.includes('local') || b.includes('lokal') || b.includes('cdo') || b.includes('argentina') || b.includes('555'))
    return 0.92;
  if (b.includes('ho-mi') || b.includes('blue bay') || b.includes('axion') || b.includes('bioderm'))
    return 0.93;
  if (b.includes('great taste') || b.includes('kopiko') || b.includes('rebisco') || b.includes('surf'))
    return 0.95;

  return 1.0;
}

/**
 * Generates realistic per-store price maps for every available brand of an item,
 * preserving the exact base store prices for the item's initial selectedBrand.
 */
export function buildBrandPricesForItem(
  basePrices,
  availableBrands,
  selectedBrand
) {
  const baseMult = getBrandPriceMultiplier(selectedBrand || availableBrands[0] || '');
  const map = {};

  for (const brand of availableBrands) {
    if (brand === selectedBrand) {
      map[brand] = { ...basePrices };
    } else {
      const ratio = getBrandPriceMultiplier(brand) / (baseMult || 1);
      const nextStorePrices = {};
      for (const [storeId, price] of Object.entries(basePrices)) {
        nextStorePrices[storeId] = Math.max(1, Math.round(price * ratio));
      }
      map[brand] = nextStorePrices;
    }
  }
  return map;
}

/**
 * Prebuilt Smart Budget Balancer rule templates in plain English.
 */
export function getBalancerRulePreset(
  preset,
  targetBudgetPhp
) {
  const b = Math.max(600, Math.round(targetBudgetPhp));

  if (preset === 'unique') {
    return [
      {
        id: 'total-budget',
        label: 'Total food budget',
        description: 'Produce + Protein + Pantry equals your target budget',
        enabled: true,
        coefficients: [1, 1, 1],
        target: b,
        unit: 'currency',
      },
      {
        id: 'protein-ratio',
        label: 'Protein vs. Produce lead',
        description: 'Spend slightly more on Protein than on Produce',
        enabled: true,
        coefficients: [-1, 1, 0],
        target: Math.round(b * 0.12),
        unit: 'currency',
      },
      {
        id: 'pantry-share',
        label: 'Rice & Pantry balance',
        description: 'Keep Pantry balanced relative to Produce',
        enabled: true,
        coefficients: [-2, 0, 1],
        target: Math.round(b * -0.04),
        unit: 'currency',
      },
    ];
  }

  if (preset === 'infinite') {
    return [
      {
        id: 'total-budget',
        label: 'Total food budget',
        description: 'Produce + Protein + Pantry equals your target budget',
        enabled: true,
        coefficients: [1, 1, 1],
        target: b,
        unit: 'currency',
      },
      {
        id: 'protein-produce',
        label: 'Combined fresh foods',
        description: 'Produce + Protein equals 65% of your food budget',
        enabled: true,
        coefficients: [1, 1, 0],
        target: Math.round(b * 0.65),
        unit: 'currency',
      },
      {
        id: 'pantry-share',
        label: 'Rice & Pantry balance',
        description: 'Enable this rule to lock in one exact split',
        enabled: false,
        coefficients: [-1, 0, 1],
        target: Math.round(b * 0.05),
        unit: 'currency',
      },
    ];
  }

  if (preset === 'inconsistent') {
    return [
      {
        id: 'total-budget',
        label: 'Total food budget',
        description: 'Produce + Protein + Pantry should match your total budget',
        enabled: true,
        coefficients: [1, 1, 1],
        target: b,
        unit: 'currency',
      },
      {
        id: 'fresh-sum',
        label: 'Fresh foods target (too high)',
        description: 'Produce + Protein is set to 75% of the budget',
        enabled: true,
        coefficients: [1, 1, 0],
        target: Math.round(b * 0.75),
        unit: 'currency',
      },
      {
        id: 'pantry-conflict',
        label: 'Pantry target (conflict!)',
        description: 'Adding 45% for Pantry pushes the total to 120%',
        enabled: true,
        coefficients: [0, 0, 1],
        target: Math.round(b * 0.45),
        unit: 'currency',
      },
    ];
  }

  // singular (det = 0, overlapping rules)
  return [
    {
      id: 'total-budget',
      label: 'Total food budget',
      description: 'Produce + Protein + Pantry equals your target budget',
      enabled: true,
      coefficients: [1, 1, 1],
      target: b,
      unit: 'currency',
    },
    {
      id: 'double-budget',
      label: '2× Total budget (duplicate)',
      description: 'Exact double of Rule 1 — adds no new information',
      enabled: true,
      coefficients: [2, 2, 2],
      target: b * 2,
      unit: 'currency',
    },
    {
      id: 'protein-lead',
      label: 'Protein vs. Produce lead',
      description: 'Protein spending is 10% higher than Produce',
      enabled: true,
      coefficients: [-1, 1, 0],
      target: Math.round(b * 0.1),
      unit: 'currency',
    },
  ];
}
