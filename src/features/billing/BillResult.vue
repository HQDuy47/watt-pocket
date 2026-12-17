<script setup>
import { computed } from 'vue';
import { calcBill } from './calc.js';
import { useReadings } from '../readings/useReadings.js';

const { kwh, vatPercent } = useReadings();
const bill = computed(() => (kwh.value !== null && kwh.value >= 0 ? calcBill(kwh.value, Number(vatPercent.value) || 0) : null));
const num = (n) => n.toLocaleString('en-US');
// shortcut: Six Caps figures are about 0.21em wide, so the size comes from the character count; measure the line if a figure ever overflows.
const fit = (text, share = 100) => ({ fontSize: `min(${(share / (text.length * 0.225)).toFixed(1)}cqi, 22rem)` });
const total = computed(() => (bill.value ? num(bill.value.total) : ''));
</script>

<template>
  <section class="bill" aria-labelledby="bill-head">
    <h2 id="bill-head" class="head-slab">The bill</h2>

    <p v-if="kwh !== null && kwh < 0" class="note" role="alert">The current reading is lower than the previous one. Please check again.</p>

    <template v-else-if="bill">
      <dl class="used">
        <dt class="head-slab">Usage</dt>
        <dd class="num">{{ kwh }} kWh</dd>
      </dl>
      <table>
        <thead>
          <tr><th scope="col">Tier</th><th scope="col" class="r">Units × price</th><th scope="col" class="r">Amount</th></tr>
        </thead>
        <tbody>
          <tr v-for="l in bill.lines" :key="l.from">
            <th scope="row">{{ l.from }} to {{ l.to === Infinity ? 'above' : l.to }} kWh</th>
            <td class="r num">{{ l.units }} × {{ num(l.price) }}</td>
            <td class="r num">{{ num(l.amount) }}</td>
          </tr>
          <tr class="vat">
            <th scope="row">VAT {{ vatPercent }}%</th>
            <td></td>
            <td class="r num">{{ num(bill.vat) }}</td>
          </tr>
        </tbody>
      </table>
      <div class="total">
        <p class="figure num" :style="fit(total)">{{ total }}</p>
        <p class="small">Total in VND, VAT included</p>
      </div>
    </template>

    <p v-else class="note">Enter the previous and current readings to price the bill.</p>
  </section>
</template>

<style scoped>
.bill { container-type: inline-size; display: grid; gap: var(--space-md); align-content: start; border-top: var(--rule-bar) solid var(--color-ink); padding-top: var(--space-md); min-width: 0; }
h2 { font-size: var(--text-2xl); }
.used { display: flex; justify-content: space-between; align-items: baseline; gap: var(--space-md); margin: 0; padding-bottom: var(--space-xs); border-bottom: var(--rule-hair) solid var(--color-ink); }
.used dt { font-size: var(--text-lg); }
.used dd { margin: 0; font-weight: 600; font-size: var(--text-lg); }
table { width: 100%; border-collapse: collapse; }
th, td { padding: var(--space-xs) 0; border-bottom: var(--rule-hair) solid var(--color-rule); text-align: left; font-weight: 400; vertical-align: baseline; }
thead th { font-size: var(--text-sm); font-weight: 500; color: var(--color-muted); white-space: nowrap; }
tbody th { font-weight: 600; }
td + td, th + td { padding-left: var(--space-sm); }
.r { text-align: right; }
.vat th, .vat td { border-bottom: var(--rule-hair) solid var(--color-ink); }
.total { display: grid; gap: var(--space-sm); }
.figure { padding-bottom: 0.06em; font-family: var(--font-display); font-weight: 400; line-height: 0.88; letter-spacing: var(--tracking-display); color: var(--color-accent); white-space: nowrap; }
.note { padding: var(--space-lg); background: var(--color-paper-2); max-width: none; }
</style>
