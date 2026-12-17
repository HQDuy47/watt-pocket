<script setup>
import { computed } from 'vue';
import { calcBill } from './calc.js';
import { useReadings } from '../readings/useReadings.js';

const { kwh, vatPercent } = useReadings();
const bill = computed(() => (kwh.value !== null && kwh.value >= 0 ? calcBill(kwh.value, Number(vatPercent.value) || 0) : null));
const vnd = (n) => n.toLocaleString('en-US') + ' ₫';
</script>

<template>
  <p v-if="kwh !== null && kwh < 0">The current reading is lower than the previous one. Please check again.</p>
  <template v-else-if="bill">
    <p>Usage: <b>{{ kwh }} kWh</b></p>
    <table>
      <tr v-for="l in bill.lines" :key="l.from">
        <td>Tier {{ l.from }}–{{ l.to === Infinity ? '…' : l.to }}: {{ l.units }} × {{ vnd(l.price) }}</td>
        <td>{{ vnd(l.amount) }}</td>
      </tr>
      <tr><td>VAT {{ vatPercent }}%</td><td>{{ vnd(bill.vat) }}</td></tr>
    </table>
    <p class="total">Total: {{ vnd(bill.total) }}</p>
  </template>
</template>

<style scoped>
table { width: 100%; border-collapse: collapse; margin-top: 8px; }
td { padding: 4px 0; border-bottom: 1px solid #eee; }
td:last-child { text-align: right; }
.total { font-size: 1.5rem; font-weight: 700; margin: 12px 0; }
</style>
