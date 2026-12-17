<script setup>
// One small set of line icons, drawn on a 24 grid; the label comes from the control that holds the icon.
defineProps({ name: { type: String, required: true } });
const paths = {
  back: 'M15 5 8 12l7 7',
  next: 'M9 5l7 7-7 7',
  settings: 'M4 7h10M18 7h2M4 17h4M12 17h8M16 5v4M10 15v4',
  camera: 'M4 8h3l2-3h6l2 3h3v11H4zM12 16.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7',
  image: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15.5 9.5h.01',
  download: 'M12 4v11M7 10l5 5 5-5M5 20h14',
};
</script>

<template>
  <svg class="icon" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">
    <path :d="paths[name]" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="miter" />
  </svg>
</template>

<style scoped>
.icon { flex-shrink: 0; }
</style>
