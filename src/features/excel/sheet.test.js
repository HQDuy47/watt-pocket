// Run: npm test. Builds a sheet in the landlord's layout, reads it back, and checks every field survives.
import assert from 'node:assert';
import ExcelJS from 'exceljs';
import { buildWorkbook, readWorkbook } from './sheet.js';

// A 1×1 PNG stands in for a meter photo.
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
const photo = { buffer: png, extension: 'png', width: 300, height: 400 };

const data = {
  rate: 4000,
  rooms: [
    { name: 'Room A', start: { reading: 100, date: '2026-11-05', photo }, end: { reading: 168, date: '2026-12-15', photo } },
    { name: 'Room B', start: { reading: 2000, date: '2026-11-05', photo: null }, end: { reading: 2055, date: '2026-12-15', photo } },
    { name: 'Room C', start: { reading: 50, date: '2026-11-05', photo }, end: { reading: '', date: '', photo: null } },
  ],
};

const buffer = await buildWorkbook(ExcelJS, data).xlsx.writeBuffer();

// The written sheet keeps the template's formulas.
const check = new ExcelJS.Workbook();
await check.xlsx.load(buffer);
const ws = check.worksheets[0];
assert.strictEqual(ws.getCell('A1').value, 'BẢNG SỐ LƯỢNG ĐIỆN TIÊU THỤ');
assert.strictEqual(ws.getCell('I3').value, 'Thành tiền (Hiệu x 4000)');
assert.strictEqual(ws.getCell('H4').formula, 'G4 - D4');
assert.strictEqual(ws.getCell('I5').formula, 'H5*4000');
assert.strictEqual(ws.getCell('I7').formula, 'SUM(I4:I6)');
// Cached results match Excel's: Room C has no end reading, so G6 counts as 0 and its row goes negative
assert.strictEqual(ws.getCell('H4').result, 68);
assert.strictEqual(ws.getCell('I5').result, 220000);
assert.strictEqual(ws.getCell('I6').result, -200000);
assert.strictEqual(ws.getCell('I7').result, 272000 + 220000 - 200000);
assert.strictEqual(ws.getImages().length, 4);

// Reading it back gives the same rooms, dates, readings and photo placement.
const back = await readWorkbook(ExcelJS, buffer);
assert.strictEqual(back.rate, 4000);
assert.deepStrictEqual(back.rooms.map((r) => r.name), ['Room A', 'Room B', 'Room C']);
assert.deepStrictEqual(back.rooms[0].start, { reading: 100, date: '2026-11-05', photo: back.rooms[0].start.photo });
assert.deepStrictEqual([back.rooms[0].end.reading, back.rooms[0].end.date], [168, '2026-12-15']);
assert.deepStrictEqual([back.rooms[2].end.reading, back.rooms[2].end.date], ['', '']);
const has = back.rooms.map((r) => [!!r.start.photo, !!r.end.photo]);
assert.deepStrictEqual(has, [[true, true], [false, true], [true, false]]);
assert.strictEqual(back.rooms[0].end.photo.extension, 'png');

console.log('sheet ok');
