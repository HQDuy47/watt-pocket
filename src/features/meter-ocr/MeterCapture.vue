<script setup>
import { ref } from 'vue';
import { readMeter } from './ocr.js';

const emit = defineEmits(['read']);
const photoUrl = ref('');
const status = ref('');

async function onPick(e) {
  const file = e.target.files[0];
  e.target.value = ''; // so picking the same photo again still fires
  if (!file) return;
  photoUrl.value = URL.createObjectURL(file);
  status.value = 'Reading the meter…';
  try {
    const reading = await readMeter(file);
    if (reading) {
      emit('read', parseInt(reading, 10));
      status.value = `Read: ${reading}. Compare with the photo and fix it if wrong.`;
    } else {
      status.value = 'Could not find a number. Shoot closer, straight on, in good light, or type it in.';
    }
  } catch (err) {
    status.value = 'Could not read the photo (the first time needs internet to download the recognizer). Type it in.';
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
img { max-width: 100%; border-radius: 8px; margin-top: 12px; }
.status { color: #555; min-height: 1.5em; }
</style>
