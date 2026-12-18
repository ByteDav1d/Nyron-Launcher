// Copy buttons (PROMPT 7.13) and "copy link" next to FAQ questions (7.9). Success: the icon shows a
// tick for 2 s and a success toast appears. Failure: an error toast with the manual way.

import { strings } from './strings.js';
import { toast } from './toast.js';

async function write(text) {
  if (!navigator.clipboard || !window.isSecureContext) throw new Error('Clipboard not available');
  await navigator.clipboard.writeText(text);
}

function flashIcon(button) {
  const use = button.querySelector('use');
  if (!use) return;
  const href = use.getAttribute('href') ?? '';
  if (button.dataset.copyIcon === undefined) button.dataset.copyIcon = href;
  use.setAttribute('href', href.replace(/#.*$/, '#check'));
  window.clearTimeout(Number(button.dataset.copyTimer ?? 0));
  button.dataset.copyTimer = String(
    window.setTimeout(() => {
      use.setAttribute('href', button.dataset.copyIcon ?? href);
    }, 2000),
  );
}

export async function copyText(text, button, successTitle) {
  try {
    await write(text);
    if (button) flashIcon(button);
    toast.success(successTitle);
    return true;
  } catch {
    toast.error(strings.copyFailedTitle, strings.copyFailedText);
    return false;
  }
}

document.addEventListener('click', (event) => {
  if (!(event.target instanceof Element)) return;
  const copy = event.target.closest('[data-copy]');
  if (copy) {
    const scope = copy.closest('.nyr-code') ?? copy.parentElement;
    const source = scope?.querySelector('[data-copy-source]');
    if (source) copyText((source.textContent ?? '').trim(), copy, strings.copied);
    return;
  }
  const link = event.target.closest('[data-copy-link]');
  if (link) {
    const hash = link.getAttribute('data-copy-link') ?? '';
    const url = `${window.location.origin}${window.location.pathname}${hash.startsWith('#') ? hash : ''}`;
    copyText(url, link, strings.linkCopied);
  }
});
