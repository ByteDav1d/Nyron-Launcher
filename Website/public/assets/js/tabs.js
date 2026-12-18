// Tabs (PROMPT 7.8), WAI-ARIA tabs pattern with automatic activation. Without JavaScript the tab bar
// is a list of jump links and every panel is shown with its own heading.

for (const tabs of document.querySelectorAll('[data-tabs]')) {
  const list = tabs.querySelector('[data-tabs-list]');
  const tabEls = [...tabs.querySelectorAll('[data-tab]')];
  const panels = tabEls.map((tab) => document.getElementById(tab.getAttribute('href')?.slice(1) ?? ''));
  if (!list || panels.some((panel) => !panel)) continue;

  list.setAttribute('role', 'tablist');
  tabEls.forEach((tab, i) => {
    const panel = panels[i];
    tab.id = tab.id || `${panel.id}-tab`;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panel.id);
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);
    panel.tabIndex = 0;
  });

  const select = (index, focus) => {
    tabEls.forEach((tab, i) => {
      const active = i === index;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      panels[i].hidden = !active;
    });
    if (!focus) return;
    // Keep the active tab visible in a horizontally scrolling bar without moving the page.
    const tab = tabEls[index];
    const left = tab.offsetLeft - list.offsetLeft;
    if (left < list.scrollLeft) list.scrollLeft = left;
    else if (left + tab.offsetWidth > list.scrollLeft + list.clientWidth) list.scrollLeft = left + tab.offsetWidth - list.clientWidth;
    tab.focus();
  };

  const fromHash = panels.findIndex((panel) => `#${panel.id}` === window.location.hash);
  select(fromHash === -1 ? 0 : fromHash, false);

  tabEls.forEach((tab, i) => {
    tab.addEventListener('click', (event) => {
      event.preventDefault();
      select(i, true);
    });
    tab.addEventListener('keydown', (event) => {
      let next = null;
      if (event.key === 'ArrowRight') next = (i + 1) % tabEls.length;
      else if (event.key === 'ArrowLeft') next = (i - 1 + tabEls.length) % tabEls.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabEls.length - 1;
      if (next !== null) {
        event.preventDefault();
        select(next, true);
      }
    });
  });
}
