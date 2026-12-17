<script setup>
import MeterCapture from './features/meter-ocr/MeterCapture.vue';
import ReadingForm from './features/readings/ReadingForm.vue';
import BillResult from './features/billing/BillResult.vue';
import { useReadings } from './features/readings/useReadings.js';

const { current } = useReadings();
const onRead = (n) => (current.value = n);
</script>

<template>
  <header class="bar">
    <div class="wrap">
      <span class="wordmark head-slab">Watt Pocket</span>
    </div>
  </header>
  <main class="wrap screen">
    <h1 class="visually-hidden">Electricity bill</h1>
    <section class="reading" aria-label="Meter reading">
      <MeterCapture @read="onRead" />
      <ReadingForm />
    </section>
    <BillResult class="bill" />
  </main>
</template>

<style scoped>
.wrap { width: 100%; max-width: 1120px; margin-inline: auto; padding-inline: var(--space-md); }
.bar { border-bottom: var(--rule-hair) solid var(--color-ink); }
.bar .wrap { display: flex; align-items: center; min-height: 64px; }
.wordmark { font-size: var(--text-xl); }
.screen { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-xl); padding-block: var(--space-lg) var(--space-2xl); }
.reading { display: grid; gap: var(--space-lg); align-content: start; min-width: 0; }
@media (min-width: 60rem) {
  .wrap { padding-inline: var(--space-xl); }
  .screen { grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: var(--space-2xl); padding-block: var(--space-xl) var(--space-3xl); }
}
</style>
