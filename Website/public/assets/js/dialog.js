// Modal (PROMPT 7.10): native <dialog> with showModal(). Esc closes (native). A click beside the panel
// closes only if the press also started there. Focus returns to the element that opened the dialog.

const root = document.documentElement;

for (const dialog of document.querySelectorAll('dialog[data-dialog]')) {
  let opener = null;
  let pressedOnBackdrop = false;

  const outside = (event) => {
    const rect = dialog.getBoundingClientRect();
    return (
      event.target === dialog &&
      (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)
    );
  };

  dialog.addEventListener('pointerdown', (event) => {
    pressedOnBackdrop = outside(event);
  });
  dialog.addEventListener('click', (event) => {
    if (pressedOnBackdrop && outside(event)) dialog.close();
    pressedOnBackdrop = false;
  });
  dialog.addEventListener('close', () => {
    root.classList.remove('has-modal');
    opener?.focus();
    opener = null;
  });
  for (const button of dialog.querySelectorAll('[data-dialog-close]')) {
    button.addEventListener('click', () => dialog.close());
  }

  for (const trigger of document.querySelectorAll(`[data-dialog-open="${dialog.id}"]`)) {
    trigger.addEventListener('click', () => {
      opener = trigger;
      root.classList.add('has-modal');
      dialog.showModal();
    });
  }
}
