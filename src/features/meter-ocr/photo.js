// Shrink a photo to a JPEG: phone photos and the pictures inside old sheets are several MB each.
export function shrinkPhoto(blob, max = 1600) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(blob);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      c.toBlob((out) => (out ? resolve({ blob: out, width: c.width, height: c.height }) : reject(new Error('Could not encode the photo'))), 'image/jpeg', 0.85);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not open the photo'));
    };
    img.src = url;
  });
}
