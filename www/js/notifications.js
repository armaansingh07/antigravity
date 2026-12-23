/* ==========================================================================
   CollegeConnect — Push & In-App Notifications Center
   Free browser Notification API + Service Worker + Supabase Realtime
   ========================================================================== */

(function () {
  const READ_KEY = 'collegeconnect_read_notifs_v1';
  const LOCAL_KEY = 'collegeconnect_local_notifs_v1';
  let notifications = [];
  let subscribed = false;

  const seed = [
    {
      id: 'welcome-notif',
      campus_id: 'all',
      title: 'Welcome to CollegeConnect!',
      body: 'Turn on browser notifications to get instant exam alerts, fest drops, and campus notices.',
      priority: 'event',
      sent_by: 'CollegeConnect',
      created_at: new Date().toISOString()
    }
  ];

  function getReadSet() {
    try {
      return new Set(JSON.parse(localStorage.getItem(READ_KEY) || '[]'));
    } catch {
      return new Set();
    }
  }

  function saveReadSet(set) {
    try {
      localStorage.setItem(READ_KEY, JSON.stringify(Array.from(set)));
    } catch { /* noop */ }
  }

  function loadLocal() {
    try {
      const raw = JSON.parse(localStorage.getItem(LOCAL_KEY) || 'null');
      return Array.isArray(raw) && raw.length ? raw : seed;
    } catch {
      return seed;
    }
  }

  function saveLocal(list) {
    try {
      localStorage.setItem(LOCAL_KEY, JSON.stringify(list.slice(0, 40)));
    } catch { /* noop */ }
  }

  async function showNativeNotification(title, body) {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    const opts = {
      body,
      icon: './assets/icons/icon-192.png',
      badge: './assets/icons/icon-192.png',
      tag: `cc-${Date.now()}`
    };
    try {
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg && reg.showNotification) {
          await reg.showNotification(title, opts);
          return;
        }
      }
      new Notification(title, opts);
    } catch { /* noop */ }
  }

  async function requestPermission() {
    if (!('Notification' in window)) {
      window.CC_UI.toast('This browser does not support push notifications', 'warning');
      return 'unsupported';
    }
    const perm = await Notification.requestPermission();
    updatePermissionButton();
    if (perm === 'granted') {
      window.CC_UI.toast('Push notifications enabled!', 'success');
      showNativeNotification('CollegeConnect Alerts Active', 'You will now receive live campus updates.');
    } else if (perm === 'denied') {
      window.CC_UI.toast('Notifications blocked in browser settings', 'warning');
    }
    return perm;
  }

  function updatePermissionButton() {
    const btn = document.getElementById('enablePushBtn');
    if (!btn) return;
    if (!('Notification' in window)) {
      btn.textContent = 'Notifications unavailable';
      btn.disabled = true;
      return;
    }
    if (Notification.permission === 'granted') {
      btn.textContent = '✓ Push alerts enabled';
      btn.classList.add('is-success');
    } else if (Notification.permission === 'denied') {
      btn.textContent = 'Alerts blocked in browser';
    } else {
      btn.textContent = 'Enable Push Notifications';
      btn.classList.remove('is-success');
    }
  }

  function updateBadge() {
    const badge = document.getElementById('notifUnreadBadge');
    if (!badge) return;
    const read = getReadSet();
    const unread = notifications.filter((n) => !read.has(n.id)).length;
    badge.textContent = unread > 9 ? '9+' : String(unread);
    badge.style.display = unread > 0 ? 'inline-grid' : 'none';
  }

  function renderList() {
    const wrap = document.getElementById('notifList');
    if (!wrap) return;
    const { escapeHtml } = window.CC_UI;
    const read = getReadSet();

    if (!notifications.length) {
      wrap.innerHTML = `<div class="empty-state" style="padding:24px;">No notifications yet.</div>`;
      return;
    }

    wrap.innerHTML = notifications
      .map((n) => {
        const isUnread = !read.has(n.id);
        const time = new Date(n.created_at).toLocaleString(undefined, {
          month: 'short',
          day: 'numeric',
          hour: 'numeric',
          minute: '2-digit'
        });
        const pLabel = n.priority === 'urgent' ? 'URGENT' : n.priority === 'event' ? 'EVENT' : 'ALERT';
        const campus = n.campus_id === 'all' ? 'All Hyderabad' : (window.CC_DATA.colleges.find((c) => c.id === n.campus_id)?.shortName || n.campus_id.toUpperCase());
        return `
        <div class="notif-item ${isUnread ? 'is-unread' : ''} notif-item--${escapeHtml(n.priority || 'normal')}">
          <div class="notif-item-top">
            <span class="cmd-type">${pLabel} · ${escapeHtml(campus)}</span>
            <time>${escapeHtml(time)}</time>
          </div>
          <strong>${escapeHtml(n.title)}</strong>
          <p>${escapeHtml(n.body)}</p>
          <small>Sent by ${escapeHtml(n.sent_by || 'Admin')}</small>
        </div>`;
      })
      .join('');
    updateBadge();
  }

  function receive(notif, notify = true) {
    if (notifications.some((n) => n.id === notif.id)) return;
    notifications = [notif, ...notifications];
    saveLocal(notifications);
    renderList();
    if (notify) {
      window.CC_UI.toast(`${notif.title}: ${notif.body}`, notif.priority === 'urgent' ? 'warning' : 'info');
      showNativeNotification(notif.title, notif.body);
    }
  }

  async function refreshFromCloud() {
    if (!window.CC_AUTH?.isCloudReady()) return;
    const remote = await window.CC_AUTH.fetchNotifications();
    if (remote.length) {
      const existing = new Set(remote.map((r) => r.id));
      notifications = [...remote, ...notifications.filter((n) => !existing.has(n.id))];
      saveLocal(notifications);
      renderList();
    }
    if (!subscribed) {
      subscribed = true;
      window.CC_AUTH.subscribeNotifications((n) => receive(n, true));
    }
  }

  function markAllRead() {
    const read = getReadSet();
    notifications.forEach((n) => read.add(n.id));
    saveReadSet(read);
    renderList();
  }

  function init() {
    notifications = loadLocal();
    updatePermissionButton();
    renderList();

    document.getElementById('openNotifBtn')?.addEventListener('click', () => {
      updatePermissionButton();
      renderList();
      window.CC_UI.openModal('notifModal');
      markAllRead();
    });

    document.getElementById('enablePushBtn')?.addEventListener('click', requestPermission);
    document.getElementById('markAllReadBtn')?.addEventListener('click', () => {
      markAllRead();
      window.CC_UI.toast('All notifications marked read', 'info');
    });
  }

  window.CC_NOTIFS = {
    init,
    refreshFromCloud,
    receive,
    requestPermission
  };
})();
