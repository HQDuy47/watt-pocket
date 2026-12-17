// Chạy: node calc.test.js
const assert = require('assert');
const { tinhTien } = require('./calc.js');

assert.strictEqual(tinhTien(0, 8).tong, 0);
assert.strictEqual(tinhTien(50, 0).truocThue, 50 * 1901);
// 250 kWh = 100×1901 + 100×2289 + 50×2894 = 563700, VAT 8% = 45096
const r = tinhTien(250, 8);
assert.strictEqual(r.truocThue, 563700);
assert.strictEqual(r.thue, 45096);
assert.strictEqual(r.dong.length, 3);
// 800 kWh chạm bậc 5: 190100 + 228900 + 578800 + 1036800 + 100×3844
assert.strictEqual(tinhTien(800, 0).truocThue, 190100 + 228900 + 578800 + 1036800 + 384400);
console.log('ok');
