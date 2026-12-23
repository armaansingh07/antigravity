/* ==========================================================================
   CollegeConnect — Authentication & Optional Supabase Cloud Sync
   --------------------------------------------------------------------------
   • Cloud Mode (when js/config.js has real Supabase URL + anon key):
       - Automatic bcrypt password hashing & session management on Supabase
       - Sign up with username, email & password
       - Log in with email OR username + password
       - 1-click "Continue with Google" OAuth
       - Live cloud sync for events, likes, RSVPs & campus chat
   • Local Preview Mode (when unconfigured):
       - Works offline immediately with Web Crypto SHA-256 + per-user random salt
       - Clearly labeled as local browser preview (not for real passwords)
   ========================================================================== */

(function () {
  const LOCAL_USERS_KEY = 'collegeconnect_local_users_v1';
  const LOCAL_SESSION_KEY = 'collegeconnect_local_session_v1';
  const SUPABASE_CDN = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';

  let client = null;
  let currentUser = null;
  let isAdmin = false;
  const listeners = new Set();

  function isCloudConfigured() {
    const cfg = window.CC_CONFIG || {};
    return (
      Boolean(cfg.supabaseUrl) &&
      Boolean(cfg.supabaseAnonKey) &&
      !cfg.supabaseUrl.includes('YOUR_SUPABASE_URL') &&
      !cfg.supabaseAnonKey.includes('YOUR_SUPABASE_ANON_KEY')
    );
  }

  function emit() {
    listeners.forEach((fn) => {
      try { fn(currentUser, isCloudReady(), isAdmin); } catch { /* noop */ }
    });
  }

  async function checkSuperAdmin() {
    if (!client || !currentUser) {
      isAdmin = false;
      return false;
    }
    try {
      const { data, error } = await client.rpc('is_super_admin');
      isAdmin = !error && data === true;
    } catch {
      isAdmin = false;
    }
    if (currentUser) currentUser.isAdmin = isAdmin;
    return isAdmin;
  }

  function isCloudReady() {
    return Boolean(client);
  }

  // Random salt + SHA-256 helper for Local Preview Mode (never stores plaintext)
  function toHex(buffer) {
    return Array.from(new Uint8Array(buffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }

  function randomSalt() {
    const arr = new Uint8Array(16);
    crypto.getRandomValues(arr);
    return toHex(arr);
  }

  async function hashPassword(password, salt) {
    if (window.crypto && window.crypto.subtle) {
      const enc = new TextEncoder().encode(`${salt}:${password}`);
      const digest = await crypto.subtle.digest('SHA-256', enc);
      return toHex(digest);
    }
    // Minimal deterministic fallback only if subtle crypto unavailable on old file:// context
    let h = 2166136261;
    const str = `${salt}:${password}`;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16).padStart(8, '0');
  }

  function readLocalUsers() {
    try {
      return JSON.parse(localStorage.getItem(LOCAL_USERS_KEY) || '[]');
    } catch {
      return [];
    }
  }

  function writeLocalUsers(users) {
    try {
      localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
    } catch { /* noop */ }
  }

  function setLocalSession(user) {
    currentUser = user;
    try {
      if (user) localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(user));
      else localStorage.removeItem(LOCAL_SESSION_KEY);
    } catch { /* noop */ }
    emit();
  }

  function loadSupabaseScript() {
    if (window.supabase && window.supabase.createClient) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = SUPABASE_CDN;
      script.async = true;
      script.onload = resolve;
      script.onerror = () => reject(new Error('Could not load Supabase SDK'));
      document.head.appendChild(script);
    });
  }

  function normalizeSupabaseUser(user, profile) {
    if (!user) return null;
    const meta = user.user_metadata || {};
    const username =
      profile?.username ||
      meta.username ||
      meta.preferred_username ||
      meta.full_name?.toLowerCase().replace(/[^a-z0-9_]/g, '') ||
      (user.email || 'student').split('@')[0];

    return {
      id: user.id,
      email: user.email || '',
      username,
      fullName: profile?.full_name || meta.full_name || username,
      campusId: profile?.campus_id || meta.campus_id || 'jntuh',
      avatarUrl: meta.avatar_url || meta.picture || '',
      provider: user.app_metadata?.provider || 'email',
      mode: 'cloud'
    };
  }

  async function init() {
    if (isCloudConfigured()) {
      try {
        await loadSupabaseScript();
        const cfg = window.CC_CONFIG;
        client = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey);

        const { data: { session } } = await client.auth.getSession();
        if (session?.user) {
          const { data: profile } = await client
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .maybeSingle();
          currentUser = normalizeSupabaseUser(session.user, profile);
          await checkSuperAdmin();
        }

        client.auth.onAuthStateChange(async (_event, session) => {
          if (session?.user) {
            const { data: profile } = await client
              .from('profiles')
              .select('*')
              .eq('id', session.user.id)
              .maybeSingle();
            currentUser = normalizeSupabaseUser(session.user, profile);
            await checkSuperAdmin();
          } else {
            currentUser = null;
            isAdmin = false;
          }
          emit();
        });

        emit();
        return;
      } catch (err) {
        console.warn('Falling back to Local Preview Mode:', err.message);
        client = null;
      }
    }

    // Local Preview Mode session restore
    try {
      const saved = localStorage.getItem(LOCAL_SESSION_KEY);
      if (saved) currentUser = JSON.parse(saved);
    } catch {
      currentUser = null;
    }
    emit();
  }

  async function signUp({ username, email, password, campusId }) {
    const cleanUser = username.trim().toLowerCase().replace(/[^a-z0-9_.-]/g, '');
    const cleanEmail = email.trim().toLowerCase();

    if (cleanUser.length < 3) throw new Error('Username must be at least 3 characters.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) throw new Error('Please enter a valid email address.');
    if (password.length < 6) throw new Error('Password must be at least 6 characters.');

    // Cloud Mode (Supabase)
    if (client) {
      const { data, error } = await client.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: { username: cleanUser, full_name: username.trim(), campus_id: campusId },
          emailRedirectTo: window.CC_CONFIG.redirectUrl
        }
      });
      if (error) throw error;

      if (data.user) {
        await client.from('profiles').upsert({
          id: data.user.id,
          username: cleanUser,
          email: cleanEmail,
          full_name: username.trim(),
          campus_id: campusId
        });
      }

      const needsConfirm = !data.session;
      return {
        user: data.session ? normalizeSupabaseUser(data.user) : null,
        needsConfirm,
        mode: 'cloud'
      };
    }

    // Local Preview Mode (salted SHA-256 hash)
    const users = readLocalUsers();
    if (users.some((u) => u.username === cleanUser)) {
      throw new Error('That username is already taken in this browser.');
    }
    if (users.some((u) => u.email === cleanEmail)) {
      throw new Error('That email is already registered in this browser.');
    }

    const salt = randomSalt();
    const passwordHash = await hashPassword(password, salt);
    const record = {
      id: `local-${Date.now()}`,
      username: cleanUser,
      fullName: username.trim(),
      email: cleanEmail,
      campusId: campusId || 'jntuh',
      salt,
      passwordHash,
      provider: 'email',
      mode: 'local',
      createdAt: new Date().toISOString()
    };

    users.push(record);
    writeLocalUsers(users);

    const safeUser = {
      id: record.id,
      username: record.username,
      fullName: record.fullName,
      email: record.email,
      campusId: record.campusId,
      avatarUrl: '',
      provider: 'email',
      mode: 'local'
    };
    setLocalSession(safeUser);
    return { user: safeUser, needsConfirm: false, mode: 'local' };
  }

  async function signIn({ identifier, password }) {
    const cleanId = identifier.trim().toLowerCase();
    if (!cleanId || !password) throw new Error('Enter your username/email and password.');

    // Cloud Mode (Supabase)
    if (client) {
      let emailToUse = cleanId;
      // Allow logging in with username via secure RPC (keeps profile emails private)
      if (!cleanId.includes('@')) {
        const { data: resolvedEmail, error: rpcErr } = await client.rpc('get_email_for_username', { uname: cleanId });
        if (rpcErr || !resolvedEmail) throw new Error('No account found with that username.');
        emailToUse = resolvedEmail;
      }
      const { data, error } = await client.auth.signInWithPassword({
        email: emailToUse,
        password
      });
      if (error) throw error;
      return { user: normalizeSupabaseUser(data.user), mode: 'cloud' };
    }

    // Local Preview Mode
    const users = readLocalUsers();
    const found = users.find((u) => u.email === cleanId || u.username === cleanId);
    if (!found) throw new Error('No account found in local preview. Create one first!');

    const checkHash = await hashPassword(password, found.salt);
    if (checkHash !== found.passwordHash) throw new Error('Incorrect password.');

    const safeUser = {
      id: found.id,
      username: found.username,
      fullName: found.fullName,
      email: found.email,
      campusId: found.campusId,
      avatarUrl: '',
      provider: 'email',
      mode: 'local'
    };
    setLocalSession(safeUser);
    return { user: safeUser, mode: 'local' };
  }

  async function signInWithGoogle() {
    if (client) {
      const { error } = await client.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.CC_CONFIG.redirectUrl
        }
      });
      if (error) throw error;
      return { redirected: true };
    }

    // Honest guidance when Supabase isn't connected yet
    throw new Error('Connect free Supabase + Google OAuth in js/config.js (see SETUP_GUIDE.md) to enable real Google sign-in.');
  }

  async function signOut() {
    if (client) {
      await client.auth.signOut();
      currentUser = null;
      isAdmin = false;
      emit();
      return;
    }
    isAdmin = false;
    setLocalSession(null);
  }

  async function uploadEventImage(file) {
    if (!file) return null;
    if (!/^image\/(png|jpeg|webp|gif)$/i.test(file.type)) {
      throw new Error('Please choose a PNG, JPG, WebP, or GIF image.');
    }
    if (file.size > 5 * 1024 * 1024) {
      throw new Error('Image must be 5 MB or smaller.');
    }
    if (!client) throw new Error('Supabase cloud connection is required to upload images.');
    if (!isAdmin) throw new Error('Only Super Admins can upload event cover images.');

    const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
    const filePath = `events/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

    const { error } = await client.storage.from('event-images').upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type
    });
    if (error) throw error;

    const { data } = client.storage.from('event-images').getPublicUrl(filePath);
    return data?.publicUrl || null;
  }

  async function syncEventToCloud(ev) {
    if (!client || !currentUser) return false;
    try {
      const { error } = await client.from('events').insert({
        id: ev.id,
        campus_id: ev.campusId,
        category: ev.category,
        category_label: ev.categoryLabel,
        title: ev.title,
        event_date: ev.date,
        venue: ev.venue,
        description: ev.description,
        organizer: ev.organizer,
        image_url: ev.imageUrl || null,
        is_official: Boolean(ev.isOfficial && isAdmin),
        author_id: currentUser.id
      });
      return !error;
    } catch {
      return false;
    }
  }

  async function deleteEventInCloud(id) {
    if (!client || !isAdmin) return false;
    const { error } = await client.from('events').delete().eq('id', id);
    return !error;
  }

  async function toggleOfficialEvent(id, value) {
    if (!client || !isAdmin) return false;
    const { error } = await client.from('events').update({ is_official: Boolean(value) }).eq('id', id);
    return !error;
  }

  async function deleteMessageInCloud(id) {
    if (!client) return false;
    const { error } = await client.from('chat_messages').delete().eq('id', id);
    return !error;
  }

  async function fetchNotifications() {
    if (!client) return [];
    try {
      const { data } = await client
        .from('notifications')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(30);
      return data || [];
    } catch {
      return [];
    }
  }

  async function sendNotification({ campusId, title, body, priority }) {
    if (!client) throw new Error('Connect Supabase first to send live notifications.');
    if (!isAdmin) throw new Error('Only Super Admins can broadcast notifications.');
    const payload = {
      id: `notif-${Date.now()}`,
      campus_id: campusId || 'all',
      title: title.trim(),
      body: body.trim(),
      priority: priority || 'normal',
      sent_by: `@${currentUser?.username || 'admin'}`,
      author_id: currentUser?.id || null
    };
    const { data, error } = await client.from('notifications').insert(payload).select().single();
    if (error) throw error;
    return data;
  }

  function subscribeNotifications(onInsert) {
    if (!client) return null;
    try {
      return client
        .channel('cc-notifications')
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications' }, (payload) => {
          if (payload?.new) onInsert(payload.new);
        })
        .subscribe();
    } catch {
      return null;
    }
  }

  async function syncMessageToCloud(msg, anonymous) {
    if (!client || !currentUser) return false;
    try {
      const { error } = await client.from('chat_messages').insert({
        id: msg.id,
        campus_id: msg.campusId,
        author_name: anonymous ? 'Anonymous' : `@${currentUser.username}`,
        author_id: currentUser.id,
        is_anonymous: Boolean(anonymous),
        body: msg.text
      });
      return !error;
    } catch {
      return false;
    }
  }

  async function fetchCloudFeed() {
    if (!client) return null;
    try {
      const [{ data: evs }, { data: msgs }] = await Promise.all([
        client.from('events').select('*').order('created_at', { ascending: false }).limit(100),
        client.from('chat_messages').select('*').order('created_at', { ascending: true }).limit(200)
      ]);
      return { events: evs || [], messages: msgs || [] };
    } catch {
      return null;
    }
  }

  window.CC_AUTH = {
    init,
    signUp,
    signIn,
    signInWithGoogle,
    signOut,
    getUser: () => currentUser,
    isAdmin: () => isAdmin,
    isCloudConfigured,
    isCloudReady,
    onChange(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    uploadEventImage,
    syncEventToCloud,
    deleteEventInCloud,
    toggleOfficialEvent,
    syncMessageToCloud,
    deleteMessageInCloud,
    fetchCloudFeed,
    fetchNotifications,
    sendNotification,
    subscribeNotifications
  };
})();
