<script setup>
import { ref, computed } from 'vue';
import { state, photoOf, setPhoto, usage, amount, stampEndDate } from './useMonth.js';
import { shrinkPhoto } from '../meter-ocr/photo.js';
import { readMeter } from '../meter-ocr/ocr.js';

const props = defineProps({ room: { type: Object, required: true } });
const status = ref('');
const busy = ref(false);
let lastJob = 0;

const vnd = (n) => n.toLocaleString('en-US');
const start = computed(() => photoOf(props.room, 'start'));
const end = computed(() => photoOf(props.room, 'end'));
const used = computed(() => usage(props.room));
const due = computed(() => amount(props.room));

async function onPick(e) {
  const file = e.target.files[0];
  e.target.value = ''; // so picking the same photo again still fires
  if (!file) return;
  const room = props.room;
  const job = ++lastJob;
  busy.value = true;
  status.value = 'Reading the meter…';
  try {
    const photo = await shrinkPhoto(file);
    await setPhoto(room, 'end', photo);
    stampEndDate(room);
    const reading = await readMeter(photo.blob);
    if (job !== lastJob) return; // a newer photo was picked; drop this result
    if (reading) {
      room.end.reading = parseInt(reading, 10);
      status.value = `Read ${reading}. Compare with the photo and fix it if wrong.`;
    } else {
      status.value = 'Could not find the reading. Shoot closer and straight on, or type the number in.';
    }
  } catch (err) {
    if (job !== lastJob) return;
    status.value = navigator.onLine ? 'Could not read the photo right now. Type the number in.' : 'Reading photos needs internet. Type the number in.';
    console.error(err);
  } finally {
    if (job === lastJob) busy.value = false;
  }
}
</script>

<template>
  <article class="room">
    <header class="room-head">
      <h2 class="head-slab">{{ room.name }}</h2>
      <p v-if="due !== null" class="due num">{{ vnd(due) }} ₫</p>
    </header>

    <div class="sides">
      <section class="side" :aria-label="`${room.name}, start of month`">
        <h3 class="small">Start of month</h3>
        <figure class="plate plate--small">
          <img v-if="start" :src="start.url" :alt="`${room.name}, meter at the start of the month`">
          <figcaption v-else class="small">No photo</figcaption>
        </figure>
        <label class="field"><span class="small">Reading</span><input v-model="room.start.reading" type="number" inputmode="numeric" min="0" :name="`start-${room.id}`"></label>
        <label class="field"><span class="small">Date</span><input v-model="room.start.date" type="date" :name="`start-date-${room.id}`"></label>
      </section>

      <section class="side" :aria-label="`${room.name}, end of month`">
        <h3 class="small">End of month</h3>
        <figure class="plate">
          <img v-if="end" :src="end.url" :alt="`${room.name}, meter at the end of the month`">
          <figcaption v-else class="small">Photograph the meter, the counter straight on.</figcaption>
        </figure>
        <div class="actions">
          <label class="btn btn--frame" :aria-busy="busy">Take photo<input type="file" accept="image/*" capture="environment" @change="onPick"></label>
          <label class="btn btn--frame" :aria-busy="busy">Choose photo<input type="file" accept="image/*" @change="onPick"></label>
        </div>
        <p class="small status" role="status" aria-live="polite">{{ status }}</p>
        <label class="field"><span class="small">Reading, check it against the photo</span><input v-model="room.end.reading" type="number" inputmode="numeric" min="0" :name="`end-${room.id}`"></label>
        <label class="field"><span class="small">Date</span><input v-model="room.end.date" type="date" :name="`end-date-${room.id}`"></label>
      </section>
    </div>

    <p v-if="used !== null && used < 0" class="note" role="alert">The end reading is lower than the start. Please check both.</p>
    <p v-else-if="used !== null" class="sum num">{{ used }} kWh × {{ vnd(state.rate) }} ₫</p>
  </article>
</template>

<style scoped>
.room { display: grid; gap: var(--space-md); border-top: var(--rule-bar) solid var(--color-ink); padding-top: var(--space-md); }
.room-head { display: flex; justify-content: space-between; align-items: baseline; gap: var(--space-md); }
h2 { font-size: var(--text-xl); }
.due { font-family: var(--font-display); font-size: var(--text-3xl); line-height: 0.9; letter-spacing: var(--tracking-display); white-space: nowrap; }
.sides { display: grid; gap: var(--space-lg); grid-template-columns: minmax(0, 1fr); }
.side { display: grid; gap: var(--space-sm); align-content: start; min-width: 0; }
h3 { margin: 0; font-family: var(--font-body); }
.plate { margin: 0; border: var(--rule-frame) solid var(--color-ink); padding: var(--space-2xs); box-shadow: inset 0 0 0 3px var(--color-paper), inset 0 0 0 4px var(--color-ink); background: var(--color-paper-2); display: grid; place-items: center; min-height: 160px; }
.plate img { width: 100%; max-height: 40vh; object-fit: contain; }
.plate figcaption { max-width: 26ch; padding: var(--space-md); text-align: center; }
.plate--small { min-height: 96px; }
.plate--small img { max-height: 22vh; }
.actions { display: flex; flex-wrap: wrap; gap: var(--space-xs); }
.actions .btn { flex: 1 1 9rem; }
.btn[aria-busy="true"] { cursor: progress; }
.btn:has(input:focus-visible) { outline: 2px solid var(--color-focus); outline-offset: 3px; }
input[type=file] { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; }
.status { min-height: 1.5em; }
.field { display: grid; gap: var(--space-2xs); }
input:not([type=file]) { width: 100%; min-height: 44px; padding: 0 var(--space-sm); border: 1px solid var(--color-ink); border-radius: 0; background: var(--color-paper); color: var(--color-ink); font: 600 var(--text-md)/1 var(--font-body); font-variant-numeric: tabular-nums; }
input:not([type=file]):hover { background: var(--color-paper-2); }
input:not([type=file]):focus-visible { outline: 2px solid var(--color-focus); outline-offset: -3px; }
.sum { padding-top: var(--space-xs); border-top: var(--rule-hair) solid var(--color-rule); font-weight: 600; }
.note { padding: var(--space-md); background: var(--color-paper-2); }
@media (min-width: 48rem) { .sides { grid-template-columns: minmax(0, 2fr) minmax(0, 3fr); } }
</style>
