// Form helpers (PROMPT 7.6). Checks stay on the server; this only improves the page:
// character counter from 80 %, focus on the error summary, summary links focus their field,
// type-to-confirm fields enable their button.

const locale = document.documentElement.lang || 'de';

for (const field of document.querySelectorAll('textarea[data-counter], input[data-counter]')) {
  const max = Number(field.getAttribute('maxlength') ?? 0);
  const output = field.parentElement?.querySelector('[data-counter-output]');
  if (!max || !output) continue;
  const template = output.getAttribute('data-counter-template') ?? '{count} / {max}';
  const always = output.hasAttribute('data-counter-always');
  const format = new Intl.NumberFormat(locale);
  const update = () => {
    const count = field.value.length;
    output.textContent = template.replace('{count}', format.format(count)).replace('{max}', format.format(max));
    output.hidden = !always && count < max * 0.8;
  };
  field.addEventListener('input', update);
  update();
}

for (const summary of document.querySelectorAll('[data-error-summary]')) {
  if (summary.getAttribute('data-error-summary') === 'focus') summary.focus();
  summary.addEventListener('click', (event) => {
    const link = event.target instanceof Element ? event.target.closest('a[href^="#"]') : null;
    if (!link) return;
    const target = document.getElementById(link.getAttribute('href').slice(1));
    if (!target) return;
    event.preventDefault();
    const label = document.querySelector(`label[for="${CSS.escape(target.id)}"]`);
    (label ?? target).scrollIntoView({ block: 'center' });
    target.focus({ preventScroll: true });
  });
}

for (const input of document.querySelectorAll('input[data-confirm-input]')) {
  const expected = (input.getAttribute('data-confirm-input') ?? '').toLocaleLowerCase(locale);
  const button = document.getElementById(input.getAttribute('data-confirm-target') ?? '');
  if (!button) continue;
  const update = () => {
    button.disabled = input.value.trim().toLocaleLowerCase(locale) !== expected;
  };
  input.addEventListener('input', update);
  update();
}
