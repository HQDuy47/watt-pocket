import { createWorker } from 'tesseract.js';

// Downscale and boost contrast so digits read better; phone photos are huge and slow to OCR.
function prepare(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, 1600 / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = img.width * k;
      c.height = img.height * k;
      const ctx = c.getContext('2d');
      ctx.filter = 'grayscale(1) contrast(1.6)';
      ctx.drawImage(img, 0, 0, c.width, c.height);
      resolve(c);
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

let worker;

// Returns the reading as a digit string, or null if none was found.
export async function readMeter(file) {
  if (!worker) {
    worker = await createWorker('eng');
    await worker.setParameters({ tessedit_char_whitelist: '0123456789' });
  }
  const { data } = await worker.recognize(await prepare(file), {}, { blocks: true });
  const words = (data.blocks || []).flatMap((b) => b.paragraphs).flatMap((p) => p.lines).flatMap((l) => l.words);
  // The meter face also shows serial and model numbers; the kWh reading usually has the tallest digits.
  const best = words
    .filter((w) => /^\d{3,}$/.test(w.text))
    .sort((a, b) => b.bbox.y1 - b.bbox.y0 - (a.bbox.y1 - a.bbox.y0))[0];
  return best ? best.text : null;
}
