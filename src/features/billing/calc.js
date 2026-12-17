// Vietnam residential electricity tariff, 5 tiers, effective 2026-11-01 (Decision 2892/QĐ-BCT), VND/kWh, before VAT.
// When prices change, only edit this table.
export const TIERS = [
  { upTo: 100, price: 1901 },
  { upTo: 200, price: 2289 },
  { upTo: 400, price: 2894 },
  { upTo: 700, price: 3456 },
  { upTo: Infinity, price: 3844 },
];

export function calcBill(kwh, vatPercent) {
  const lines = [];
  let from = 0, remaining = kwh, subtotal = 0;
  for (const t of TIERS) {
    if (remaining <= 0) break;
    const units = Math.min(remaining, t.upTo - from);
    lines.push({ from: from + 1, to: t.upTo, units, price: t.price, amount: units * t.price });
    subtotal += units * t.price;
    remaining -= units;
    from = t.upTo;
  }
  const vat = Math.round(subtotal * vatPercent / 100);
  return { lines, subtotal, vat, total: subtotal + vat };
}
