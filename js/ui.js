/* ==========================================================================
   CollegeConnect — UI Primitives (Toasts, Modals, Drawer, Search Palette)
   ========================================================================== */

(function () {
  let activeModal = null;
  let lastFocused = null;

  function toast(message, variant = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const el = document.createElement('div');
    el.className = `toast toast--${variant}`;
    el.setAttribute('role', 'status');
    el.innerHTML = `<span class="toast-dot" aria-hidden="true"></span><span>${escapeHtml(message)}</span>`;
    container.appendChild(el);

    setTimeout(() => {
      el.classList.add('is-leaving');
      setTimeout(() => el.remove(), 260);
    }, 3200);
  }

  function openModal(id) {
    const backdrop = document.getElementById(id);
    if (!backdrop) return;
    if (activeModal && activeModal !== backdrop) closeModal();

    lastFocused = document.activeElement;
    activeModal = backdrop;
    backdrop.classList.add('is-open');
    backdrop.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');

    const focusTarget = backdrop.querySelector('input, select, textarea, button:not([data-close-modal])');
    if (focusTarget) setTimeout(() => focusTarget.focus(), 80);
  }

  function closeModal() {
    if (!activeModal) return;
    activeModal.classList.remove('is-open');
    activeModal.setAttribute('aria-hidden', 'true');
    activeModal = null;
    document.body.classList.remove('no-scroll');
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  }

  function openDrawer() {
    const drawer = document.getElementById('mobileDrawer');
    const backdrop = document.getElementById('drawerBackdrop');
    const trigger = document.getElementById('openDrawerBtn');
    if (!drawer || !backdrop) return;

    drawer.classList.add('is-open');
    backdrop.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    trigger?.setAttribute('aria-expanded', 'true');
    document.body.classList.add('no-scroll');
  }

  function closeDrawer() {
    const drawer = document.getElementById('mobileDrawer');
    const backdrop = document.getElementById('drawerBackdrop');
    const trigger = document.getElementById('openDrawerBtn');
    if (!drawer || !backdrop) return;

    drawer.classList.remove('is-open');
    backdrop.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    trigger?.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('no-scroll');
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function bindGlobalOverlayEvents() {
    // Modal close buttons & backdrop clicks
    document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeModal();
      });
    });

    document.addEventListener('click', (e) => {
      if (e.target.closest('[data-close-modal]')) {
        closeModal();
      }
      if (e.target.closest('[data-open-apk]')) {
        closeDrawer();
        openModal('apkModal');
      }
    });

    // Drawer bindings
    document.getElementById('openDrawerBtn')?.addEventListener('click', openDrawer);
    document.getElementById('closeDrawerBtn')?.addEventListener('click', closeDrawer);
    document.getElementById('drawerBackdrop')?.addEventListener('click', closeDrawer);
    document.querySelectorAll('[data-drawer-link]').forEach((link) => {
      link.addEventListener('click', closeDrawer);
    });

    // Escape & Cmd/Ctrl+K shortcuts
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeModal();
        closeDrawer();
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openModal('searchModal');
        window.CC_APP?.renderSearchResults('');
      }
    });
  }

  window.CC_UI = {
    toast,
    openModal,
    closeModal,
    openDrawer,
    closeDrawer,
    escapeHtml,
    init: bindGlobalOverlayEvents
  };
})();
