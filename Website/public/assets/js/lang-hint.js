// Language hint (PROMPT 9.1) and closable announcement bar (10.4). Both remember "closed" for the
// browser session in sessionStorage: a UI flag, no cookie and nothing sent to the server.

function remembered(key) {
  try {
    return window.sessionStorage.getItem(key) === '1';
  } catch {
    return false;
  }
}

function remember(key) {
  try {
    window.sessionStorage.setItem(key, '1');
  } catch {
    // Storage can be blocked; the bar then simply comes back on the next page.
  }
}

const hint = document.querySelector('[data-lang-hint]');
if (hint) {
  const key = 'nyr-lang-hint';
  const target = hint.getAttribute('data-lang-target') ?? '';
  const preferred = (navigator.languages?.[0] ?? navigator.language ?? '').toLowerCase().split('-')[0];
  if (!remembered(key) && preferred === target) hint.hidden = false;
  hint.querySelector('[data-dismiss]')?.addEventListener('click', () => {
    hint.hidden = true;
    remember(key);
  });
  hint.querySelector('[data-lang-switch]')?.addEventListener('click', () => remember(key));
}

for (const bar of document.querySelectorAll('[data-dismissible]')) {
  const key = `nyr-${bar.getAttribute('data-dismissible')}-${bar.getAttribute('data-dismiss-key') ?? ''}`;
  if (remembered(key)) {
    bar.hidden = true;
    continue;
  }
  bar.querySelector('[data-dismiss]')?.addEventListener('click', () => {
    bar.hidden = true;
    remember(key);
  });
}
