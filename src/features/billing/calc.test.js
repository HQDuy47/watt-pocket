// Run: npm test
import assert from 'node:assert';
import { calcBill } from './calc.js';

assert.strictEqual(calcBill(0, 8).total, 0);
assert.strictEqual(calcBill(50, 0).subtotal, 50 * 1901);
// 250 kWh = 100×1901 + 100×2289 + 50×2894 = 563700, VAT 8% = 45096
const r = calcBill(250, 8);
assert.strictEqual(r.subtotal, 563700);
assert.strictEqual(r.vat, 45096);
assert.strictEqual(r.lines.length, 3);
// 800 kWh reaches tier 5: 190100 + 228900 + 578800 + 1036800 + 100×3844
assert.strictEqual(calcBill(800, 0).subtotal, 190100 + 228900 + 578800 + 1036800 + 384400);
console.log('ok');
