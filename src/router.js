import { ref } from 'vue';

// Three screens, kept in the URL hash so the phone's back gesture moves between them: '#/', '#/room/<id>', '#/settings'.
const parse = (hash) => {
  const [, name, id] = hash.replace(/^#\/?/, '').match(/^([a-z]*)\/?(.*)$/) || [];
  return { name: name || 'home', id: id ? decodeURIComponent(id) : null };
};

export const route = ref(parse(location.hash));
let inApp = 0; // screens opened from inside the app, so back can return through history

addEventListener('hashchange', () => (route.value = parse(location.hash)));

export function go(path, { replace = false } = {}) {
  if (replace) history.replaceState(null, '', `#${path}`), (route.value = parse(location.hash));
  else inApp++, (location.hash = path);
}

export function back() {
  if (inApp > 0) inApp--, history.back();
  else go('/', { replace: true });
}
