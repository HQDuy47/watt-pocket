<script setup>
import { ref, computed } from 'vue';
import { readMeter } from './ocr.js';

const emit = defineEmits(['read']);
const file = ref(null);
const photoUrl = ref('');
const status = ref('');
const box = ref(null); // crop as 0–1 fractions of the photo
let start = null;
let lastJob = 0;

async function read(crop) {
  const job = ++lastJob;
  status.value = 'Reading the meter…';
  try {
    const reading = await readMeter(file.value, crop);
    if (job !== lastJob) return; // a newer read has started; drop this result
    if (reading) {
      emit('read', parseInt(reading, 10));
      status.value = `Read: ${reading}. Wrong? Drag a box around the kWh digits only (leave out the red decimal digit).`;
    } else {
      status.value = crop
        ? 'No digits in that box. Try a tighter box, or type the number in.'
        : 'Could not find the reading. Drag a box around the kWh digits, or type the number in.';
    }
  } catch (err) {
    if (job !== lastJob) return;
    status.value = 'Could not read the photo (the first time needs internet to download the recognizer). Type it in.';
    console.error(err);
  }
}

function onPick(e) {
  const f = e.target.files[0];
  e.target.value = ''; // so picking the same photo again still fires
  if (!f) return;
  file.value = f;
  photoUrl.value = URL.createObjectURL(f);
  box.value = null;
  read();
}

// Pointer position as 0–1 fractions of the displayed photo.
function point(e) {
  const r = e.currentTarget.getBoundingClientRect();
  const clamp = (v) => Math.min(1, Math.max(0, v));
  return { x: clamp((e.clientX - r.left) / r.width), y: clamp((e.clientY - r.top) / r.height) };
}

function onDown(e) {
  e.currentTarget.setPointerCapture(e.pointerId);
  start = point(e);
  box.value = { ...start, w: 0, h: 0 };
}

function onMove(e) {
  if (!start) return;
  const p = point(e);
  box.value = { x: Math.min(start.x, p.x), y: Math.min(start.y, p.y), w: Math.abs(p.x - start.x), h: Math.abs(p.y - start.y) };
}

function onUp() {
  if (!start) return;
  start = null;
  if (box.value.w < 0.03 || box.value.h < 0.02) return (box.value = null); // a tap, not a box
  read(box.value);
}

const boxStyle = computed(() => box.value && {
  left: box.value.x * 100 + '%', top: box.value.y * 100 + '%',
  width: box.value.w * 100 + '%', height: box.value.h * 100 + '%',
});
</script>

<template>
  <div class="row">
    <label class="btn">📷 Take photo<input type="file" accept="image/*" capture="environment" @change="onPick"></label>
    <label class="btn">🖼️ Choose photo<input type="file" accept="image/*" @change="onPick"></label>
  </div>
  <div v-if="photoUrl" class="photo" @pointerdown="onDown" @pointermove="onMove" @pointerup="onUp" @pointercancel="onUp">
    <img :src="photoUrl" alt="Photo of the electricity meter" draggable="false">
    <div v-if="box" class="box" :style="boxStyle"></div>
  </div>
  <p class="status" aria-live="polite">{{ status }}</p>
</template>

<style scoped>
.row { display: flex; gap: 8px; }
.row > * { flex: 1; }
input[type=file] { display: none; }
.photo { position: relative; width: fit-content; max-width: 100%; margin: 12px auto 0; touch-action: none; user-select: none; cursor: crosshair; }
.photo img { display: block; max-width: 100%; max-height: 50vh; border-radius: 8px; }
.box { position: absolute; border: 2px solid #f5b301; background: rgba(245, 179, 1, .15); pointer-events: none; }
.status { color: #555; min-height: 1.5em; }
</style>
