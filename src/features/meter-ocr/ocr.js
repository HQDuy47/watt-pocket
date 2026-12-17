// Returns the reading as a digit string, or null if the meter could not be read. Send a shrunk JPEG (photo.js).
export async function readMeter(jpeg) {
  const res = await fetch('/api/read-meter', {
    method: 'POST',
    headers: { 'content-type': 'image/jpeg' },
    body: jpeg,
  });
  if (!res.ok) throw new Error(`read-meter ${res.status}`);
  return (await res.json()).reading;
}
