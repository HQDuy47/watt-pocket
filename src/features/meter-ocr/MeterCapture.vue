<script setup>
import { ref } from 'vue';
import { readMeter } from './ocr.js';

const emit = defineEmits(['read']);
const photoUrl = ref('');
const status = ref('');
const busy = ref(false);
let lastJob = 0;

async function onPick(e) {
  const file = e.target.files[0];
  e.target.value = ''; // so picking the same photo again still fires
  if (!file) return;
  const job = ++lastJob;
  photoUrl.value = URL.createObjectURL(file);
  status.value = 'Reading the meter…';
  busy.value = true;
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
  } finally {
    if (job === lastJob) busy.value = false;
  }
}
</script>

<template>
  <div class="capture">
    <figure class="plate" :class="{ 'plate--empty': !photoUrl }">
      <img v-if="photoUrl" :src="photoUrl" alt="Photo of the electricity meter">
      <figcaption v-else class="small">Photograph the meter face, the counter straight on.</figcaption>
    </figure>
    <div class="actions">
      <label class="btn" :aria-busy="busy">Take photo<input type="file" accept="image/*" capture="environment" @change="onPick"></label>
      <label class="btn btn--frame" :aria-busy="busy">Choose photo<input type="file" accept="image/*" @change="onPick"></label>
    </div>
    <p class="small status" role="status" aria-live="polite">{{ status }}</p>
  </div>
</template>

<style scoped>
.capture { display: grid; gap: var(--space-md); }
/* The plate: a double-rule frame, as Broadside frames a photograph. The meter photo stays in its own colours: the user checks the red decimal wheel against it. */
.plate { margin: 0; border: var(--rule-frame) solid var(--color-ink); padding: var(--space-2xs); box-shadow: inset 0 0 0 3px var(--color-paper), inset 0 0 0 4px var(--color-ink); }
.plate img { width: 100%; max-height: 50vh; object-fit: contain; background: var(--color-paper-2); }
.plate--empty { display: grid; place-items: center; min-height: 160px; padding: var(--space-lg); background: var(--color-paper-2); box-shadow: inset 0 0 0 3px var(--color-paper), inset 0 0 0 4px var(--color-ink); }
.plate--empty figcaption { max-width: 28ch; text-align: center; }
.actions { display: flex; flex-wrap: wrap; gap: var(--space-xs); }
.actions .btn { flex: 1 1 10rem; }
.btn[aria-busy="true"] { cursor: progress; }
.btn:has(input:focus-visible) { outline: 2px solid var(--color-focus); outline-offset: 3px; }
input[type=file] { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; }
.status { min-height: 1.5em; }
</style>
