import { createWorker } from 'tesseract.js';

const PAD = 20; // Tesseract reads better with a blank margin around the text

// Draw the photo (or just the crop, given as 0–1 fractions) onto a canvas in grayscale with more contrast.
// The whole photo is shrunk so phone-size images stay fast; a small crop is enlarged so digits get big enough.
function prepare(file, crop) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const r = crop || { x: 0, y: 0, w: 1, h: 1 };
      const sx = r.x * img.width, sy = r.y * img.height, sw = r.w * img.width, sh = r.h * img.height;
      const k = Math.min(crop ? 4 : 1, 1600 / Math.max(sw, sh));
      const c = document.createElement('canvas');
      c.width = sw * k + PAD * 2;
      c.height = sh * k + PAD * 2;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.filter = 'grayscale(1) contrast(1.6)';
      ctx.drawImage(img, sx, sy, sw, sh, PAD, PAD, sw * k, sh * k);
      resolve(c);
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

let workerReady; // a promise, so two quick reads share one worker

// Returns the reading as a digit string, or null if none was found.
// With a crop, the user has boxed the reading, so every digit inside counts.
export async function readMeter(file, crop) {
  workerReady ??= createWorker('eng').then(async (w) => {
    await w.setParameters({ tessedit_char_whitelist: '0123456789' });
    return w;
  }).catch((err) => {
    workerReady = null; // e.g. offline on first use: let the next read try again
    throw err;
  });
  const [worker, canvas] = await Promise.all([workerReady, prepare(file, crop)]);
  // Not awaited in between: the worker runs jobs in order, so another read cannot slip in and change the mode.
  // 7 = treat the image as a single text line; 3 = find the text layout automatically.
  worker.setParameters({ tessedit_pageseg_mode: crop ? '7' : '3' });
  const { data } = await worker.recognize(canvas, {}, { text: true, blocks: !crop });

  if (crop) {
    const digits = data.text.replace(/\D/g, '');
    return digits.length ? digits : null;
  }
  const words = (data.blocks || []).flatMap((b) => b.paragraphs).flatMap((p) => p.lines).flatMap((l) => l.words);
  // The meter face also shows serial and model numbers; the kWh reading usually has the tallest digits.
  const best = words
    .filter((w) => /^\d{3,}$/.test(w.text))
    .sort((a, b) => b.bbox.y1 - b.bbox.y0 - (a.bbox.y1 - a.bbox.y0))[0];
  return best ? best.text : null;
}
