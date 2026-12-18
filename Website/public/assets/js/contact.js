// Contact form (PROMPT 16.3): fields that only matter for some topics are hidden for the others, and the
// submit button shows a busy state. Without JavaScript every field stays visible; the server ignores fields
// that do not belong to the chosen topic.

const form = document.querySelector('[data-contact-form]');
const select = form?.querySelector('[data-topic-select]');

function sync() {
  if (!form || !(select instanceof HTMLSelectElement)) return;
  for (const field of form.querySelectorAll('[data-show-for]')) {
    const topics = (field.getAttribute('data-show-for') ?? '').split(/\s+/);
    const show = topics.includes(select.value);
    field.hidden = !show;
    for (const control of field.querySelectorAll('input, textarea, select')) control.disabled = !show;
  }
}

select?.addEventListener('change', sync);
sync();

const button = form?.querySelector('button[type="submit"][data-busy-label]');
const label = button?.querySelector('.nyr-btn__content');
const idleLabel = label?.innerHTML ?? '';

form?.addEventListener('submit', () => {
  if (!(button instanceof HTMLButtonElement)) return;
  // Disable only after the browser has collected the form data.
  window.setTimeout(() => {
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    if (label) label.textContent = button.getAttribute('data-busy-label') ?? '';
  }, 0);
});

// Back/forward cache: a restored page must not keep the busy state.
window.addEventListener('pageshow', (event) => {
  if (!event.persisted || !(button instanceof HTMLButtonElement)) return;
  button.disabled = false;
  button.removeAttribute('aria-busy');
  if (label) label.innerHTML = idleLabel;
});
