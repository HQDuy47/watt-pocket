// Shrink the photo before upload: phone photos are several MB, the reading needs far less.
function shrink(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, 1600 / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = img.width * k;
      c.height = img.height * k;
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      c.toBlob(resolve, 'image/jpeg', 0.85);
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

// Returns the reading as a digit string, or null if the meter could not be read.
export async function readMeter(file) {
  const res = await fetch('/api/read-meter', {
    method: 'POST',
    headers: { 'content-type': 'image/jpeg' },
    body: await shrink(file),
  });
  if (!res.ok) throw new Error(`read-meter ${res.status}`);
  return (await res.json()).reading;
}
