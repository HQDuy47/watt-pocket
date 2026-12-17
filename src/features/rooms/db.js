// Meter photos live in IndexedDB: localStorage holds strings only and caps out around 5 MB.
const open = () =>
  new Promise((resolve, reject) => {
    const req = indexedDB.open('watt-pocket', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('photos');
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });

async function run(mode, fn) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('photos', mode);
    const req = fn(tx.objectStore('photos'));
    tx.oncomplete = () => resolve(req.result);
    tx.onerror = () => reject(tx.error);
  });
}

export const getPhoto = (key) => run('readonly', (s) => s.get(key));
export const putPhoto = (key, value) => run('readwrite', (s) => s.put(value, key));
export const delPhoto = (key) => run('readwrite', (s) => s.delete(key));
