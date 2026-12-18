// Entry module. The html element already carries the class "js" (inline script in the layout).
// Loads each feature module only when its elements are on the page. No third-party code.

const MODULES = [
  ['[data-toaster]', './toast.js'],
  ['[data-header], [data-drawer], [data-menu], [data-totop]', './nav.js'],
  ['[data-dialog]', './dialog.js'],
  ['[data-tabs]', './tabs.js'],
  ['[data-copy], [data-copy-link]', './copy.js'],
  ['[data-counter], [data-error-summary], [data-confirm-input]', './form.js'],
  ['[data-toc]', './toc.js'],
  ['[data-retro-grid]', './motion.js'],
  ['[data-tooltip]', './tooltip.js'],
  ['[data-lang-hint], [data-dismissible]', './lang-hint.js'],
  ['[data-search-input]', './search.js'],
  ['[data-contact-form]', './contact.js'],
  ['[data-toast-demos], [data-computed]', './gallery.js'],
  ['[data-anim-stage], [data-anim-icon]', './anim/index.js'],
];

// Pictures and animations are not offered for saving or dragging (docs/integrations/medien.md). Only a
// hurdle: the browser has downloaded them anyway. Text and links keep their normal context menu.
const isMedia = (target) => target instanceof Element && target.closest('img, canvas') !== null;
document.addEventListener('contextmenu', (event) => {
  if (isMedia(event.target)) event.preventDefault();
});
document.addEventListener('dragstart', (event) => {
  if (isMedia(event.target)) event.preventDefault();
});

for (const [selector, path] of MODULES) {
  if (document.querySelector(selector)) {
    import(path).catch((error) => {
      console.error(`Module ${path} failed to load`, error);
    });
  }
}
