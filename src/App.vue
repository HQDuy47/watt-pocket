<script setup>
import MeterCapture from './features/meter-ocr/MeterCapture.vue';
import ReadingForm from './features/readings/ReadingForm.vue';
import BillResult from './features/billing/BillResult.vue';
import { useReadings } from './features/readings/useReadings.js';

const { current } = useReadings();
const onRead = (n) => (current.value = n);
</script>

<template>
  <h1>⚡ Electricity bill</h1>
  <MeterCapture @read="onRead" />
  <ReadingForm>
    <BillResult />
  </ReadingForm>
</template>

<style>
body { font: 16px/1.5 system-ui, sans-serif; margin: 0 auto; max-width: 480px; padding: 16px; background: #fafafa; color: #222; }
h1 { font-size: 1.4rem; margin: 0 0 12px; }
.btn, button { display: block; width: 100%; text-align: center; padding: 12px; border-radius: 10px; border: 0; background: #f5b301; color: #222; font: inherit; font-weight: 600; cursor: pointer; }
</style>
