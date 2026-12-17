import { ref, computed, watch } from 'vue';

// Declared outside the function so every component shares the same state.
// 'chiSoCu' is the key used by the first (Vietnamese) version; read it so saved readings carry over.
const previous = ref(Number(localStorage.getItem('previousReading') ?? localStorage.getItem('chiSoCu')) || '');
const current = ref('');
const vatPercent = ref(Number(localStorage.getItem('vat') ?? 8));

watch(vatPercent, (v) => localStorage.setItem('vat', v));

const kwh = computed(() => (previous.value === '' || current.value === '' ? null : current.value - previous.value));

function saveCurrentAsPrevious() {
  localStorage.setItem('previousReading', current.value);
  previous.value = current.value;
  current.value = '';
}

export function useReadings() {
  return { previous, current, vatPercent, kwh, saveCurrentAsPrevious };
}
