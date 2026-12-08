// Runs before page paint. Each standalone starter keeps its own preference.
(function () {
  const key = document.currentScript?.dataset.themeKey || 'whiz-theme:gallery';
  const root = document.documentElement;
  const valid = (value) => value === 'light' || value === 'dark';
  const media = window.matchMedia?.('(prefers-color-scheme: dark)');
  let override = new URLSearchParams(window.location.search).get('theme');
  if (!valid(override)) override = null;
  const previewTheme = override;
  function stored() {
    try {
      const value = localStorage.getItem(key);
      return valid(value) ? value : null;
    } catch {
      return null;
    }
  }
  function updateControls() {
    for (const button of document.querySelectorAll('[data-theme-value]')) {
      button.setAttribute(
        'aria-pressed',
        String(button.dataset.themeValue === root.dataset.theme),
      );
    }
  }
  function apply(value) {
    root.dataset.theme = value;
    root.style.colorScheme = value;
    updateControls();
    window.dispatchEvent(
      new CustomEvent('whiz:themechange', { detail: value }),
    );
  }
  function resolve() {
    return override || stored() || (media?.matches ? 'dark' : 'light');
  }
  window.whizTheme = {
    set(value) {
      if (!valid(value)) return;
      override = value;
      try {
        localStorage.setItem(key, value);
      } catch {}
      apply(value);
    },
    get() {
      return root.dataset.theme;
    },
  };
  apply(resolve());
  document.addEventListener('click', (event) => {
    const button = event.target.closest?.('[data-theme-value]');
    if (button) window.whizTheme.set(button.dataset.themeValue);
  });
  document.addEventListener('DOMContentLoaded', updateControls);
  media?.addEventListener('change', () => {
    if (!override && !stored()) apply(resolve());
  });
  window.addEventListener('storage', (event) => {
    if (event.key === key || event.key === null) {
      override = previewTheme;
      apply(resolve());
    }
  });
})();
