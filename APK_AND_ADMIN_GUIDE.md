# CollegeConnect V2 — Super Admin, Image Uploads, Push Alerts & Free APK Guide

Your Supabase Project URL and public `anon` key are **already configured** inside [`js/config.js`](./js/config.js).

---

## PART 1 — Activate Super Admin (ONLY You + Your 1 Friend) + Images + Push Alerts (1 minute)

1. Open **Supabase → SQL Editor → + New query**.
2. Open [`supabase/schema_v2.sql`](./supabase/schema_v2.sql).
3. Find these 2 lines and **replace with your real emails**:
   ```sql
   insert into public.super_admins (email, label) values
     ('your_email@gmail.com', 'Founder Super Admin'),
     ('friend_email@gmail.com', 'Co-Admin')
   on conflict (email) do nothing;
   ```
4. Copy the whole file → paste into Supabase SQL Editor → click **Run**.
5. You should see **`Success. No rows returned`**.

### What turns on instantly:
- When **you** or **your friend** sign in with Google or email/password:
  - A gold **`★ Admin`** button appears in the top navbar.
  - Inside **`Post Event`**, you get the **Event Cover Image upload** dropzone (PNG/JPG/WebP up to 5 MB) + **`★ Official Verified Event`** checkbox.
  - Inside **`★ Admin`**, you can **broadcast Push Notifications** to all 54 Hyderabad colleges (or a single campus), pin/unpin Official events, and delete ANY event or chat message.
- **No one else** can see the admin button, upload images, send notifications, or delete other users’ posts — Supabase blocks unauthorized requests on the server via Row Level Security (RLS).

*(Note: Keep your Google Client Secret private — never put it in any code file or GitHub repo.)*

---

## PART 2 — Build Your FREE Android `.apk` (NO Android Studio, NO Play Store!)

We added [`.github/workflows/build-apk.yml`](./.github/workflows/build-apk.yml), so **GitHub builds the real Android APK in the cloud for $0**.

### Steps:
1. Upload/push the updated `college-connect` files to your GitHub repo (`https://github.com/armaansingh07/antigravity`) — **make sure the `.github` folder is included!**
   - Using **Git** (recommended):
     ```bash
     git add .
     git commit -m "Add V2 super admin, image uploads, push alerts & APK builder"
     git push origin main
     ```
   - *(Or in GitHub web UI, upload the files including `.github/workflows/build-apk.yml`.)*
2. Open your repo on GitHub → click the **`Actions`** tab at the top.
3. Click **`Build Android APK (Free Cloud Build)`** on the left.
   - If it didn't start automatically, click **`Run workflow` → `Run workflow`**.
4. Wait ~3–4 minutes until the green checkmark ✅ appears.
5. Click on that completed run → scroll down to **Artifacts** → click **`CollegeConnect-Android-APK`**.
6. Extract the downloaded zip → inside is **`app-debug.apk`**!
7. Send **`app-debug.apk`** to your Android phone (WhatsApp / Drive / USB), tap it, allow *"Install unknown apps"*, and tap **Install**!
8. *(Optional)* Rename `app-debug.apk` → `college-connect.apk` and place it inside `downloads/college-connect.apk` on GitHub so the website's **Download APK** button serves your real APK directly to every student!

---

## Option B — Build APK Locally (If you ever install Android Studio)
```bash
npm install
npm run cap:init
npm run cap:open
```
In Android Studio: **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
