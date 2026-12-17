// Build and read the monthly sheet in the landlord's own layout ("BẢNG SỐ LƯỢNG ĐIỆN TIÊU THỤ").
// Pure: ExcelJS is passed in, so the browser can lazy-load it and Node tests can use it directly.

const FIRST_ROW = 4; // rows 1 to 3 are the title and the two header rows
const WIDTHS = [21.14, 10.43, 27.29, 10.43, 10.43, 24.86, 10.43, 37.29, 19.71];
const ROW_HEIGHT = 110; // points; tall enough for a meter photo
const PHOTO_MAX = { width: 170, height: 136 }; // pixels, inside columns C and F
const BORDER = { style: 'thin' };
const BOX = { top: BORDER, left: BORDER, bottom: BORDER, right: BORDER };
const CYAN = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF00FFFF' } };
const SAND = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFE499' } };
const PHOTO_COLS = { start: 2, end: 5 }; // zero-based: C and F

const utcDate = (iso) => (iso ? new Date(`${iso}T00:00:00Z`) : null);
const isoDate = (v) => (v instanceof Date && !isNaN(v) ? v.toISOString().slice(0, 10) : '');
const num = (v) => {
  const x = v && typeof v === 'object' ? v.result : v;
  return typeof x === 'number' ? x : x === '' || x == null || isNaN(Number(x)) ? '' : Number(x);
};

/** data: { rate, rooms: [{ name, start: { reading, date, photo? }, end: { … } }] }, photo: { buffer, extension, width, height } */
export function buildWorkbook(ExcelJS, { rate, rooms }) {
  const wb = new ExcelJS.Workbook();
  wb.calcProperties.fullCalcOnLoad = true; // Excel recomputes on open; the cached results below serve viewers that do not
  const ws = wb.addWorksheet('Table 1');
  ws.columns = WIDTHS.map((width) => ({ width }));
  const last = FIRST_ROW + rooms.length - 1;
  const totalRow = last + 1;

  const style = (cell, { size = 7, bold = false, fill, fmt, align = 'center', valign = 'middle', wrap = false } = {}) => {
    cell.font = { name: 'Arial', size, bold };
    cell.border = BOX;
    cell.alignment = { horizontal: align, vertical: valign, wrapText: wrap };
    if (fill) cell.fill = fill;
    if (fmt) cell.numFmt = fmt;
  };

  ws.mergeCells('A1:G1');
  ws.getCell('A1').value = 'BẢNG SỐ LƯỢNG ĐIỆN TIÊU THỤ';
  style(ws.getCell('A1'), { bold: true, fill: CYAN, valign: 'top', wrap: true });
  ws.mergeCells('B2:D2');
  ws.getCell('B2').value = 'Đầu tháng';
  ws.mergeCells('E2:G2');
  ws.getCell('E2').value = 'Cuối tháng';
  for (const a of ['B2', 'E2']) style(ws.getCell(a), { size: 8, bold: true, valign: 'top', wrap: true });
  const head = ['Phòng', 'Ngày ghi', 'Hình ảnh', 'Số liệu', 'Ngày ghi', 'Hình ảnh', 'Số liệu', 'Hiệu (SL cuối tháng - SL đầu tháng)', `Thành tiền (Hiệu x ${rate})`];
  head.forEach((text, i) => {
    const c = ws.getRow(3).getCell(i + 1);
    c.value = text;
    style(c, { bold: true, valign: 'top', wrap: true });
  });
  for (const a of ['A2', 'H1', 'I1', 'H2', 'I2']) ws.getCell(a).border = BOX;
  [9.75, 11.25, 9.75].forEach((h, i) => (ws.getRow(i + 1).height = h));

  let sum = 0;
  rooms.forEach((room, i) => {
    const r = FIRST_ROW + i;
    const row = ws.getRow(r);
    row.height = ROW_HEIGHT;
    row.getCell(1).value = room.name;
    style(row.getCell(1), { bold: true, fill: SAND, wrap: true });
    row.getCell(2).value = utcDate(room.start.date);
    row.getCell(4).value = room.start.reading === '' ? null : room.start.reading;
    row.getCell(5).value = utcDate(room.end.date);
    row.getCell(7).value = room.end.reading === '' ? null : room.end.reading;
    for (const c of [2, 5]) style(row.getCell(c), { fill: SAND, fmt: 'dd/mm/yyyy' });
    for (const c of [4, 7]) style(row.getCell(c), { fill: SAND, fmt: '0' });
    for (const c of [3, 6]) style(row.getCell(c), { align: 'left', valign: 'top', wrap: true });
    const diff = (room.end.reading || 0) - (room.start.reading || 0); // as Excel computes it: an empty cell counts as 0
    row.getCell(8).value = { formula: `G${r} - D${r}`, result: diff };
    style(row.getCell(8), { size: 8, fmt: '0' });
    row.getCell(9).value = { formula: `H${r}*${rate}`, result: diff * rate };
    sum += diff * rate;
    style(row.getCell(9), { size: 8, fmt: '#,##0' });

    for (const side of ['start', 'end']) {
      const p = room[side].photo;
      if (!p) continue;
      const k = Math.min(PHOTO_MAX.width / p.width, PHOTO_MAX.height / p.height);
      const id = wb.addImage({ buffer: p.buffer, extension: p.extension });
      ws.addImage(id, { tl: { col: PHOTO_COLS[side] + 0.2, row: r - 1 + 0.04 }, ext: { width: Math.round(p.width * k), height: Math.round(p.height * k) } });
    }
  });

  ws.getRow(totalRow).height = 12.75;
  const total = ws.getRow(totalRow).getCell(9);
  total.value = rooms.length ? { formula: `SUM(I${FIRST_ROW}:I${last})`, result: sum } : 0;
  style(total, { size: 8, bold: true, fmt: '#,##0' });
  return wb;
}

