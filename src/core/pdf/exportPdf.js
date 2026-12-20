import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

import { CATEGORY_LABELS, toDisplayAmount } from '../data/presets';

/**
 * Formats amounts using ASCII-safe currency prefixes for jsPDF's built-in Helvetica font,
 * since the Unicode peso sign (₱) is not included in standard PDF base fonts.
 */
function formatPdfMoney(amountPhp, currency) {
  const val = toDisplayAmount(amountPhp, currency);
  const abs = Math.abs(val);
  const formatted = abs.toLocaleString('en-PH', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
  return val < -0.005 ? `-PHP ${formatted}` : `PHP ${formatted}`;
}

export function exportPlanToPdf(
  plan,
  options
) {
  const { stores, items, currency, budgetCap, scenarioName, categoryAdjustments } = plan;
  const doc = new jsPDF({
    orientation: stores.length > 3 ? 'landscape' : 'portrait',
    unit: 'pt',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const marginX = 36;
  const contentW = pageWidth - marginX * 2;

  const effectiveMatrix = options?.adjustedPrices
    ? options.adjustedPrices
    : stores.map((store) =>
        items.map((item) => {
          const base = Math.max(0, Number(item.prices[store.id] ?? 0));
          const pct = categoryAdjustments?.[item.category] ?? 0;
          return base * (1 + pct / 100);
        })
      );

  const storeTotals = stores.map((_, sIdx) =>
    items.reduce((sum, item, idx) => sum + (effectiveMatrix[sIdx]?.[idx] ?? 0) * item.quantity, 0)
  );
  const cheapestIdx = storeTotals.reduce(
    (best, total, idx) => (total < storeTotals[best] ? idx : best),
    0
  );
  const bestStore = stores[cheapestIdx];
  const bestTotal = storeTotals[cheapestIdx] ?? 0;
  const remaining = budgetCap - bestTotal;
  const maxStoreTotal = storeTotals.length > 0 ? Math.max(...storeTotals) : 0;
  const savings = Math.max(0, maxStoreTotal - bestTotal);

  // Header Banner
  doc.setFillColor(207, 227, 255);
  doc.roundedRect(marginX, 28, contentW, 60, 10, 10, 'F');
  doc.setDrawColor(143, 180, 238);
  doc.setLineWidth(1.5);
  doc.roundedRect(marginX, 28, contentW, 60, 10, 10, 'S');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(63, 95, 168);
  doc.text('Pabili', marginX + 16, 54);

  doc.setFontSize(12);
  doc.setTextColor(38, 50, 74);
  doc.text(scenarioName || 'Grocery Budget Plan', marginX + 16, 74);

  const dateStr = new Date().toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(85, 99, 127);
  doc.text(`Generated: ${dateStr}`, pageWidth - marginX - 14, 52, { align: 'right' });
  doc.text(
    `Items: ${items.length}  |  Stores: ${stores.length}`,
    pageWidth - marginX - 14,
    70,
    { align: 'right' }
  );

  // 4 Summary KPI Boxes
  const kpiTop = 102;
  const kpiGap = 8;
  const kpiW = (contentW - kpiGap * 3) / 4;
  const kpiH = 46;

  const kpis




 = [
    {
      label: 'TOTAL COST',
      value: formatPdfMoney(bestTotal, currency),
      fill: [255, 233, 160],
      ink: [107, 78, 0],
    },
    {
      label: 'BUDGET CAP',
      value: formatPdfMoney(budgetCap, currency),
      fill: [230, 222, 255],
      ink: [67, 51, 125],
    },
    {
      label: remaining >= 0 ? 'BUDGET LEFT' : 'OVER BUDGET BY',
      value: formatPdfMoney(Math.abs(remaining), currency),
      fill: remaining >= 0 ? [211, 242, 224] : [255, 217, 226],
      ink: remaining >= 0 ? [27, 94, 58] : [138, 31, 58],
    },
    {
      label: 'BEST STORE',
      value: bestStore ? bestStore.shortName : '-',
      fill: [207, 227, 255],
      ink: [63, 95, 168],
    },
  ];

  kpis.forEach((kpi, i) => {
    const x = marginX + i * (kpiW + kpiGap);
    doc.setFillColor(...kpi.fill);
    doc.roundedRect(x, kpiTop, kpiW, kpiH, 7, 7, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(85, 99, 127);
    doc.text(kpi.label, x + 10, kpiTop + 16);
    doc.setFontSize(11);
    doc.setTextColor(...kpi.ink);
    doc.text(kpi.value, x + 10, kpiTop + 34, { maxWidth: kpiW - 20 });
  });

  // Table Header & Rows
  const head = [
    ['Item', 'Category', 'Qty', ...stores.map((s) => s.shortName), 'Subtotal (Best)'],
  ];

  const body = items.map((item, idx) => {
    const labelParts = [item.name];
    if (item.selectedBrand) labelParts.push(`[${item.selectedBrand}]`);
    const line1 = labelParts.join(' ');
    const fullName = item.note ? `${line1}\n(${item.note})` : line1;

    const unitPrices = stores.map((_, sIdx) => effectiveMatrix[sIdx]?.[idx] ?? 0);
    const minUnit = unitPrices.length > 0 ? Math.min(...unitPrices) : 0;
    const subtotal = minUnit * item.quantity;

    return [
      fullName,
      CATEGORY_LABELS[item.category],
      `${item.quantity} ${item.unit}`,
      ...unitPrices.map((p) => formatPdfMoney(p, currency)),
      formatPdfMoney(subtotal, currency),
    ];
  });

  const bestSubtotalSum = items.reduce((sum, item, idx) => {
    const unitPrices = stores.map((_, sIdx) => effectiveMatrix[sIdx]?.[idx] ?? 0);
    const minUnit = unitPrices.length > 0 ? Math.min(...unitPrices) : 0;
    return sum + minUnit * item.quantity;
  }, 0);

  const foot = [
    [
      `TOTAL (${items.length} items)`,
      '',
      '',
      ...storeTotals.map((t) => formatPdfMoney(t, currency)),
      formatPdfMoney(bestSubtotalSum, currency),
    ],
  ];

  autoTable(doc, {
    startY: kpiTop + kpiH + 16,
    head,
    body,
    foot,
    theme: 'grid',
    margin: { left: marginX, right: marginX },
    styles: {
      font: 'helvetica',
      fontSize: 8.5,
      cellPadding: 6,
      textColor: [38, 50, 74],
      lineColor: [217, 228, 242],
      lineWidth: 0.75,
    },
    headStyles: {
      fillColor: [63, 95, 168],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      halign: 'left',
    },
    footStyles: {
      fillColor: [211, 242, 224],
      textColor: [27, 94, 58],
      fontStyle: 'bold',
    },
    alternateRowStyles: {
      fillColor: [243, 248, 255],
    },
    columnStyles: {
      0: { cellWidth: 'auto', fontStyle: 'bold' },
      2: { halign: 'center' },
      ...Object.fromEntries(stores.map((_, i) => [3 + i, { halign: 'right' }])),
      [3 + stores.length]: { halign: 'right', fontStyle: 'bold' },
    },
  });

  const finalY =
    (doc ).lastAutoTable?.finalY ??
    kpiTop + kpiH + 80;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(85, 99, 127);
  const currencyNote = 'All prices are shown in Philippine Pesos (PHP).';
  const savingsNote =
    bestStore && savings > 0.5
      ? `Save ${formatPdfMoney(savings, currency)} by shopping at ${bestStore.name} instead of the highest-priced store.`
      : '';
  doc.text([savingsNote, currencyNote].filter(Boolean).join('  '), marginX, finalY + 20);

  const safeName = (options?.filenamePrefix || scenarioName || 'plan')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  doc.save(`pabili-${safeName || 'plan'}.pdf`);
}
