<script setup>
import { ref, computed } from 'vue';
import AppBar from '../../components/AppBar.vue';
import { state, addRoom, removeRoom } from './useMonth.js';
import { message, working, onImport, onNextMonth } from '../excel/useFileActions.js';

const newName = ref('');
const confirming = ref(null); // the room whose removal waits for a second press
const confirmNext = ref(false);
const missing = computed(() => state.rooms.filter((r) => r.end.reading === '').map((r) => r.name));

function add() {
  const name = newName.value.trim();
  if (!name) return;
  addRoom(name);
  newName.value = '';
}

async function remove(room) {
  if (confirming.value !== room.id) return (confirming.value = room.id);
  confirming.value = null;
  await removeRoom(room);
}

async function nextMonth() {
  if (!confirmNext.value) return (confirmNext.value = true);
  confirmNext.value = false;
  await onNextMonth();
}
</script>

<template>
  <AppBar title="Settings" backable />

  <main class="content">
    <section class="group">
      <h2 class="head-slab">New month</h2>
      <p class="small">Every end reading, date and photo becomes the start of the next month, and the end side empties.</p>
      <button type="button" class="btn btn--primary" :disabled="working || !state.rooms.length || missing.length > 0" @click="nextMonth">{{ confirmNext ? 'Press again to start' : 'Start next month' }}</button>
      <p v-if="state.rooms.length && missing.length" class="small">Waiting for an end reading: {{ missing.join(', ') }}.</p>
    </section>

    <section class="group">
      <h2 class="head-slab">Price</h2>
      <label class="field"><span class="small">Price per kWh (₫)</span><input v-model.number="state.rate" type="number" inputmode="numeric" min="0" name="rate"></label>
    </section>

    <section class="group">
      <h2 class="head-slab">Rooms</h2>
      <ul class="rooms">
        <li v-for="room in state.rooms" :key="room.id">
          <label class="field"><span class="visually-hidden">Room name</span><input v-model="room.name" type="text" :name="`name-${room.id}`"></label>
          <button type="button" class="btn" @click="remove(room)">{{ confirming === room.id ? 'Press again' : 'Remove' }}</button>
        </li>
      </ul>
      <form class="add" @submit.prevent="add">
        <label class="field"><span class="small">New room</span><input v-model="newName" type="text" name="new-room" placeholder="Phòng 6 (name)"></label>
        <button type="submit" class="btn">Add</button>
      </form>
    </section>

    <section class="group">
      <h2 class="head-slab">Excel file</h2>
      <p class="small">Replaces every room, reading and photo here with the file’s. Export first if you need this month’s.</p>
      <label class="btn" :aria-busy="working">Import Excel file<input type="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" @change="onImport"></label>
    </section>

    <p class="small" role="status">{{ message }}</p>
  </main>
</template>

<style scoped>
.content { flex: 1; display: grid; gap: var(--space-xl); align-content: start; width: 100%; padding: var(--space-lg) var(--space-md) var(--space-2xl); }
.group { display: grid; gap: var(--space-sm); justify-items: start; border-top: var(--rule-hair) solid var(--color-ink); padding-top: var(--space-md); }
h2 { font-size: var(--text-lg); }
.group > .field, .rooms, .add { width: 100%; }
.rooms { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-xs); }
.rooms li, .add { display: flex; gap: var(--space-xs); align-items: stretch; }
.rooms .field, .add .field { flex: 1; min-width: 0; }
.rooms .btn, .add .btn { min-height: 56px; }
</style>