/** Reads a sheet in that layout back into the same shape; photos come back as { buffer, extension }. */
export async function readWorkbook(ExcelJS, arrayBuffer) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(arrayBuffer);
  const ws = wb.worksheets[0];
  if (!ws) throw new Error('The file has no sheet');

  const rateMatch = /\*\s*(\d+(?:\.\d+)?)/.exec(ws.getCell(`I${FIRST_ROW}`).formula || '');
  const rate = rateMatch ? Number(rateMatch[1]) : null;

  const rooms = [];
  for (let r = FIRST_ROW; ; r++) {
    const name = ws.getCell(`A${r}`).text.trim();
    if (!name) break;
    const cell = (c) => ws.getCell(`${c}${r}`).value;
    rooms.push({
      row: r,
      name,
      start: { reading: num(cell('D')), date: isoDate(cell('B')), photo: null },
      end: { reading: num(cell('G')), date: isoDate(cell('E')), photo: null },
    });
  }

  // Pictures float over the sheet; give each to the row its centre sits in (their anchors are often a row off).
  const heights = (n) => ws.getRow(n).height || 15;
  const rowAt = (pt) => {
    let top = 0;
    for (let n = 1; n <= FIRST_ROW + rooms.length; n++) {
      if (pt < top + heights(n)) return n;
      top += heights(n);
    }
    return null;
  };
  for (const img of ws.getImages()) {
    const { tl, ext } = img.range;
    const side = tl.nativeCol === PHOTO_COLS.start ? 'start' : tl.nativeCol === PHOTO_COLS.end ? 'end' : null;
    if (!side) continue;
    let top = 0;
    for (let n = 1; n <= tl.nativeRow; n++) top += heights(n);
    const centre = top + (tl.nativeRowOff || 0) / 12700 + ((ext?.height || 0) * 0.75) / 2; // EMU and px to points
    const room = rooms.find((x) => x.row === rowAt(centre));
    const media = wb.getImage(Number(img.imageId));
    if (room && media && !room[side].photo) room[side].photo = { buffer: media.buffer, extension: media.extension };
  }

  return { rate, rooms: rooms.map(({ row, ...room }) => room) };
}
