<script setup>
import { watch } from 'vue';
import RoomList from './features/rooms/RoomList.vue';
import RoomScreen from './features/rooms/RoomScreen.vue';
import SettingsScreen from './features/rooms/SettingsScreen.vue';
import { route } from './router.js';

// Each screen opens at its top, as an app's would.
watch(route, () => scrollTo(0, 0));
</script>

<template>
  <div class="shell">
    <RoomScreen v-if="route.name === 'room'" :id="route.id" />
    <SettingsScreen v-else-if="route.name === 'settings'" />
    <RoomList v-else />
  </div>
</template>

<style scoped>
.shell { display: flex; flex-direction: column; min-height: 100dvh; width: 100%; max-width: 560px; margin-inline: auto; background: var(--color-paper); }
@media (min-width: 40rem) { .shell { box-shadow: var(--shadow-card); } }
</style>
