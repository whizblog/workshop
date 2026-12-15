import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
import { fileURLToPath } from 'node:url';
const source = await readFile(
  new URL('../public/theme.js', import.meta.url),
  'utf8',
);
function start({ saved, query = '', dark = false, blocked = false } = {}) {
  const values = new Map(saved ? [['whiz-theme:test', saved]] : []);
  const writes = [];
  const mediaListeners = new Map();
  const windowListeners = new Map();
  const root = { dataset: {}, style: {} };
  const media = {
    matches: dark,
    addEventListener: (name, fn) => mediaListeners.set(name, fn),
  };
  const document = {
    currentScript: { dataset: { themeKey: 'whiz-theme:test' } },
    documentElement: root,
    querySelectorAll: () => [],
    addEventListener: () => {},
  };
  const window = {
    location: { search: query },
    matchMedia: () => media,
    dispatchEvent: () => {},
    addEventListener: (name, fn) => windowListeners.set(name, fn),
  };
  const localStorage = {
    getItem: (key) => {
      if (blocked) throw new Error('blocked');
      return values.get(key) || null;
    },
    setItem: (key, value) => {
      if (blocked) throw new Error('blocked');
      values.set(key, value);
      writes.push([key, value]);
    },
  };
  runInNewContext(
    source,
    {
      document,
      window,
      localStorage,
      URLSearchParams,
      CustomEvent: class {
        constructor(type, options) {
          this.type = type;
          this.detail = options.detail;
        }
      },
    },
    { filename: fileURLToPath(new URL('../public/theme.js', import.meta.url)) },
  );
  return {
    root,
    window,
    values,
    writes,
    media,
    mediaListeners,
    windowListeners,
  };
}
test('first paint follows the system, with a saved explicit choice taking priority', () => {
  assert.equal(start({ dark: true }).root.dataset.theme, 'dark');
  assert.equal(
    start({ dark: true, saved: 'light' }).root.dataset.theme,
    'light',
  );
  assert.equal(
    start({ dark: true, saved: 'invalid' }).root.dataset.theme,
    'dark',
  );
});
test('a preview URL selects a theme without changing the saved preference', () => {
  const app = start({ saved: 'light', query: '?theme=dark' });
  assert.equal(app.root.dataset.theme, 'dark');
  assert.equal(app.values.get('whiz-theme:test'), 'light');
  assert.equal(app.writes.length, 0);
});
test('explicit controls persist a valid choice and still work with storage blocked', () => {
  const app = start();
  app.window.whizTheme.set('dark');
  assert.equal(app.root.dataset.theme, 'dark');
  assert.equal(app.root.style.colorScheme, 'dark');
  assert.equal(app.values.get('whiz-theme:test'), 'dark');
  app.window.whizTheme.set('invalid');
  assert.equal(app.root.dataset.theme, 'dark');
  const blocked = start({ blocked: true });
  blocked.window.whizTheme.set('dark');
  assert.equal(blocked.root.dataset.theme, 'dark');
});
test('system changes follow the user until an explicit preference is selected', () => {
  const app = start();
  app.media.matches = true;
  app.mediaListeners.get('change')();
  assert.equal(app.root.dataset.theme, 'dark');
  app.window.whizTheme.set('light');
  app.mediaListeners.get('change')();
  assert.equal(app.root.dataset.theme, 'light');
});

test('cross-tab preferences sync without overriding an embedded preview theme', () => {
  const app = start();
  app.values.set('whiz-theme:test', 'dark');
  app.windowListeners.get('storage')({ key: 'whiz-theme:test' });
  assert.equal(app.root.dataset.theme, 'dark');
  const preview = start({ query: '?theme=light' });
  preview.values.set('whiz-theme:test', 'dark');
  preview.windowListeners.get('storage')({ key: 'whiz-theme:test' });
  assert.equal(preview.root.dataset.theme, 'light');
});
