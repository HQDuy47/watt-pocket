<script setup>
import { ref } from 'vue';
import { state, addRoom, removeRoom } from './useMonth.js';

const newName = ref('');
const confirming = ref(null); // the room whose removal waits for a second press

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
</script>

<template>
  <details class="settings">
    <summary class="head-slab">Rooms and price</summary>
    <div class="body">
      <label class="field field--rate"><span class="small">Price per kWh (₫)</span><input v-model.number="state.rate" type="number" inputmode="numeric" min="0" name="rate"></label>
      <ul class="rooms">
        <li v-for="room in state.rooms" :key="room.id">
          <label class="field"><span class="visually-hidden">Room name</span><input v-model="room.name" type="text" :name="`name-${room.id}`"></label>
          <button type="button" class="btn btn--frame" @click="remove(room)">{{ confirming === room.id ? 'Press again to remove' : 'Remove' }}</button>
        </li>
      </ul>
      <form class="add" @submit.prevent="add">
        <label class="field"><span class="small">New room</span><input v-model="newName" type="text" name="new-room" placeholder="Phòng 6 (name)"></label>
        <button type="submit" class="btn btn--frame">Add room</button>
      </form>
      <slot />
    </div>
  </details>
</template>

<style scoped>
.settings { border-top: var(--rule-bar) solid var(--color-ink); padding-top: var(--space-md); }
summary { cursor: pointer; font-size: var(--text-xl); list-style-position: inside; }
summary:focus-visible { outline: 2px solid var(--color-focus); outline-offset: 3px; }
.body { display: grid; gap: var(--space-lg); padding-top: var(--space-md); }
.rooms { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-xs); }
.rooms li, .add { display: flex; gap: var(--space-xs); align-items: end; }
.rooms .field, .add .field { flex: 1; }
.field { display: grid; gap: var(--space-2xs); }
.field--rate { max-width: 12rem; }
input { width: 100%; min-height: 44px; padding: 0 var(--space-sm); border: 1px solid var(--color-ink); border-radius: 0; background: var(--color-paper); color: var(--color-ink); font: 600 var(--text-md)/1 var(--font-body); }
input:hover { background: var(--color-paper-2); }
input:focus-visible { outline: 2px solid var(--color-focus); outline-offset: -3px; }
input::placeholder { color: var(--color-muted); font-weight: 400; }
.btn { min-height: 44px; }
</style>
