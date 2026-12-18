// Help search (PROMPT 15.1): the "/" key focuses the search field unless the visitor is typing somewhere.
// After a search, the result heading receives focus so screen readers announce the number of hits.

const input = document.querySelector('[data-search-input]');

document.addEventListener('keydown', (event) => {
  if (!input || event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey) return;
  const target = event.target;
  if (target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
  event.preventDefault();
  input.focus();
  input.select();
});

const results = document.querySelector('[data-results]');
if (results && !window.location.hash) results.focus({ preventScroll: false });
