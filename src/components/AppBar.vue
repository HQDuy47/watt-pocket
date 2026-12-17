<script setup>
import Icon from './Icon.vue';
import { back } from '../router.js';

defineProps({ title: { type: String, required: true }, backable: Boolean, wordmark: Boolean });
</script>

<template>
  <header class="appbar">
    <button v-if="backable" type="button" class="icon-btn" aria-label="Back" @click="back"><Icon name="back" /></button>
    <h1 class="title head-slab" :class="{ wordmark }">{{ title }}</h1>
    <div class="end"><slot /></div>
  </header>
</template>

<style scoped>
.appbar { position: sticky; top: 0; z-index: var(--z-sticky-nav); display: flex; align-items: center; gap: var(--space-xs); min-height: 56px; padding: env(safe-area-inset-top) var(--space-xs) 0 var(--space-md); background: var(--color-paper); border-bottom: var(--rule-hair) solid var(--color-ink); }
.appbar:has(> .icon-btn:first-child) { padding-left: var(--space-2xs); }
.title { flex: 1; min-width: 0; max-width: none; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: var(--text-lg); }
.wordmark { font-size: var(--text-xl); }
.end { display: flex; align-items: center; }
</style>
