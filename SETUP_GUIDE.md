# CollegeConnect — Free Backend, Google Login, Public Hosting & Android APK Guide

Everything here is **$0 / month**, requires **no credit card**, and works step by step.

---

## PART 1 — Free Backend: Save Usernames, Emails & Passwords Automatically (5 mins)

**Why Supabase?** It is completely free up to **50,000 monthly active users** and **500 MB database**, automatically hashes every password securely with **bcrypt** (so nobody can steal plaintext passwords), and gives you **Google Login** + a real cloud database for events and chat.

> **Important Security Rule:** Never store raw plaintext passwords in your own table, JSON file, or browser `localStorage`. Supabase Auth handles password hashing, sessions, and resets safely for you.

### Steps
1. Go to **https://supabase.com** → click **Start your project** → sign in with GitHub or email.
2. Click **New project** → name it `college-connect` → pick region **South Asia (Mumbai)** (fastest for Hyderabad!) → set a strong database password → click **Create new project**.
3. Wait ~1 minute for setup, then click **SQL Editor** (left sidebar) → **New query**.
4. Open [`supabase/schema.sql`](./supabase/schema.sql) from this folder, **copy everything**, paste it into the SQL Editor, and click **Run**.
   - This automatically creates:
     - `profiles` (username, email, campus) with Row Level Security keeping emails private
     - `events` (cloud-synced campus events)
     - `chat_messages` (cloud-synced anonymous or named chat)
     - `get_email_for_username()` (safe login-by-username lookup)
5. Go to **Project Settings → API** (left sidebar) and copy:
   - **Project URL** (looks like `https://abcdefgh.supabase.co`)
   - **`anon` `public` key** (starts with `eyJ...`) — *(NEVER copy or paste the `service_role` secret key!)*
6. Open [`js/config.js`](./js/config.js) and paste them in:
   ```js
   window.CC_CONFIG = {
     supabaseUrl: 'https://YOUR_PROJECT.supabase.co',
     supabaseAnonKey: 'YOUR_ANON_PUBLIC_KEY',
     appName: 'CollegeConnect',
     redirectUrl: window.location.origin + window.location.pathname
   };
   ```
7. **Done!** Reload the site — the banner in the Sign In modal will automatically switch to green: **`Cloud Auth Connected`**.
   - Every user who signs up with a **username + email + password** is saved automatically inside **Supabase → Authentication → Users** (and their profile appears in **Table Editor → profiles**).
   - Optional: To let students log in instantly without confirming their email first while testing, go to **Authentication → Providers → Email** and turn **off** *Confirm email*.

---

## PART 2 — Enable 1-Click "Continue with Google" (Free, 5 mins)

1. Go to **https://console.cloud.google.com** → create a new project named `CollegeConnect`.
2. Open **APIs & Services → OAuth consent screen** → choose **External** → enter App name `CollegeConnect`, your email → click Save & Continue through the steps.
3. Open **APIs & Services → Credentials → Create Credentials → OAuth client ID**:
   - Application type: **Web application**
   - Name: `CollegeConnect Web`
   - Under **Authorized redirect URIs**, paste the callback URL shown in Supabase under **Authentication → Providers → Google**:
     `https://YOUR_PROJECT.supabase.co/auth/v1/callback`
   - Click **Create** and copy the **Client ID** and **Client Secret**.
4. Go back to **Supabase → Authentication → Providers → Google**:
   - Toggle **Enable Google** ON.
   - Paste your **Client ID** and **Client Secret** → click **Save**.
5. In **Supabase → Authentication → URL Configuration**, add your public website URL (e.g., `https://collegeconnect.netlify.app`) to **Site URL** and **Redirect URLs**.
6. Click **Continue with Google** inside CollegeConnect — it logs users in and saves their account automatically!

---

## PART 3 — Make CollegeConnect Public for Free (2 mins, HTTPS included)

### Easiest Method: Netlify Drop
1. Go to **https://app.netlify.com/drop** (free account).
2. Drag and drop your `college-connect/` folder onto the page.
3. Netlify immediately gives you a public **HTTPS** URL (e.g., `https://college-connect-hyd.netlify.app`).
   - Because it uses HTTPS, Android & desktop users can also **install it as a PWA app** right from their browser!
4. Paste that URL into **Supabase → Authentication → URL Configuration** so Google Login redirects back cleanly.

*(Alternatives: **Vercel** via `npx vercel`, or **GitHub Pages** under repo Settings → Pages.)*

---

## PART 4 — Build the Real Android APK File (Free, using Capacitor)

This repo already includes [`package.json`](./package.json), [`capacitor.config.json`](./capacitor.config.json), and [`scripts/build-web.js`](./scripts/build-web.js) so you can package the exact same app into a real `.apk`.

### Prerequisites (Free)
- **Node.js** (LTS) — https://nodejs.org
- **Android Studio** (includes Android SDK & Java) — https://developer.android.com/studio

### Commands (Run inside `college-connect/`)
```bash
# 1. Install Capacitor packages
npm install

# 2. Bundle web files into ./www and generate the Android project
npm run cap:init

# 3. Open the generated Android project inside Android Studio
npm run cap:open
```

### Export the APK inside Android Studio
1. Wait for Gradle sync to finish.
2. Top menu → **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
3. When it completes, click **locate** — your APK is at:
   `android/app/build/outputs/apk/debug/app-debug.apk`
   *(For public release distribution, use **Build → Generate Signed Bundle / APK → APK** to create a signed release `.apk`.)*
4. Copy that `.apk` into this website's folder as:
   `downloads/college-connect.apk`
5. Generate its SHA-256 hash in PowerShell:
   ```powershell
   Get-FileHash .\downloads\college-connect.apk -Algorithm SHA256
   ```
6. Paste the hash into `js/data.js` under `CC_DATA.release.sha256` and `index.html` (`#shaText`).
7. Re-deploy to Netlify — now the **Download APK** button serves your real Android app directly!

---

## Whenever You Update Your Web App
To push updates into your Android APK later:
```bash
npm run cap:sync
npm run cap:open
```
And rebuild the APK in Android Studio.
