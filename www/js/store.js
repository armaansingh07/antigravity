/* ==========================================================================
   CollegeConnect — Client State & Safe localStorage Persistence
   ========================================================================== */

(function () {
  const STORAGE_KEY = 'collegeconnect_state_v1';

  const defaultState = () => ({
    campusId: 'jntuh',
    category: 'all',
    sort: 'trending',
    search: '',
    showSavedOnly: false,
    events: structuredClone(window.CC_DATA.events),
    messages: structuredClone(window.CC_DATA.messages),
    likedIds: [],
    savedIds: [],
    rsvpIds: [],
    upvotedMsgIds: [],
    installDone: [],
    reducedMotion: false
  });

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return { ...defaultState(), ...parsed };
    } catch {
      return defaultState();
    }
  }

  let state = load();

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* Storage full or blocked — keep running in memory */
    }
  }

  window.CC_STORE = {
    get: () => state,
    update(patch) {
      state = { ...state, ...patch };
      save();
      return state;
    },
    toggleInArray(key, id) {
      const list = new Set(state[key] || []);
      const added = !list.has(id);
      if (added) list.add(id);
      else list.delete(id);
      state[key] = Array.from(list);
      save();
      return added;
    },
    addEvent(ev) {
      state.events = [ev, ...state.events];
      save();
    },
    addMessage(msg) {
      state.messages = [...state.messages, msg];
      save();
    },
    deleteMessage(id) {
      state.messages = state.messages.filter((m) => m.id !== id);
      save();
    },
    reset() {
      state = defaultState();
      save();
      return state;
    }
  };
})();
