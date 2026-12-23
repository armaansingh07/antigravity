/* ==========================================================================
   CollegeConnect — Interactive Application Controller
   Campus Switcher · Event Feed · Post Event · Detail/RSVP/.ICS · Live Chat
   ========================================================================== */

(function () {
  const { escapeHtml, toast, openModal, closeModal, closeDrawer } = window.CC_UI;
  const store = window.CC_STORE;
  const data = window.CC_DATA;
  const auth = window.CC_AUTH;
  let collegeTypeFilter = 'all';
  let collegeSearchQuery = '';
  let collegesExpanded = false;
  let pendingImageFile = null;
  let adminTab = 'events';

  function getCampus(id) {
    return data.colleges.find((c) => c.id === id) || data.colleges[0];
  }

  function formatDate(iso) {
    try {
      const d = new Date(iso);
      return d.toLocaleString(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit'
      });
    } catch {
      return iso;
    }
  }

  function applyCampusTheme(campus) {
    document.documentElement.style.setProperty('--campus-accent', campus.accent);
    document.documentElement.style.setProperty('--campus-gradient', campus.gradient);

    const nameEl = document.getElementById('activeCampusName');
    const codeEl = document.getElementById('activeCampusCode');
    const chatSub = document.getElementById('chatSubtitle');

    if (nameEl) nameEl.textContent = campus.shortName;
    if (codeEl) codeEl.textContent = 'CC';
    if (chatSub) chatSub.textContent = `Anonymous feed for ${campus.shortName} — helpful, instant, local.`;
  }

  function populateCampusSelects() {
    const options = data.colleges
      .map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.shortName)} — ${escapeHtml(c.city)}</option>`)
      .join('');
    ['evCampus', 'regCampus'].forEach((id) => {
      const sel = document.getElementById(id);
      if (sel) sel.innerHTML = options;
    });
    const notifTarget = document.getElementById('notifTarget');
    if (notifTarget) {
      notifTarget.innerHTML = `<option value="all">All 54 Hyderabad Colleges</option>${options}`;
    }
  }

  function renderCollegeTypeChips() {
    const wrap = document.getElementById('collegeTypeChips');
    if (!wrap) return;
    wrap.innerHTML = (data.collegeTypes || [])
      .map(
        (t) => `
        <button type="button"
                class="chip ${t.id === collegeTypeFilter ? 'is-active' : ''}"
                data-college-type="${t.id}"
                aria-pressed="${t.id === collegeTypeFilter}">
          ${escapeHtml(t.label)}
        </button>`
      )
      .join('');

    wrap.querySelectorAll('[data-college-type]').forEach((btn) => {
      btn.addEventListener('click', () => {
        collegeTypeFilter = btn.getAttribute('data-college-type');
        renderCollegeTypeChips();
        renderCollegeSwitcher();
      });
    });
  }

  function renderCollegeSwitcher() {
    const wrap = document.getElementById('collegeSwitcher');
    const countEl = document.getElementById('collegeCountText');
    const statCol = document.getElementById('statColleges');
    if (!wrap) return;
    const { campusId } = store.get();
    if (statCol) statCol.textContent = String(data.colleges.length);

    const q = collegeSearchQuery.trim().toLowerCase();
    const filtered = data.colleges.filter((c) => {
      if (collegeTypeFilter !== 'all' && c.type !== collegeTypeFilter) return false;
      if (q) {
        const hay = `${c.shortName} ${c.fullName} ${c.city} ${c.type}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (countEl) {
      countEl.textContent = `Showing ${filtered.length} of ${data.colleges.length} Hyderabad campuses`;
    }

    if (!filtered.length) {
      wrap.innerHTML = `<div class="empty-state" style="grid-column:1/-1;padding:24px;"><strong>No campus matched “${escapeHtml(collegeSearchQuery)}”</strong></div>`;
      return;
    }

    wrap.classList.toggle('is-expanded', collegesExpanded);

    wrap.innerHTML = filtered
      .map(
        (c) => `
        <button type="button"
                class="college-pill ${c.id === campusId ? 'is-active' : ''}"
                style="background:${c.gradient};"
                role="tab"
                aria-selected="${c.id === campusId}"
                title="${escapeHtml(c.fullName)}"
                data-campus-btn="${c.id}">
          <div style="min-width:0;">
            <small>${escapeHtml(c.type)} · ${c.code}</small>
            <strong>${escapeHtml(c.shortName)}</strong>
            <span class="city">${escapeHtml(c.city)}</span>
          </div>
          <div class="mini-cc" aria-hidden="true">CC</div>
        </button>`
      )
      .join('');

    wrap.querySelectorAll('[data-campus-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextId = btn.getAttribute('data-campus-btn');
        store.update({ campusId: nextId, showSavedOnly: false });
        const campus = getCampus(nextId);
        applyCampusTheme(campus);
        renderCollegeSwitcher();
        renderEvents();
        renderChat();
        toast(`Switched to ${campus.shortName}`, 'success');
      });
    });
  }

  function renderCategoryChips() {
    const wrap = document.getElementById('categoryChips');
    if (!wrap) return;
    const { category } = store.get();

    wrap.innerHTML = data.categories
      .map(
        (cat) => `
        <button type="button"
                class="chip ${cat.id === category ? 'is-active' : ''}"
                data-cat="${cat.id}"
                aria-pressed="${cat.id === category}">
          ${escapeHtml(cat.label)}
        </button>`
      )
      .join('');

    wrap.querySelectorAll('[data-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        store.update({ category: btn.getAttribute('data-cat') });
        renderCategoryChips();
        renderEvents();
      });
    });
  }

  function getFilteredEvents() {
    const st = store.get();
    const q = (st.search || '').trim().toLowerCase();

    let list = st.events.filter((ev) => {
      if (st.showSavedOnly) {
        if (!st.savedIds.includes(ev.id)) return false;
      } else if (ev.campusId !== st.campusId) {
        return false;
      }
      if (st.category !== 'all' && ev.category !== st.category) return false;
      if (q) {
        const hay = `${ev.title} ${ev.description} ${ev.venue} ${ev.categoryLabel} ${ev.organizer}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (st.sort === 'likes') {
      list.sort((a, b) => getLikeCount(b) - getLikeCount(a));
    } else if (st.sort === 'newest') {
      list.sort((a, b) => new Date(b.date) - new Date(a.date));
    } else {
      list.sort((a, b) => (b.live ? 1 : 0) - (a.live ? 1 : 0) || getLikeCount(b) - getLikeCount(a));
    }

    return list;
  }

  function getLikeCount(ev) {
    const liked = store.get().likedIds.includes(ev.id);
    return ev.likes + (liked ? 1 : 0);
  }

  function renderEvents() {
    const wrap = document.getElementById('eventsList');
    const savedCountEl = document.getElementById('savedCount');
    const totalStat = document.getElementById('statEvents');
    if (!wrap) return;

    const st = store.get();
    if (savedCountEl) savedCountEl.textContent = String(st.savedIds.length);
    if (totalStat) totalStat.textContent = String(st.events.length);

    const viewSavedBtn = document.getElementById('viewSavedBtn');
    if (viewSavedBtn) {
      viewSavedBtn.classList.toggle('is-success', st.showSavedOnly);
    }

    const list = getFilteredEvents();

    if (!list.length) {
      const campus = getCampus(st.campusId);
      wrap.innerHTML = `
        <div class="empty-state">
          <strong>${st.showSavedOnly ? 'No bookmarked events yet' : `No events posted for ${escapeHtml(campus.shortName)} yet`}</strong>
          <p>${st.showSavedOnly ? 'Bookmark any event to keep it handy right here.' : 'Be the first student to share an event, notice, or club meetup for this campus!'}</p>
          <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:14px;">
            <button type="button" class="btn btn--primary btn--sm" id="emptyPostBtn">+ Post Event</button>
            <button type="button" class="btn btn--glass btn--sm" id="clearFiltersBtn">Reset filters</button>
          </div>
        </div>`;
      document.getElementById('emptyPostBtn')?.addEventListener('click', () => {
        document.getElementById('openPostEventBtn')?.click();
      });
      document.getElementById('clearFiltersBtn')?.addEventListener('click', () => {
        store.update({ search: '', category: 'all', showSavedOnly: false });
        const input = document.getElementById('eventSearch');
        if (input) input.value = '';
        renderCategoryChips();
        renderEvents();
      });
      return;
    }

    wrap.innerHTML = list
      .map((ev, i) => {
        const liked = st.likedIds.includes(ev.id);
        const saved = st.savedIds.includes(ev.id);
        const rsvped = st.rsvpIds.includes(ev.id);
        return `
        <article class="event-card event-card--${escapeHtml(ev.category)} event-card-anim"
                 style="animation-delay:${Math.min(i * 55, 280)}ms;"
                 data-event-id="${escapeHtml(ev.id)}"
                 tabindex="0"
                 role="button"
                 aria-label="Open details for ${escapeHtml(ev.title)}">
          ${ev.imageUrl ? `<img class="event-cover" src="${escapeHtml(ev.imageUrl)}" alt="${escapeHtml(ev.title)}" loading="lazy" />` : ''}
          <div class="event-card-top">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <span class="event-cat">${escapeHtml(ev.categoryLabel)}</span>
              ${ev.isOfficial ? `<span class="official-pill">★ Official</span>` : ''}
            </div>
            ${ev.live ? `<span class="event-live-pill"><span class="pulse-dot" style="width:6px;height:6px;"></span> Happening now</span>` : `<span style="font-size:0.72rem;opacity:0.86;">${escapeHtml(getCampus(ev.campusId).shortName)}</span>`}
          </div>
          <h4>${escapeHtml(ev.title)}</h4>
          <div class="event-meta">${escapeHtml(formatDate(ev.date))} · ${escapeHtml(ev.venue)}</div>
          <p class="event-desc">${escapeHtml(ev.description)}</p>
          <div class="event-card-footer">
            <div class="event-actions">
              <button type="button" class="like-pill ${liked ? 'is-liked' : ''}" data-like-id="${escapeHtml(ev.id)}" aria-label="Like ${escapeHtml(ev.title)}" aria-pressed="${liked}">
                <svg viewBox="0 0 24 24" fill="${liked ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2.2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
                <span>${getLikeCount(ev)}</span>
              </button>
              <button type="button" class="save-pill ${saved ? 'is-saved' : ''}" data-save-id="${escapeHtml(ev.id)}" aria-label="${saved ? 'Remove bookmark' : 'Bookmark event'}" aria-pressed="${saved}">
                <svg viewBox="0 0 24 24" fill="${saved ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2.2"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
                <span>${saved ? 'Saved' : 'Save'}</span>
              </button>
            </div>
            ${rsvped ? `<span class="rsvp-tag">✓ Going</span>` : `<span style="font-size:0.75rem;opacity:0.86;font-weight:600;">Details →</span>`}
          </div>
        </article>`;
      })
      .join('');

    wrap.querySelectorAll('[data-like-id]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-like-id');
        const added = store.toggleInArray('likedIds', id);
        btn.classList.add('is-popping');
        setTimeout(() => renderEvents(), 180);
        if (added) toast('Added to your likes', 'success');
      });
    });

    wrap.querySelectorAll('[data-save-id]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-save-id');
        const added = store.toggleInArray('savedIds', id);
        renderEvents();
        toast(added ? 'Event bookmarked' : 'Removed from saved', added ? 'success' : 'info');
      });
    });

    wrap.querySelectorAll('[data-event-id]').forEach((card) => {
      const open = () => openEventDetail(card.getAttribute('data-event-id'));
      card.addEventListener('click', open);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
    });
  }

  function downloadICS(ev) {
    const start = new Date(ev.date);
    const end = new Date(start.getTime() + 60 * 60 * 1000);
    const fmt = (d) => d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//CollegeConnect//Campus Events//EN',
      'BEGIN:VEVENT',
      `UID:${ev.id}@collegeconnect.local`,
      `DTSTAMP:${fmt(new Date())}`,
      `DTSTART:${fmt(start)}`,
      `DTEND:${fmt(end)}`,
      `SUMMARY:${ev.title}`,
      `LOCATION:${ev.venue}`,
      `DESCRIPTION:${ev.description.replace(/\n/g, ' ')}`,
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${ev.id}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    toast('Calendar invite (.ics) downloaded', 'success');
  }

  function openEventDetail(id) {
    const st = store.get();
    const ev = st.events.find((item) => item.id === id);
    if (!ev) return;

    const campus = getCampus(ev.campusId);
    const rsvped = st.rsvpIds.includes(ev.id);
    const saved = st.savedIds.includes(ev.id);

    const container = document.getElementById('eventDetailContent');
    if (!container) return;

    container.innerHTML = `
      <div class="modal-header">
        <div>
          <span class="badge" style="margin-bottom:10px;">${escapeHtml(ev.categoryLabel)} · ${escapeHtml(campus.shortName)}</span>
          <h3 id="detailTitle">${escapeHtml(ev.title)}</h3>
          <p>${escapeHtml(ev.organizer || 'Campus Community')}</p>
        </div>
        <button type="button" class="icon-btn" data-close-modal aria-label="Close details">✕</button>
      </div>
      <div style="display:grid;gap:14px;">
        ${ev.imageUrl ? `<img src="${escapeHtml(ev.imageUrl)}" alt="${escapeHtml(ev.title)}" style="width:100%;max-height:220px;object-fit:cover;border-radius:14px;border:1px solid var(--glass-border-strong);" />` : ''}
        <div class="apk-meta-grid">
          <div class="meta-box"><span>When</span><strong>${escapeHtml(formatDate(ev.date))}</strong></div>
          <div class="meta-box"><span>Where</span><strong>${escapeHtml(ev.venue)}</strong></div>
        </div>
        <p style="font-size:0.95rem;color:var(--text-secondary);line-height:1.65;">${escapeHtml(ev.description)}</p>
        <div style="display:flex;align-items:center;gap:12px;font-size:0.82rem;color:var(--text-muted);">
          <span>♥ ${getLikeCount(ev)} likes</span>
          <span>•</span>
          <span>${ev.rsvps + (rsvped ? 1 : 0)} attending</span>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:6px;">
          <button type="button" class="btn ${rsvped ? 'is-success' : 'btn--primary'}" id="detailRsvpBtn" style="flex:1;">
            ${rsvped ? '✓ Going (Cancel)' : 'RSVP Now'}
          </button>
          <button type="button" class="btn btn--glass" id="detailSaveBtn">
            ${saved ? 'Bookmarked' : 'Save'}
          </button>
          <button type="button" class="btn btn--glass" id="detailIcsBtn">Add to Calendar</button>
        </div>
      </div>`;

    document.getElementById('detailRsvpBtn')?.addEventListener('click', () => {
      const added = store.toggleInArray('rsvpIds', ev.id);
      toast(added ? `RSVP confirmed for ${ev.title}` : 'RSVP cancelled', added ? 'success' : 'info');
      renderEvents();
      openEventDetail(ev.id);
    });

    document.getElementById('detailSaveBtn')?.addEventListener('click', () => {
      const added = store.toggleInArray('savedIds', ev.id);
      toast(added ? 'Event bookmarked' : 'Bookmark removed', added ? 'success' : 'info');
      renderEvents();
      openEventDetail(ev.id);
    });

    document.getElementById('detailIcsBtn')?.addEventListener('click', () => downloadICS(ev));
    openModal('eventDetailModal');
  }

  function renderChat(animateLatest = false) {
    const wrap = document.getElementById('chatMessages');
    const badge = document.getElementById('chatCountBadge');
    if (!wrap) return;

    const st = store.get();
    const msgs = st.messages.filter((m) => m.campusId === st.campusId);
    if (badge) badge.textContent = `${msgs.length} ${msgs.length === 1 ? 'msg' : 'msgs'}`;

    wrap.innerHTML = msgs
      .map((m, idx) => {
        const upvoted = st.upvotedMsgIds.includes(m.id);
        const isLatest = animateLatest && idx === msgs.length - 1;
        return `
        <div class="chat-msg ${m.mine ? 'chat-msg--mine' : ''} ${isLatest ? 'chat-msg--new' : ''}">
          <div class="chat-msg-head">
            <strong>${m.mine ? 'Anonymous (You)' : escapeHtml(m.author)}</strong>
            <time>${escapeHtml(m.time)}</time>
          </div>
          <p>${escapeHtml(m.text)}</p>
          <div class="chat-msg-foot">
            <button type="button" class="chat-upvote ${upvoted ? 'is-upvoted' : ''}" data-upvote-id="${escapeHtml(m.id)}" aria-pressed="${upvoted}">
              ▲ ${m.upvotes + (upvoted ? 1 : 0)}
            </button>
            ${m.mine ? `<button type="button" class="chat-upvote" data-del-msg="${escapeHtml(m.id)}" aria-label="Delete your message">Delete</button>` : ''}
          </div>
        </div>`;
      })
      .join('');

    wrap.querySelectorAll('[data-upvote-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        store.toggleInArray('upvotedMsgIds', btn.getAttribute('data-upvote-id'));
        renderChat(false);
      });
    });

    wrap.querySelectorAll('[data-del-msg]').forEach((btn) => {
      btn.addEventListener('click', () => {
        store.deleteMessage(btn.getAttribute('data-del-msg'));
        renderChat(false);
        toast('Message deleted', 'info');
      });
    });

    if (animateLatest) {
      wrap.scrollTop = wrap.scrollHeight;
    }
  }

  function renderInstallGuide(version = '14') {
    const list = document.getElementById('installSteps');
    const fill = document.getElementById('installProgressFill');
    const label = document.getElementById('installProgressLabel');
    if (!list) return;

    const steps = data.installGuides[version] || data.installGuides['14'];
    const doneSet = new Set(store.get().installDone || []);

    list.innerHTML = steps
      .map((s, idx) => {
        const done = doneSet.has(idx);
        return `
        <article class="glass-card step-card ${done ? 'is-done' : ''}" data-step-idx="${idx}" tabindex="0" role="checkbox" aria-checked="${done}">
          <div class="step-num">${done ? '✓' : idx + 1}</div>
          <div class="step-body">
            <h3>${escapeHtml(s.title)}</h3>
            <p>${escapeHtml(s.desc)}</p>
          </div>
          <div class="step-check" aria-hidden="true">✓</div>
        </article>`;
      })
      .join('');

    const count = doneSet.size;
    if (fill) fill.style.width = `${(count / steps.length) * 100}%`;
    if (label) label.textContent = `${count} / ${steps.length} steps`;

    list.querySelectorAll('[data-step-idx]').forEach((card) => {
      const toggle = () => {
        const idx = Number(card.getAttribute('data-step-idx'));
        store.toggleInArray('installDone', idx);
        renderInstallGuide(version);
      };
      card.addEventListener('click', toggle);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggle();
        }
      });
    });
  }

  function renderFaqs() {
    const wrap = document.getElementById('faqList');
    if (!wrap) return;

    wrap.innerHTML = data.faqs
      .map(
        (item, i) => `
        <div class="faq-item ${i === 0 ? 'is-open' : ''}">
          <button type="button" class="faq-trigger" aria-expanded="${i === 0}">
            <span>${escapeHtml(item.q)}</span>
            <svg class="faq-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
          </button>
          <div class="faq-panel"><div><p>${escapeHtml(item.a)}</p></div></div>
        </div>`
      )
      .join('');

    wrap.querySelectorAll('.faq-trigger').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = btn.closest('.faq-item');
        const opening = !item.classList.contains('is-open');
        item.classList.toggle('is-open', opening);
        btn.setAttribute('aria-expanded', String(opening));
      });
    });
  }

  function renderSearchResults(query) {
    const wrap = document.getElementById('cmdResults');
    if (!wrap) return;
    const q = (query || '').trim().toLowerCase();
    const st = store.get();

    const items = [];

    data.colleges.forEach((c) => {
      if (!q || `${c.shortName} ${c.fullName} ${c.city}`.toLowerCase().includes(q)) {
        items.push({
          title: c.shortName,
          sub: c.fullName,
          type: 'Campus',
          action: () => {
            store.update({ campusId: c.id, showSavedOnly: false });
            applyCampusTheme(c);
            renderCollegeSwitcher();
            renderEvents();
            renderChat();
            closeModal();
            document.getElementById('explorer')?.scrollIntoView({ behavior: 'smooth' });
          }
        });
      }
    });

    st.events.forEach((ev) => {
      if (!q || `${ev.title} ${ev.venue} ${ev.categoryLabel} ${ev.description}`.toLowerCase().includes(q)) {
        items.push({
          title: ev.title,
          sub: `${getCampus(ev.campusId).shortName} · ${ev.venue}`,
          type: ev.categoryLabel,
          action: () => {
            closeModal();
            openEventDetail(ev.id);
          }
        });
      }
    });

    st.messages.forEach((m) => {
      if (q && m.text.toLowerCase().includes(q)) {
        items.push({
          title: m.text.slice(0, 64) + (m.text.length > 64 ? '…' : ''),
          sub: `Chat · ${getCampus(m.campusId).shortName}`,
          type: 'Chat',
          action: () => {
            store.update({ campusId: m.campusId });
            applyCampusTheme(getCampus(m.campusId));
            renderCollegeSwitcher();
            renderEvents();
            renderChat();
            closeModal();
            document.getElementById('chat-panel')?.scrollIntoView({ behavior: 'smooth' });
          }
        });
      }
    });

    const visible = items.slice(0, 10);
    if (!visible.length) {
      wrap.innerHTML = `<div class="empty-state" style="padding:24px;">No results for “${escapeHtml(query)}”.</div>`;
      return;
    }

    wrap.innerHTML = visible
      .map(
        (it, i) => `
        <button type="button" class="cmd-item" data-cmd-idx="${i}">
          <div>
            <strong>${escapeHtml(it.title)}</strong>
            <small>${escapeHtml(it.sub)}</small>
          </div>
          <span class="cmd-type">${escapeHtml(it.type)}</span>
        </button>`
      )
      .join('');

    wrap.querySelectorAll('[data-cmd-idx]').forEach((btn) => {
      btn.addEventListener('click', () => visible[Number(btn.dataset.cmdIdx)].action());
    });
  }

  function bindControls() {
    // Search & Sort
    const searchInput = document.getElementById('eventSearch');
    if (searchInput) {
      searchInput.value = store.get().search || '';
      searchInput.addEventListener('input', (e) => {
        store.update({ search: e.target.value });
        renderEvents();
      });
    }

    const sortSelect = document.getElementById('eventSort');
    if (sortSelect) {
      sortSelect.value = store.get().sort || 'trending';
      sortSelect.addEventListener('change', (e) => {
        store.update({ sort: e.target.value });
        renderEvents();
      });
    }

    // Saved toggle
    document.getElementById('viewSavedBtn')?.addEventListener('click', () => {
      const next = !store.get().showSavedOnly;
      store.update({ showSavedOnly: next });
      renderEvents();
    });

    // Post Event modal
    document.getElementById('openPostEventBtn')?.addEventListener('click', () => {
      const campusSelect = document.getElementById('evCampus');
      if (campusSelect) campusSelect.value = store.get().campusId;
      const dateInput = document.getElementById('evDate');
      if (dateInput && !dateInput.value) {
        const soon = new Date(Date.now() + 2 * 24 * 3600 * 1000);
        dateInput.value = soon.toISOString().slice(0, 16);
      }
      openModal('postEventModal');
    });

    document.getElementById('postEventForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const title = document.getElementById('evTitle').value.trim();
      const campusId = document.getElementById('evCampus').value;
      const category = document.getElementById('evCategory').value;
      const date = document.getElementById('evDate').value;
      const venue = document.getElementById('evVenue').value.trim();
      const desc = document.getElementById('evDesc').value.trim();

      const setErr = (id, msg) => {
        const el = document.getElementById(id);
        if (el) el.textContent = msg;
      };
      setErr('evTitleErr', title.length < 3 ? 'Please enter a title (at least 3 characters).' : '');
      setErr('evDateErr', !date ? 'Please choose a date and time.' : '');
      setErr('evVenueErr', venue.length < 2 ? 'Please enter a campus venue.' : '');
      setErr('evDescErr', desc.length < 10 ? 'Please add a short description (10+ characters).' : '');

      if (title.length < 3 || !date || venue.length < 2 || desc.length < 10) return;

      const submitBtn = e.target.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Publishing…';
      }

      let imageUrl = null;
      if (pendingImageFile) {
        try {
          if (auth?.isCloudReady() && auth?.isAdmin()) {
            imageUrl = await auth.uploadEventImage(pendingImageFile);
          } else {
            toast('Only verified Super Admins can upload event images to cloud storage.', 'warning');
          }
        } catch (err) {
          toast(`Image upload failed: ${err.message}`, 'danger');
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Publish Event';
          }
          return;
        }
      }

      const user = auth?.getUser();
      const isOfficial = Boolean(auth?.isAdmin() && document.getElementById('evOfficialCheck')?.checked);
      const catObj = data.categories.find((c) => c.id === category);
      const newEv = {
        id: `ev-user-${Date.now()}`,
        campusId,
        category,
        categoryLabel: catObj ? catObj.label : 'Event',
        title,
        date,
        venue,
        description: desc,
        imageUrl,
        isOfficial,
        live: true,
        likes: 1,
        rsvps: 1,
        organizer: user ? `@${user.username}` : 'Student Submission'
      };

      store.addEvent(newEv);
      auth?.syncEventToCloud(newEv);
      pendingImageFile = null;
      document.getElementById('evImagePreview')?.classList.remove('is-visible');
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Publish Event';
      }
      store.update({ campusId, category: 'all', showSavedOnly: false });
      applyCampusTheme(getCampus(campusId));
      renderCollegeSwitcher();
      renderCategoryChips();
      renderEvents();
      e.target.reset();
      closeModal();
      toast('Event published to campus feed!', 'success');
    });

    // Live Anonymous Chat composer
    document.getElementById('chatForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('chatInput');
      const text = (input?.value || '').trim();
      if (!text) {
        toast('Type a message before sending', 'warning');
        return;
      }
      const now = new Date();
      const user = auth?.getUser();
      const postAnon = document.getElementById('chatAnonToggle')?.checked !== false || !user;
      const msg = {
        id: `m-${Date.now()}`,
        campusId: store.get().campusId,
        author: postAnon ? 'Anonymous' : `@${user.username}`,
        text,
        time: now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
        upvotes: 1,
        mine: true
      };
      store.addMessage(msg);
      auth?.syncMessageToCloud(msg, postAnon);
      input.value = '';
      renderChat(true);
      toast(postAnon ? 'Posted anonymously' : `Posted as @${user.username}`, 'success');
    });

    document.querySelectorAll('#chatQuickTags [data-tag]').forEach((chip) => {
      chip.addEventListener('click', () => {
        const input = document.getElementById('chatInput');
        if (!input) return;
        const tag = chip.getAttribute('data-tag');
        input.value = input.value ? `${input.value.trim()} ${tag}` : `${tag} `;
        input.focus();
      });
    });

    // Phone showcase click-to-jump
    document.querySelectorAll('[data-screen-action]').forEach((slot) => {
      const go = () => {
        const action = slot.getAttribute('data-screen-action');
        if (action === 'chat') {
          document.getElementById('chat-panel')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        } else if (action === 'college:jntuh') {
          store.update({ campusId: 'jntuh', showSavedOnly: false });
          applyCampusTheme(getCampus('jntuh'));
          renderCollegeSwitcher();
          renderEvents();
          renderChat();
          document.getElementById('explorer')?.scrollIntoView({ behavior: 'smooth' });
        } else if (action === 'events') {
          document.getElementById('events-panel')?.scrollIntoView({ behavior: 'smooth' });
        } else {
          document.getElementById('explorer')?.scrollIntoView({ behavior: 'smooth' });
        }
      };
      slot.addEventListener('click', go);
      slot.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          go();
        }
      });
    });

    // Android version tabs
    document.querySelectorAll('#androidTabs [data-android]').forEach((tab) => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('#androidTabs [data-android]').forEach((t) => {
          t.classList.remove('is-active');
          t.setAttribute('aria-selected', 'false');
        });
        tab.classList.add('is-active');
        tab.setAttribute('aria-selected', 'true');
        renderInstallGuide(tab.getAttribute('data-android'));
      });
    });

    // Copy SHA-256 checksum
    document.getElementById('copyShaBtn')?.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(data.release.sha256);
        toast('Verification hash copied', 'success');
      } catch {
        toast('Copy blocked by browser — select text manually', 'warning');
      }
    });

    // APK Download checker (never serves a fake binary)
    document.getElementById('tryDownloadApkBtn')?.addEventListener('click', async () => {
      try {
        const res = await fetch(data.release.apkPath, { method: 'HEAD' });
        if (res.ok) {
          window.location.href = data.release.apkPath;
          toast('Starting APK download…', 'success');
        } else {
          toast('Add your signed college-connect.apk to ./downloads/ first', 'warning');
        }
      } catch {
        toast('Add your signed college-connect.apk to ./downloads/ first', 'warning');
      }
    });

    // Global Search triggers
    const openSearch = () => {
      closeDrawer();
      openModal('searchModal');
      renderSearchResults(document.getElementById('cmdSearchInput')?.value || '');
    };
    document.getElementById('openSearchBtn')?.addEventListener('click', openSearch);
    document.getElementById('drawerSearchBtn')?.addEventListener('click', openSearch);
    document.getElementById('footerSearchBtn')?.addEventListener('click', openSearch);
    document.getElementById('cmdSearchInput')?.addEventListener('input', (e) => {
      renderSearchResults(e.target.value);
    });

    // Motion toggle preference
    const toggleMotion = () => {
      const next = !store.get().reducedMotion;
      store.update({ reducedMotion: next });
      window.CC_MOTION.setReducedMotion(next);
      toast(next ? 'Reduced motion enabled' : 'Full motion enabled', 'info');
    };
    document.getElementById('motionToggleBtn')?.addEventListener('click', toggleMotion);
    document.getElementById('drawerMotionBtn')?.addEventListener('click', toggleMotion);

    // Reset local data
    document.getElementById('resetDemoBtn')?.addEventListener('click', () => {
      store.reset();
      window.CC_MOTION.setReducedMotion(false);
      applyCampusTheme(getCampus('jntuh'));
      renderCollegeSwitcher();
      renderCategoryChips();
      renderEvents();
      renderChat();
      renderInstallGuide('14');
      toast('Local campus data reset to defaults', 'success');
    });

    // Hyderabad college directory search & expand
    document.getElementById('collegeSearch')?.addEventListener('input', (e) => {
      collegeSearchQuery = e.target.value;
      renderCollegeSwitcher();
    });

    document.getElementById('toggleAllCollegesBtn')?.addEventListener('click', (e) => {
      collegesExpanded = !collegesExpanded;
      e.currentTarget.textContent = collegesExpanded ? 'Compact Grid' : 'Expand Grid';
      renderCollegeSwitcher();
    });

    // Chat anonymity label sync
    const updateChatSenderLabel = () => {
      const user = auth?.getUser();
      const anon = document.getElementById('chatAnonToggle')?.checked !== false;
      const lbl = document.getElementById('chatSenderLabel');
      if (lbl) lbl.textContent = anon || !user ? 'Posting as Anonymous' : `Posting as @${user.username}`;
    };
    document.getElementById('chatAnonToggle')?.addEventListener('change', updateChatSenderLabel);

    // Event cover image picker (Super Admin only upload)
    document.getElementById('evImageInput')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      if (!auth?.isAdmin()) {
        toast('Image uploads are restricted to Super Admins.', 'warning');
        e.target.value = '';
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast('Please choose an image under 5 MB.', 'warning');
        e.target.value = '';
        return;
      }
      pendingImageFile = file;
      const reader = new FileReader();
      reader.onload = () => {
        document.getElementById('evPreviewImg').src = reader.result;
        document.getElementById('evImagePreview').classList.add('is-visible');
      };
      reader.readAsDataURL(file);
    });

    document.getElementById('evRemoveImgBtn')?.addEventListener('click', () => {
      pendingImageFile = null;
      document.getElementById('evImageInput').value = '';
      document.getElementById('evImagePreview').classList.remove('is-visible');
    });

    // Super Admin Dashboard rendering & moderation
    const renderAdminDashboard = () => {
      const st = store.get();
      document.getElementById('adminStatEvents').textContent = String(st.events.length);
      document.getElementById('adminStatChats').textContent = String(st.messages.length);
      document.getElementById('adminStatColleges').textContent = String(data.colleges.length);

      const list = document.getElementById('adminModList');
      if (!list) return;

      if (adminTab === 'events') {
        list.innerHTML = st.events
          .map(
            (ev) => `
            <div class="admin-mod-row">
              <div>
                <strong>${ev.isOfficial ? '★ ' : ''}${escapeHtml(ev.title)}</strong>
                <span>${escapeHtml(getCampus(ev.campusId).shortName)} · ${escapeHtml(ev.organizer || 'Community')}</span>
              </div>
              <div style="display:flex;gap:6px;flex-shrink:0;">
                <button type="button" class="btn btn--glass btn--sm" data-admin-official="${escapeHtml(ev.id)}">${ev.isOfficial ? 'Unpin' : '★ Pin'}</button>
                <button type="button" class="btn btn--sm" style="background:rgba(239,68,68,0.22);color:#fecaca;border:1px solid rgba(239,68,68,0.45);" data-admin-del-ev="${escapeHtml(ev.id)}">Delete</button>
              </div>
            </div>`
          )
          .join('');

        list.querySelectorAll('[data-admin-official]').forEach((btn) => {
          btn.addEventListener('click', async () => {
            const id = btn.getAttribute('data-admin-official');
            const evs = store.get().events.map((e) => (e.id === id ? { ...e, isOfficial: !e.isOfficial } : e));
            const target = evs.find((e) => e.id === id);
            store.update({ events: evs });
            await auth?.toggleOfficialEvent(id, target?.isOfficial);
            renderEvents();
            renderAdminDashboard();
          });
        });

        list.querySelectorAll('[data-admin-del-ev]').forEach((btn) => {
          btn.addEventListener('click', async () => {
            const id = btn.getAttribute('data-admin-del-ev');
            await auth?.deleteEventInCloud(id);
            store.update({ events: store.get().events.filter((e) => e.id !== id) });
            renderEvents();
            renderAdminDashboard();
            toast('Event deleted by Super Admin', 'info');
          });
        });
      } else {
        list.innerHTML = st.messages
          .map(
            (m) => `
            <div class="admin-mod-row">
              <div>
                <strong>${escapeHtml(m.text.slice(0, 72))}${m.text.length > 72 ? '…' : ''}</strong>
                <span>${escapeHtml(getCampus(m.campusId).shortName)} · ${escapeHtml(m.author)}</span>
              </div>
              <button type="button" class="btn btn--sm" style="background:rgba(239,68,68,0.22);color:#fecaca;border:1px solid rgba(239,68,68,0.45);flex-shrink:0;" data-admin-del-msg="${escapeHtml(m.id)}">Delete</button>
            </div>`
          )
          .join('');

        list.querySelectorAll('[data-admin-del-msg]').forEach((btn) => {
          btn.addEventListener('click', async () => {
            const id = btn.getAttribute('data-admin-del-msg');
            await auth?.deleteMessageInCloud(id);
            store.deleteMessage(id);
            renderChat();
            renderAdminDashboard();
            toast('Message removed by Super Admin', 'info');
          });
        });
      }
    };

    document.getElementById('openAdminBtn')?.addEventListener('click', () => {
      if (!auth?.isAdmin()) {
        toast('Super Admin access required.', 'warning');
        return;
      }
      renderAdminDashboard();
      openModal('adminModal');
    });

    document.querySelectorAll('[data-admin-tab]').forEach((tab) => {
      tab.addEventListener('click', () => {
        adminTab = tab.getAttribute('data-admin-tab');
        document.querySelectorAll('[data-admin-tab]').forEach((t) => t.classList.toggle('is-active', t === tab));
        renderAdminDashboard();
      });
    });

    document.getElementById('adminNotifForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!auth?.isAdmin()) return;
      const btn = document.getElementById('sendNotifBtn');
      const title = document.getElementById('notifTitle').value.trim();
      const body = document.getElementById('notifBody').value.trim();
      const campusId = document.getElementById('notifTarget').value;
      const priority = document.getElementById('notifPriority').value;
      if (!title || !body) return;

      btn.disabled = true;
      btn.textContent = 'Sending…';
      try {
        const sent = await auth.sendNotification({ campusId, title, body, priority });
        window.CC_NOTIFS?.receive(sent, true);
        e.target.reset();
        toast('Push notification broadcast to all users!', 'success');
      } catch (err) {
        toast(err.message, 'danger');
      } finally {
        btn.disabled = false;
        btn.textContent = 'Broadcast Alert';
      }
    });

    // Auth Modal & UI bindings
    const renderAuthUI = (user, cloudReady, isAdmin) => {
      const navAvatar = document.getElementById('navAuthAvatar');
      const navLabel = document.getElementById('navAuthLabel');
      const adminBtn = document.getElementById('openAdminBtn');
      const officialRow = document.getElementById('evOfficialRow');
      const evImgField = document.getElementById('evImageField');
      const signedOut = document.getElementById('authSignedOutView');
      const signedIn = document.getElementById('authSignedInView');
      const banner = document.getElementById('authModeBanner');

      if (adminBtn) adminBtn.classList.toggle('is-visible', Boolean(isAdmin));
      if (officialRow) officialRow.style.display = isAdmin ? 'flex' : 'none';
      if (evImgField) evImgField.style.display = isAdmin ? 'block' : 'none';

      if (banner) {
        banner.classList.toggle('auth-mode-banner--cloud', cloudReady);
        banner.innerHTML = cloudReady
          ? '<strong>Cloud Auth Connected:</strong> Accounts, passwords (bcrypt), and Google OAuth are live on Supabase.'
          : '<strong>Local Preview Mode:</strong> Accounts are hashed (salted SHA-256) in this browser. Paste your free Supabase keys into <code class="mono">js/config.js</code> for live cloud auth &amp; Google Login.';
      }

      if (user) {
        const initials = (user.username || 'S').slice(0, 2).toUpperCase();
        if (navAvatar) {
          navAvatar.innerHTML = user.avatarUrl ? `<img src="${escapeHtml(user.avatarUrl)}" alt="" />` : initials;
        }
        if (navLabel) navLabel.textContent = `@${user.username}`;
        if (signedOut) signedOut.style.display = 'none';
        if (signedIn) signedIn.style.display = 'block';
        const pAvatar = document.getElementById('profileAvatar');
        if (pAvatar) pAvatar.innerHTML = user.avatarUrl ? `<img src="${escapeHtml(user.avatarUrl)}" alt="" />` : initials;
        const pUser = document.getElementById('profileUsername');
        if (pUser) pUser.textContent = `@${user.username}`;
        const pEmail = document.getElementById('profileEmail');
        if (pEmail) pEmail.textContent = user.email;
        const pCampus = document.getElementById('profileCampus');
        if (pCampus) pCampus.textContent = getCampus(user.campusId).shortName;
        const pMode = document.getElementById('profileModeLabel');
        if (pMode) pMode.textContent = user.mode === 'cloud' ? 'Synced via Supabase Cloud' : 'Stored in Local Preview Mode';
      } else {
        if (navAvatar) navAvatar.textContent = '→';
        if (navLabel) navLabel.textContent = 'Sign in';
        if (signedOut) signedOut.style.display = 'block';
        if (signedIn) signedIn.style.display = 'none';
      }
      updateChatSenderLabel();
    };

    const openAuth = () => {
      closeDrawer();
      const regCampus = document.getElementById('regCampus');
      if (regCampus) regCampus.value = store.get().campusId;
      openModal('authModal');
    };
    document.getElementById('openAuthBtn')?.addEventListener('click', openAuth);
    document.getElementById('drawerAuthBtn')?.addEventListener('click', openAuth);

    // Switch Log in / Create account tabs
    document.querySelectorAll('[data-auth-tab]').forEach((tab) => {
      tab.addEventListener('click', () => {
        const mode = tab.getAttribute('data-auth-tab');
        document.querySelectorAll('[data-auth-tab]').forEach((t) => {
          const active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', String(active));
        });
        document.getElementById('signInForm').style.display = mode === 'signin' ? 'grid' : 'none';
        document.getElementById('signUpForm').style.display = mode === 'signup' ? 'grid' : 'none';
        document.getElementById('signInErr').textContent = '';
        document.getElementById('signUpErr').textContent = '';
      });
    });

    // Show/Hide password toggles
    document.querySelectorAll('[data-toggle-pw]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const input = document.getElementById(btn.getAttribute('data-toggle-pw'));
        if (!input) return;
        const showing = input.type === 'text';
        input.type = showing ? 'password' : 'text';
        btn.textContent = showing ? 'Show' : 'Hide';
      });
    });

    // Password strength indicator
    document.getElementById('regPw')?.addEventListener('input', (e) => {
      const pw = e.target.value;
      const bar = document.getElementById('pwStrengthBar');
      if (!bar) return;
      let score = 0;
      if (pw.length >= 6) score += 25;
      if (pw.length >= 10) score += 25;
      if (/[A-Z]/.test(pw) && /[0-9]/.test(pw)) score += 25;
      if (/[^A-Za-z0-9]/.test(pw)) score += 25;
      bar.style.width = `${score}%`;
      bar.style.background = score >= 75 ? '#10b981' : score >= 50 ? '#f59e0b' : '#ef4444';
    });

    // Google Sign In
    document.getElementById('googleSignInBtn')?.addEventListener('click', async () => {
      try {
        await auth.signInWithGoogle();
      } catch (err) {
        document.getElementById('signInErr').textContent = err.message;
        toast(err.message, 'warning');
      }
    });

    // Sign In form submit
    document.getElementById('signInForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const errEl = document.getElementById('signInErr');
      const btn = document.getElementById('signInSubmitBtn');
      errEl.textContent = '';
      btn.disabled = true;
      btn.textContent = 'Signing in…';
      try {
        const res = await auth.signIn({
          identifier: document.getElementById('loginId').value,
          password: document.getElementById('loginPw').value
        });
        toast(`Welcome back, @${res.user.username}!`, 'success');
        e.target.reset();
        closeModal();
      } catch (err) {
        errEl.textContent = err.message;
      } finally {
        btn.disabled = false;
        btn.textContent = 'Log in';
      }
    });

    // Sign Up form submit
    document.getElementById('signUpForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const errEl = document.getElementById('signUpErr');
      const btn = document.getElementById('signUpSubmitBtn');
      errEl.textContent = '';
      btn.disabled = true;
      btn.textContent = 'Creating account…';
      try {
        const campusId = document.getElementById('regCampus').value;
        const res = await auth.signUp({
          username: document.getElementById('regUsername').value,
          email: document.getElementById('regEmail').value,
          password: document.getElementById('regPw').value,
          campusId
        });
        if (res.needsConfirm) {
          toast('Check your email to confirm your account!', 'success');
        } else {
          store.update({ campusId });
          applyCampusTheme(getCampus(campusId));
          renderCollegeSwitcher();
          renderEvents();
          renderChat();
          toast(`Account created! Welcome, @${res.user.username}`, 'success');
        }
        e.target.reset();
        closeModal();
      } catch (err) {
        errEl.textContent = err.message;
      } finally {
        btn.disabled = false;
        btn.textContent = 'Create free account';
      }
    });

    // Sign Out
    document.getElementById('signOutBtn')?.addEventListener('click', async () => {
      await auth.signOut();
      toast('Signed out', 'info');
      closeModal();
    });

    auth?.onChange(async (user, cloudReady, isAdmin) => {
      renderAuthUI(user, cloudReady, isAdmin);
      window.CC_NOTIFS?.refreshFromCloud();
      if (cloudReady) {
        const remote = await auth.fetchCloudFeed();
        if (remote) {
          const st = store.get();
          const localEvIds = new Set(st.events.map((e) => e.id));
          const mergedEvs = [
            ...remote.events
              .filter((e) => !localEvIds.has(e.id))
              .map((e) => ({
                id: e.id,
                campusId: e.campus_id,
                category: e.category,
                categoryLabel: e.category_label,
                title: e.title,
                date: e.event_date,
                venue: e.venue,
                description: e.description,
                imageUrl: e.image_url || null,
                isOfficial: Boolean(e.is_official),
                organizer: e.organizer || 'Student Submission',
                live: true,
                likes: e.likes || 0,
                rsvps: e.rsvps || 0
              })),
            ...st.events
          ];

          const localMsgIds = new Set(st.messages.map((m) => m.id));
          const mergedMsgs = [
            ...st.messages,
            ...remote.messages
              .filter((m) => !localMsgIds.has(m.id))
              .map((m) => ({
                id: m.id,
                campusId: m.campus_id,
                author: m.author_name || 'Anonymous',
                text: m.body,
                time: new Date(m.created_at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
                upvotes: m.upvotes || 0,
                mine: Boolean(user && m.author_id === user.id)
              }))
          ];

          store.update({ events: mergedEvs, messages: mergedMsgs });
          renderEvents();
          renderChat();
        }
      }
    });
    auth?.init();
  }

  window.CC_APP = {
    renderSearchResults,
    init() {
      const st = store.get();
      window.CC_MOTION.setReducedMotion(Boolean(st.reducedMotion));
      populateCampusSelects();
      renderCollegeTypeChips();
      applyCampusTheme(getCampus(st.campusId));
      renderCollegeSwitcher();
      renderCategoryChips();
      renderEvents();
      renderChat();
      renderInstallGuide('14');
      renderFaqs();
      bindControls();
    }
  };

  document.addEventListener('DOMContentLoaded', () => {
    window.CC_UI.init();
    window.CC_NOTIFS?.init();
    window.CC_APP.init();
    window.CC_MOTION.init();
  });
})();
