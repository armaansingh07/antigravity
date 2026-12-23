/* ==========================================================================
   CollegeConnect — PWA Registration, Install Prompt & Network Status
   ========================================================================== */

(function () {
  let deferredPrompt = null;
  const banner = document.getElementById('pwaBanner');
  const offlineBanner = document.getElementById('offlineBanner');

  function updateOnlineStatus() {
    if (!offlineBanner) return;
    offlineBanner.classList.toggle('is-visible', !navigator.onLine);
  }

  async function triggerInstall() {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      deferredPrompt = null;
      banner?.classList.remove('is-visible');
      if (outcome === 'accepted') {
        window.CC_UI.toast('CollegeConnect installed on your device!', 'success');
      }
      return;
    }

    const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
    if (isIOS) {
      window.CC_UI.toast('Tap Share → Add to Home Screen to install', 'info');
    } else {
      window.CC_UI.toast('Serve over HTTPS (or localhost) to trigger browser install prompt', 'info');
    }
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    banner?.classList.add('is-visible');
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    banner?.classList.remove('is-visible');
    window.CC_UI.toast('App installed successfully!', 'success');
  });

  document.getElementById('pwaBannerInstall')?.addEventListener('click', triggerInstall);
  document.getElementById('installPwaBtn')?.addEventListener('click', triggerInstall);
  document.getElementById('apkModalPwaBtn')?.addEventListener('click', () => {
    window.CC_UI.closeModal();
    triggerInstall();
  });
  document.getElementById('pwaBannerClose')?.addEventListener('click', () => {
    banner?.classList.remove('is-visible');
  });

  window.addEventListener('online', updateOnlineStatus);
  window.addEventListener('offline', updateOnlineStatus);
  updateOnlineStatus();

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {
        /* Silently skip SW registration if blocked */
      });
    });
  }
})();
