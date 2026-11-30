// Moves a page's "Open in Colab" badge (<div className="colab-link"> in the MDX)
// into the page header, left of Mintlify's "Copy page" button.
// style.css hides the original badge while the header copy exists; without
// JavaScript, the badge stays where the MDX puts it.
(function() {
  const headerBadgeClass = 'colab-link-header';

  function placeBadge() {
    // Mintlify renders the menu twice and shows one, depending on the layout.
    const menu = [...document.querySelectorAll('#page-context-menu')]
      .find(function(element) { return element.offsetParent !== null; });
    const badge = document.querySelector('.colab-link:not(.' + headerBadgeClass + ')');
    const badgeHref = badge ? badge.querySelector('a')?.href || '' : '';
    const existing = document.querySelector('.' + headerBadgeClass);

    // The header badge is stale when this page has no badge, when it belongs to the
    // previous page, or when a layout change hid the menu that holds it.
    const isStale = existing && (
      !badge
      || existing.dataset.href !== badgeHref
      || existing.parentElement !== menu
    );
    if (isStale) {
      existing.remove();
    }
    if (!menu || !badge || document.querySelector('.' + headerBadgeClass)) return;

    const clone = badge.cloneNode(true);
    clone.classList.add(headerBadgeClass);
    clone.dataset.href = badgeHref;
    menu.insertBefore(clone, menu.firstChild);
  }

  let scheduled = false;
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(function() {
      scheduled = false;
      placeBadge();
    });
  }

  new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener('mintlify:navigate', schedule);
  window.addEventListener('resize', schedule);
  schedule();
})();
