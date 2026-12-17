import { reactive, computed, watch } from 'vue';
import { getPhoto, putPhoto, delPhoto } from './db.js';

// One billing period: every room's start and end reading. Numbers in localStorage, photos in IndexedDB.
const KEY = 'watt-pocket:month';
const today = () => new Date().toLocaleDateString('sv'); // YYYY-MM-DD in local time
const blank = () => ({ reading: '', date: '' });

export const state = reactive(JSON.parse(localStorage.getItem(KEY) || 'null') || { rate: 4000, rooms: [] });
watch(state, (v) => localStorage.setItem(KEY, JSON.stringify(v)), { deep: true });

// key `${roomId}:start|end` -> { blob, width, height, url }
export const photos = reactive({});
const pkey = (id, side) => `${id}:${side}`;

async function loadPhotos() {
  for (const room of state.rooms)
    for (const side of ['start', 'end']) {
      const p = await getPhoto(pkey(room.id, side));
      if (p) photos[pkey(room.id, side)] = { ...p, url: URL.createObjectURL(p.blob) };
    }
}
export const ready = loadPhotos().catch((err) => console.error('Could not load saved photos', err));

export const photoOf = (room, side) => photos[pkey(room.id, side)] || null;

export async function setPhoto(room, side, p) {
  const k = pkey(room.id, side);
  if (photos[k]) URL.revokeObjectURL(photos[k].url);
  if (p) {
    await putPhoto(k, { blob: p.blob, width: p.width, height: p.height });
    photos[k] = { ...p, url: URL.createObjectURL(p.blob) };
  } else {
    await delPhoto(k);
    delete photos[k];
  }
}

export const usage = (room) => (room.start.reading === '' || room.end.reading === '' ? null : room.end.reading - room.start.reading);
export const amount = (room) => {
  const u = usage(room);
  return u === null || u < 0 ? null : u * state.rate;
};
export const total = computed(() => state.rooms.reduce((sum, r) => sum + (amount(r) ?? 0), 0));
export const priced = computed(() => state.rooms.filter((r) => amount(r) !== null).length);

export function addRoom(name) {
  state.rooms.push({ id: crypto.randomUUID(), name, start: blank(), end: blank() });
}

export async function removeRoom(room) {
  await Promise.all(['start', 'end'].map((side) => setPhoto(room, side, null)));
  state.rooms.splice(state.rooms.indexOf(room), 1);
}

export const stampEndDate = (room) => {
  if (!room.end.date) room.end.date = today();
};

// Close the period: each room's end reading, date and photo become the next period's start.
export async function startNextMonth() {
  for (const room of state.rooms) {
    await setPhoto(room, 'start', photoOf(room, 'end'));
    await setPhoto(room, 'end', null);
    room.start = { ...room.end };
    room.end = blank();
  }
}

// Replace everything with what an imported sheet holds; photos arrive already shrunk.
export async function replaceWith({ rate, rooms }) {
  for (const room of [...state.rooms]) await removeRoom(room);
  if (rate) state.rate = rate;
  for (const r of rooms) {
    addRoom(r.name);
    const room = state.rooms[state.rooms.length - 1];
    room.start = { reading: r.start.reading, date: r.start.date };
    room.end = { reading: r.end.reading, date: r.end.date };
    for (const side of ['start', 'end']) if (r[side].photo) await setPhoto(room, side, r[side].photo);
  }
}
