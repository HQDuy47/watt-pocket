import { ref } from 'vue';
import { state, photoOf, replaceWith, startNextMonth } from '../rooms/useMonth.js';
import { importSheet, exportSheet } from './excel.js';

// File actions shared by the room list and the settings screen, with one status line between them.
export const message = ref('');
export const working = ref(false);

export async function onImport(e) {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  working.value = true;
  message.value = 'Reading the file…';
  try {
    const data = await importSheet(file);
    if (!data.rooms.length) throw new Error('no rooms');
    await replaceWith(data);
    message.value = `Loaded ${data.rooms.length} rooms from ${file.name}.`;
  } catch (err) {
    console.error(err);
    message.value = 'This file does not look like the electricity sheet (rooms from row 4, readings in D and G). Nothing was changed.';
  } finally {
    working.value = false;
  }
}

export async function onExport() {
  working.value = true;
  try {
    await exportSheet(state, photoOf);
    message.value = 'Excel file saved to your downloads.';
  } catch (err) {
    console.error(err);
    message.value = 'Could not build the Excel file. Please try again.';
  } finally {
    working.value = false;
  }
}

export async function onNextMonth() {
  await startNextMonth();
  message.value = 'New month started: every end reading is now the start reading.';
}
