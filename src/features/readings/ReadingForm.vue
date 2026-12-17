<script setup>
import { ref } from 'vue';
import { useReadings } from './useReadings.js';

const { previous, current, vatPercent, saveCurrentAsPrevious } = useReadings();
const saved = ref(false);

function save() {
  saveCurrentAsPrevious();
  saved.value = true;
}
</script>

<template>
  <div class="form">
    <label class="field"><span class="small">Previous reading (kWh)</span><input v-model="previous" type="number" inputmode="numeric" min="0" name="previous"></label>
    <label class="field"><span class="small">Current reading (kWh), check the number read from the photo</span><input v-model="current" type="number" inputmode="numeric" min="0" name="current" @input="saved = false"></label>
    <label class="field field--vat"><span class="small">VAT (%)</span><input v-model="vatPercent" type="number" inputmode="decimal" min="0" name="vat"></label>

    <button v-if="current !== ''" type="button" class="btn btn--frame" @click="save">Save current reading as previous</button>
    <p v-if="saved" class="small" role="status">Saved. Next month, just snap the new reading.</p>
  </div>
</template>

<style scoped>
.form { display: grid; gap: var(--space-md); border-top: var(--rule-bar) solid var(--color-ink); padding-top: var(--space-md); }
.field { display: grid; gap: var(--space-2xs); }
.field--vat input { max-width: 8rem; }
input { width: 100%; min-height: 48px; padding: 0 var(--space-sm); border: 1px solid var(--color-ink); border-radius: 0; background: var(--color-paper); color: var(--color-ink); font: 600 var(--text-lg)/1 var(--font-body); font-variant-numeric: tabular-nums; }
input:hover { background: var(--color-paper-2); }
input:focus-visible { outline: 2px solid var(--color-focus); outline-offset: -3px; }
input:disabled { opacity: 0.55; cursor: not-allowed; }
.btn { justify-self: start; }
</style>
