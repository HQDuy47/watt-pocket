<script setup>
import { ref, computed } from 'vue';
import RoomCard from './features/rooms/RoomCard.vue';
import RoomSettings from './features/rooms/RoomSettings.vue';
import { state, total, priced, photoOf, replaceWith, startNextMonth } from './features/rooms/useMonth.js';
import { importSheet, exportSheet } from './features/excel/excel.js';

const message = ref('');
const working = ref(false);
const confirmNext = ref(false);
const figure = computed(() => total.value.toLocaleString('en-US'));
// shortcut: Six Caps figures are about 0.21em wide, so the size comes from the character count; measure the line if a figure ever overflows.
const fit = (text) => ({ fontSize: `min(${(100 / (Math.max(text.length, 4) * 0.225)).toFixed(1)}cqi, 18rem)` });
const missing = computed(() => state.rooms.filter((r) => r.end.reading === '').map((r) => r.name));

async function onImport(e) {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  working.value = true;
  message.value = 'Reading the file…';
  try {
    const data = await importSheet(file);
    if (!data.rooms.length) throw new Error('no rooms');
    await replaceWith(data);
    message.value = `Loaded ${data.rooms.length} rooms from ${file.name}.`;
  } catch (err) {
    console.error(err);
    message.value = 'This file does not look like the electricity sheet (rooms from row 4, readings in D and G). Nothing was changed.';
  } finally {
    working.value = false;
  }
}

async function onExport() {
  working.value = true;
  try {
    await exportSheet(state, photoOf);
    message.value = 'Excel file saved to your downloads.';
  } catch (err) {
    console.error(err);
    message.value = 'Could not build the Excel file. Please try again.';
  } finally {
    working.value = false;
  }
}

async function onNextMonth() {
  if (!confirmNext.value) return (confirmNext.value = true);
  confirmNext.value = false;
  await startNextMonth();
  message.value = 'New month started: every end reading is now the start reading.';
}
</script>

<template>
  <header class="bar">
    <div class="wrap bar-row">
      <span class="wordmark head-slab">Watt Pocket</span>
    </div>
  </header>

  <main class="wrap screen">
    <h1 class="visually-hidden">Electricity by room</h1>

    <section v-if="!state.rooms.length" class="empty">
      <h2 class="head-slab">No rooms yet</h2>
      <p>Import last month’s Excel file to load the rooms, readings and photos. Its end readings become this month’s start.</p>
      <label class="btn" :aria-busy="working">Import Excel file<input type="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" @change="onImport"></label>
      <p class="small" role="status">{{ message }}</p>
    </section>

    <template v-else>
      <section class="summary" aria-label="Total for all rooms">
        <p class="figure num" :style="fit(figure)">{{ figure }}</p>
        <p class="small">VND for {{ priced }} of {{ state.rooms.length }} rooms, at {{ state.rate.toLocaleString('en-US') }} ₫ per kWh</p>
        <div class="summary-actions">
          <button type="button" class="btn" :disabled="working" @click="onExport">Export Excel</button>
          <button type="button" class="btn btn--frame" :disabled="working || missing.length > 0" @click="onNextMonth">{{ confirmNext ? 'Press again to start' : 'Start next month' }}</button>
        </div>
        <p v-if="missing.length" class="small">No end reading yet: {{ missing.join(', ') }}. In Excel those rows count it as 0 and go negative, and Start next month waits for them.</p>
        <p class="small" role="status">{{ message }}</p>
      </section>

      <div class="rooms">
        <RoomCard v-for="room in state.rooms" :key="room.id" :room="room" />
      </div>
    </template>

    <RoomSettings>
      <div v-if="state.rooms.length" class="replace">
        <label class="btn btn--frame" :aria-busy="working">Replace with an Excel file<input type="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" @change="onImport"></label>
        <p class="small">Replaces every room, reading and photo here with the file’s. Export first if you need this month’s.</p>
      </div>
    </RoomSettings>
  </main>
</template>

<style scoped>
.wrap { width: 100%; max-width: 1120px; margin-inline: auto; padding-inline: var(--space-md); }
.bar { border-bottom: var(--rule-hair) solid var(--color-ink); }
.bar-row { display: flex; align-items: center; min-height: 64px; }
.wordmark { font-size: var(--text-xl); white-space: nowrap; }
.replace { display: grid; gap: var(--space-xs); justify-items: start; }
.btn:has(input:focus-visible) { outline: 2px solid var(--color-focus); outline-offset: 3px; }
input[type=file] { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; }
.screen { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-2xl); padding-block: var(--space-lg) var(--space-3xl); }
.empty { display: grid; gap: var(--space-md); justify-items: start; border-top: var(--rule-bar) solid var(--color-ink); padding-top: var(--space-md); }
.empty h2 { font-size: var(--text-2xl); }
.summary { container-type: inline-size; display: grid; gap: var(--space-sm); }
.figure { padding-bottom: 0.06em; font-family: var(--font-display); font-weight: 400; line-height: 0.88; letter-spacing: var(--tracking-display); color: var(--color-accent); white-space: nowrap; }
.summary-actions { display: flex; flex-wrap: wrap; gap: var(--space-xs); }
.rooms { display: grid; gap: var(--space-2xl); }
@media (min-width: 60rem) { .wrap { padding-inline: var(--space-xl); } }
</style>
