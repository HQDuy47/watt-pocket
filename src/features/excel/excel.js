import { buildWorkbook, readWorkbook } from './sheet.js';
import { shrinkPhoto } from '../meter-ocr/photo.js';

// ExcelJS is large, so it loads only when a file is imported or exported.
const loadExcel = () => import('exceljs').then((m) => m.default || m);

export async function importSheet(file) {
  const data = await readWorkbook(await loadExcel(), await file.arrayBuffer());
  for (const room of data.rooms)
    for (const side of ['start', 'end']) {
      const p = room[side].photo;
      room[side].photo = p ? await shrinkPhoto(new Blob([p.buffer], { type: `image/${p.extension}` })) : null;
    }
  return data;
}

// The file name follows the landlord's own: "BẢNG SỐ LƯỢNG ĐIỆN TIÊU THỤ THÁNG 11.xlsx", the month the period starts.
export async function exportSheet(state, photoOf) {
  const rooms = [];
  for (const room of state.rooms) {
    const side = async (s) => {
      const p = photoOf(room, s);
      return { ...room[s], photo: p ? { buffer: await p.blob.arrayBuffer(), extension: 'jpeg', width: p.width, height: p.height } : null };
    };
    rooms.push({ name: room.name, start: await side('start'), end: await side('end') });
  }
  const wb = buildWorkbook(await loadExcel(), { rate: state.rate, rooms });
  const blob = new Blob([await wb.xlsx.writeBuffer()], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  const startDate = rooms.map((r) => r.start.date).find(Boolean);
  const month = startDate ? Number(startDate.slice(5, 7)) : new Date().getMonth() + 1;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `BẢNG SỐ LƯỢNG ĐIỆN TIÊU THỤ THÁNG ${month}.xlsx`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
