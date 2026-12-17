<script setup>
import { computed } from 'vue';
import AppBar from '../../components/AppBar.vue';
import Icon from '../../components/Icon.vue';
import { go } from '../../router.js';
import { state, total, priced, photoOf, usage, amount } from './useMonth.js';
import { message, working, onImport, onExport } from '../excel/useFileActions.js';

const vnd = (n) => n.toLocaleString('en-US');
const done = computed(() => state.rooms.filter((r) => r.end.reading !== '').length);
const line = (room) => {
  const u = usage(room);
  if (room.end.reading === '') return `Start ${room.start.reading === '' ? 'not set' : room.start.reading}, not read yet`;
  if (u !== null && u < 0) return 'End is lower than start, check it';
  return `${room.end.reading} now, ${u} kWh used`;
};
</script>

<template>
  <AppBar title="Watt Pocket" wordmark>
    <button type="button" class="icon-btn" aria-label="Settings" @click="go('/settings')"><Icon name="settings" /></button>
  </AppBar>

  <main class="content">
    <section v-if="!state.rooms.length" class="empty">
      <h2 class="head-slab">No rooms yet</h2>
      <p>Import last month’s Excel file to load the rooms, readings and photos. Its end readings become this month’s start.</p>
      <label class="btn btn--primary" :aria-busy="working">Import Excel file<input type="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" @change="onImport"></label>
      <p class="small" role="status">{{ message }}</p>
    </section>

    <template v-else>
      <p class="progress small">{{ done }} of {{ state.rooms.length }} rooms read</p>
      <ul class="list">
        <li v-for="room in state.rooms" :key="room.id">
          <button type="button" class="row" @click="go(`/room/${encodeURIComponent(room.id)}`)">
            <span class="thumb">
              <img v-if="photoOf(room, 'end')" :src="photoOf(room, 'end').url" alt="">
              <Icon v-else name="camera" />
            </span>
            <span class="text">
              <span class="name">{{ room.name }}</span>
              <span class="small line">{{ line(room) }}</span>
            </span>
            <span v-if="room.end.reading === ''" class="chip chip--todo">To read</span>
            <span v-else-if="amount(room) === null" class="chip chip--warn">Check</span>
            <span v-else class="due num">{{ vnd(amount(room)) }}</span>
            <Icon name="next" class="chev" />
          </button>
        </li>
      </ul>
      <p class="small status" role="status">{{ message }}</p>
    </template>
  </main>

  <footer v-if="state.rooms.length" class="dock">
    <div class="sum">
      <span class="small">This month, {{ priced }} of {{ state.rooms.length }} rooms</span>
      <span class="figure">{{ vnd(total) }} <span class="unit">₫</span></span>
    </div>
    <button type="button" class="btn btn--primary" :disabled="working" @click="onExport"><Icon name="download" />Export</button>
  </footer>
</template>

<style scoped>
.content { flex: 1; width: 100%; padding: var(--space-md) var(--space-md) var(--space-xl); }
.empty { display: grid; gap: var(--space-md); justify-items: start; padding-top: var(--space-xl); }
.empty h2 { font-size: var(--text-2xl); }
.progress { margin-bottom: var(--space-xs); }
.list { list-style: none; margin: 0; padding: 0; border-top: var(--rule-hair) solid var(--color-ink); }
.list li { border-bottom: var(--rule-hair) solid var(--color-rule); }
.row { display: flex; align-items: center; gap: var(--space-sm); width: 100%; min-height: 76px; padding: var(--space-sm) 0; border: 0; background: none; color: inherit; font: inherit; text-align: left; cursor: pointer; -webkit-tap-highlight-color: transparent; transition: background-color var(--dur-short) var(--ease-out); }
.row:hover { background: var(--color-paper-3); }
.row:active { background: var(--color-rule); }
.row:focus-visible { outline: 2px solid var(--color-focus); outline-offset: -2px; }
.thumb { display: grid; place-items: center; width: 52px; height: 52px; flex-shrink: 0; overflow: hidden; border-radius: var(--radius-pill); background: var(--color-paper-3); box-shadow: inset 0 0 0 1px var(--color-rule); color: var(--color-muted); }
.thumb img { width: 100%; height: 100%; object-fit: cover; }
.text { display: grid; gap: var(--space-3xs); flex: 1; min-width: 0; }
.name { font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.line { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.due { font-size: var(--text-md); font-weight: 500; white-space: nowrap; }
.chev { color: var(--color-muted); }
.status { margin-top: var(--space-md); }
.dock { position: sticky; bottom: 0; z-index: var(--z-sticky); display: flex; align-items: center; gap: var(--space-md); padding: var(--space-sm) var(--space-md) calc(var(--space-sm) + env(safe-area-inset-bottom)); background: var(--color-paper-2); border-top: 2px solid var(--color-ink); }
.sum { display: grid; gap: var(--space-3xs); flex: 1; min-width: 0; }
.figure { font-family: var(--font-display); font-weight: var(--display-weight); font-size: var(--text-2xl); line-height: 1; letter-spacing: var(--tracking-display); font-variant-numeric: tabular-nums; white-space: nowrap; }
.unit { font-size: var(--text-md); color: var(--color-muted); letter-spacing: 0; }
@media (prefers-reduced-motion: reduce) { .row { transition: none; } }
</style>
