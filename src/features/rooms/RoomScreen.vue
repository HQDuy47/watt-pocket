<script setup>
import { ref, computed, watch } from 'vue';
import AppBar from '../../components/AppBar.vue';
import Icon from '../../components/Icon.vue';
import { go, back } from '../../router.js';
import { state, photoOf, setPhoto, usage, amount, stampEndDate } from './useMonth.js';
import { shrinkPhoto } from '../meter-ocr/photo.js';
import { readMeter } from '../meter-ocr/ocr.js';

const props = defineProps({ id: { type: String, required: true } });
const status = ref('');
const busy = ref(false);
let lastJob = 0;

const index = computed(() => state.rooms.findIndex((r) => r.id === props.id));
const room = computed(() => state.rooms[index.value]);
const nextRoom = computed(() => state.rooms[index.value + 1] || null);
const vnd = (n) => n.toLocaleString('en-US');
const start = computed(() => room.value && photoOf(room.value, 'start'));
const end = computed(() => room.value && photoOf(room.value, 'end'));
const used = computed(() => room.value && usage(room.value));
const due = computed(() => room.value && amount(room.value));

// A new room on screen starts with a clean status line.
watch(() => props.id, () => ((status.value = ''), (busy.value = false), lastJob++));

async function onPick(e) {
  const file = e.target.files[0];
  e.target.value = ''; // so picking the same photo again still fires
  if (!file || !room.value) return;
  const r = room.value;
  const job = ++lastJob;
  busy.value = true;
  status.value = 'Reading the meter…';
  try {
    const photo = await shrinkPhoto(file);
    await setPhoto(r, 'end', photo);
    stampEndDate(r);
    const reading = await readMeter(photo.blob);
    if (job !== lastJob) return; // a newer photo or another room; drop this result
    if (reading) {
      r.end.reading = parseInt(reading, 10);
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

const goNext = () => (nextRoom.value ? go(`/room/${encodeURIComponent(nextRoom.value.id)}`, { replace: true }) : back());
</script>

<template>
  <template v-if="room">
    <AppBar :title="room.name" backable>
      <span class="small count">{{ index + 1 }} of {{ state.rooms.length }}</span>
    </AppBar>

    <main class="content">
      <article class="entry">
        <header class="entry-head">
          <span>End of month</span>
          <span class="num">{{ room.end.date ? room.end.date.split('-').reverse().join('/') : 'no date' }}</span>
        </header>
        <figure class="photo">
          <img v-if="end" :src="end.url" :alt="`${room.name}, meter at the end of the month`">
          <figcaption v-else class="small">Photograph the meter close up, the counter straight on.</figcaption>
        </figure>
        <div class="cells">
          <label class="cell cell--wide">
            <span class="small">Reading, check it against the photo</span>
            <input v-model="room.end.reading" class="num" type="number" inputmode="numeric" min="0" placeholder="Not read" :name="`end-${room.id}`" enterkeyhint="done" @input="stampEndDate(room)">
          </label>
          <div class="cell">
            <span class="small">Used</span>
            <span class="value num">{{ used === null ? 'none yet' : `${used} kWh` }}</span>
          </div>
          <div class="cell">
            <span class="small">At {{ vnd(state.rate) }} ₫ per kWh</span>
            <span class="value num">{{ due === null ? 'none yet' : `${vnd(due)} ₫` }}</span>
          </div>
        </div>
      </article>

      <p v-if="used !== null && used < 0" class="chip chip--warn warn" role="alert">The end reading is lower than the start. Please check both.</p>
      <p class="small status" role="status" aria-live="polite">{{ status }}</p>

      <label class="field"><span>End date</span><input v-model="room.end.date" type="date" :name="`end-date-${room.id}`"></label>

      <details class="start">
        <summary>
          <span class="mini"><img v-if="start" :src="start.url" alt=""></span>
          <span class="small">Start <span class="num">{{ room.start.reading === '' ? 'not set' : room.start.reading }}</span>{{ room.start.date ? ` on ${room.start.date.split('-').reverse().join('/')}` : '' }}</span>
        </summary>
        <div class="start-body">
          <img v-if="start" :src="start.url" :alt="`${room.name}, meter at the start of the month`">
          <label class="field"><span>Start reading</span><input v-model="room.start.reading" type="number" inputmode="numeric" min="0" :name="`start-${room.id}`"></label>
          <label class="field"><span>Start date</span><input v-model="room.start.date" type="date" :name="`start-date-${room.id}`"></label>
        </div>
      </details>
    </main>

    <footer class="dock">
      <label class="btn square" :aria-busy="busy" aria-label="Choose photo"><Icon name="image" /><input type="file" accept="image/*" @change="onPick"></label>
      <label v-if="room.end.reading === ''" class="btn btn--primary grow" :aria-busy="busy"><Icon name="camera" />Take photo<input type="file" accept="image/*" capture="environment" @change="onPick"></label>
      <label v-else class="btn square" :aria-busy="busy" aria-label="Retake photo"><Icon name="camera" /><input type="file" accept="image/*" capture="environment" @change="onPick"></label>
      <button v-if="room.end.reading !== ''" type="button" class="btn btn--primary grow" @click="goNext">{{ nextRoom ? 'Next room' : 'Done' }}<Icon name="next" /></button>
    </footer>
  </template>

  <template v-else>
    <AppBar title="Room not found" backable />
    <main class="content"><p>This room is no longer in the list.</p></main>
  </template>
</template>

<style scoped>
.content { flex: 1; display: grid; gap: var(--space-md); align-content: start; width: 100%; padding: var(--space-md) var(--space-md) var(--space-xl); }
.count { white-space: nowrap; padding-right: var(--space-xs); }
.entry { overflow: hidden; border-radius: var(--radius-entry); background: var(--color-paper-2); box-shadow: 0 0 0 1px var(--color-ink), var(--shadow-lift); }
.entry-head { display: flex; justify-content: space-between; align-items: center; gap: var(--space-sm); min-height: 44px; padding: 0 var(--space-md); background: var(--color-ink); color: var(--color-paper-2); font-size: var(--text-sm); font-weight: 500; }
.photo { margin: 0; display: grid; place-items: center; min-height: 220px; background: linear-gradient(var(--color-grid) 1px, transparent 1px) 0 0 / 8px 8px, linear-gradient(90deg, var(--color-grid) 1px, transparent 1px) 0 0 / 8px 8px, var(--color-paper-2); border-bottom: var(--rule-hair) solid var(--color-ink); }
.photo img { width: 100%; max-height: 44dvh; object-fit: contain; background: var(--color-ink); }
.photo figcaption { max-width: 24ch; padding: var(--space-lg); text-align: center; }
.cells { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
.cell { display: grid; gap: var(--space-2xs); align-content: start; padding: var(--space-sm) var(--space-md); }
.cell + .cell { border-left: var(--rule-hair) solid var(--color-ink); }
.cell--wide { grid-column: 1 / -1; border-bottom: var(--rule-hair) solid var(--color-ink); }
.cell--wide + .cell { border-left: 0; }
.cell .small { font-size: var(--text-xs); font-weight: 500; }
.cell input { width: 100%; min-height: 52px; padding: 0; border: 0; border-radius: var(--radius-pill); background: transparent; color: var(--color-ink); font-size: var(--text-3xl); font-weight: 500; }
.cell input::placeholder { color: var(--color-muted); font-size: var(--text-xl); font-family: var(--font-body); font-weight: 400; }
.cell input:focus-visible { outline: 2px solid var(--color-focus); outline-offset: 4px; }
.value { font-size: var(--text-lg); font-weight: 500; white-space: nowrap; }
.warn { white-space: normal; padding: var(--space-xs) var(--space-sm); font-size: var(--text-sm); }
.status:empty { display: none; }
.start { border-top: var(--rule-hair) solid var(--color-ink); padding-top: var(--space-sm); }
.start summary { display: flex; align-items: center; gap: var(--space-sm); min-height: 44px; cursor: pointer; list-style: none; border-radius: var(--radius-pill); }
.start summary::-webkit-details-marker { display: none; }
.start summary:focus-visible { outline: 2px solid var(--color-focus); outline-offset: 2px; }
.mini { width: 40px; height: 40px; flex-shrink: 0; overflow: hidden; border-radius: var(--radius-pill); background: var(--color-paper-3); box-shadow: inset 0 0 0 1px var(--color-rule); }
.mini img { width: 100%; height: 100%; object-fit: cover; }
.start-body { display: grid; gap: var(--space-sm); padding-top: var(--space-sm); }
.start-body img { max-height: 40dvh; object-fit: contain; border-radius: var(--radius-card); background: var(--color-ink); }
.dock { position: sticky; bottom: 0; z-index: var(--z-sticky); display: flex; gap: var(--space-xs); padding: var(--space-sm) var(--space-md) calc(var(--space-sm) + env(safe-area-inset-bottom)); background: var(--color-paper-2); border-top: var(--rule-hair) solid var(--color-ink); }
.dock .btn { min-height: 52px; }
.grow { flex: 1; }
.square { width: 52px; padding: 0; flex-shrink: 0; }
</style>
