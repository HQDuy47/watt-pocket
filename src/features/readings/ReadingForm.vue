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
  <label class="field"><span>Previous reading (kWh)</span><input v-model="previous" type="number" inputmode="numeric" min="0"></label>
  <label class="field"><span>Current reading (kWh), check the number read from the photo</span><input v-model="current" type="number" inputmode="numeric" min="0" @input="saved = false"></label>
  <label class="field"><span>VAT (%)</span><input v-model="vatPercent" type="number" inputmode="decimal" min="0"></label>

  <slot />

  <button v-if="current !== ''" class="secondary" @click="save">Save current reading as previous</button>
  <p v-if="saved" class="status">Saved. Next month, just snap the new reading.</p>
</template>

<style scoped>
.field { display: block; margin: 12px 0; }
.field span { display: block; font-size: .9rem; color: #555; }
input { width: 100%; box-sizing: border-box; padding: 10px; font-size: 1.2rem; border: 1px solid #ccc; border-radius: 8px; }
button.secondary { background: #e5e5e5; }
.status { color: #555; }
</style>
