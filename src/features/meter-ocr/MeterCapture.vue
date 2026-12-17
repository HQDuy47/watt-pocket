<script setup>
import { ref } from 'vue';
import { readMeter } from './ocr.js';

const emit = defineEmits(['read']);
const photoUrl = ref('');
const status = ref('');
let lastJob = 0;

async function onPick(e) {
  const file = e.target.files[0];
  e.target.value = ''; // so picking the same photo again still fires
  if (!file) return;
  const job = ++lastJob;
  photoUrl.value = URL.createObjectURL(file);
  status.value = 'Reading the meter…';
  try {
    const reading = await readMeter(file);
    if (job !== lastJob) return; // a newer photo was picked; drop this result
    if (reading) {
      emit('read', parseInt(reading, 10));
      status.value = `Read: ${reading}. Compare with the photo and fix it if wrong.`;
    } else {
      status.value = 'Could not find the reading. Shoot closer and straight on, or type the number in.';
    }
  } catch (err) {
    if (job !== lastJob) return;
    status.value = navigator.onLine
      ? 'Could not read the photo right now. Type the number in.'
      : 'Reading photos needs internet. Type the number in.';
    console.error(err);
  }
}
</script>

<template>
  <div class="row">
    <label class="btn">📷 Take photo<input type="file" accept="image/*" capture="environment" @change="onPick"></label>
    <label class="btn">🖼️ Choose photo<input type="file" accept="image/*" @change="onPick"></label>
  </div>
  <img v-if="photoUrl" :src="photoUrl" alt="Photo of the electricity meter">
  <p class="status" aria-live="polite">{{ status }}</p>
</template>

<style scoped>
.row { display: flex; gap: 8px; }
.row > * { flex: 1; }
input[type=file] { display: none; }
img { display: block; max-width: 100%; max-height: 50vh; margin: 12px auto 0; border-radius: 8px; }
.status { color: #555; min-height: 1.5em; }
</style>
