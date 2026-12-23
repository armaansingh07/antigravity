# CollegeConnect

A modern, dark glassmorphic, mobile-first campus discovery platform featuring colour-coded events, academic notices, anonymous campus chat, interactive 3D phone previews, an Android APK sideload guide, and an installable Progressive Web App (PWA).

Zero build step required — pure modular **HTML5**, **CSS3**, and **Vanilla JavaScript**.

---

## Project Structure

```text
college-connect/
├── index.html                  # Main SPA (Landing + Live Web Explorer + Install Guide)
├── offline.html                # Styled PWA offline fallback page
├── manifest.webmanifest        # Installable PWA manifest
├── sw.js                       # Service worker (app-shell caching + offline fallback)
├── README.md                   # Documentation, run instructions & deployment guide
├── downloads/
│   └── README.txt              # Place your signed college-connect.apk here
├── assets/
│   ├── favicon.svg             # Vector favicon
│   └── icons/
│       ├── icon.svg            # Scalable vector app icon
│       ├── icon-192.png        # 192×192 PNG icon (PWA / Apple touch icon)
│       └── icon-512.png        # 512×512 PNG icon (PWA splash icon)
├── css/
│   ├── tokens.css              # Design tokens (colours, glass, typography, radii, motion)
│   ├── base.css                # Reset, ambient orbs, scroll progress bar, accessibility
│   ├── layout.css              # Header, grids, mobile glass bottom nav, slide drawer
│   ├── components.css          # Buttons, glass cards, 4 phone mockups, modals, toasts, FAQ
│   ├── animations.css          # Staggered entrance, blur-to-sharp, reveals, reduced motion
│   └── app.css                 # Live Campus Explorer (colleges, event feed, anonymous chat)
└── js/
    ├── data.js                 # Seed campuses (JNTUH, CBIT, St. Anne's), events, chat & FAQs
    ├── store.js                # State manager with safe localStorage persistence
    ├── motion.js               # Scroll progress, parallax, IntersectionObserver, 3D tilt, spotlight
    ├── ui.js                   # Toasts, modals/bottom sheets, drawer, Escape & Ctrl/Cmd+K
    ├── app.js                  # Campus switcher, filters, post event, RSVP, .ics export, live chat
    └── pwa.js                  # Service worker registration, install prompt & offline banner
```

---

## Quick Start (Run Locally)

### Option 1 — Instant (Double-Click)
Open `index.html` directly in any modern browser. All animations, campus switching, event posting, likes, bookmarks, `.ics` calendar downloads, and anonymous chat work right away.

### Option 2 — Local Server (Recommended for full PWA & Service Worker)
Run any static server inside the `college-connect/` folder:

```bash
# Using Node.js (npx)
npx serve .

# Using Python 3
python -m http.server 8080

# Using VS Code
# Right-click index.html → "Open with Live Server"
```

Then visit `http://localhost:8080` (or the URL printed by `serve`).

---

## Key Features & Enhancements

1. **Dark Glassmorphic Design System** (`css/tokens.css`) — Deep obsidian-indigo surfaces, ambient radial lighting, frosted glass layers, subtle inner highlights, dynamic campus theming, and WCAG-friendly contrast.
2. **High-End Motion Choreography** (`css/animations.css`, `js/motion.js`) —
   - Staggered blur-to-sharp hero entrance (`cubic-bezier(0.22, 1, 0.36, 1)`).
   - GPU-friendly scroll progress indicator and parallax ambient orbs.
   - Scroll-triggered section reveals via `IntersectionObserver`.
   - Interactive **3D perspective tilt** (`perspective(900px) rotateX() rotateY()`) and cursor-following **radial spotlight** on glass cards and phone mockups (auto-disabled on touch devices).
   - Tactile spring button press feedback, heart-pop micro-animation, and animated accordions.
   - Full `prefers-reduced-motion` support plus an in-app **Reduced Motion** toggle.
3. **Interactive 4-Screen Showcase ("See it in action")** — Crisp HTML/CSS phone mockups faithfully recreating **Home — Discover Colleges**, **College — Event Feed**, **Campus Chat — Anonymous**, and **Events — Colour-Coded**. Click any screen to jump straight to its live interactive counterpart.
4. **Live Web Campus Explorer** —
   - Switch between **JNTUH**, **CBIT**, and **St. Anne's College** with live gradient accent shifts.
   - Real-time search, category filter chips, and sorting (`Trending`, `Most Liked`, `Newest`).
   - Like, bookmark (`Saved` view), RSVP, and export events as downloadable `.ics` calendar files.
   - **Post Event** glass modal with client-side validation and instant feed injection.
   - **Anonymous Campus Chat** with live posting, quick hashtag chips (`#Virasa2026`, `#LostAndFound`, `#Hackathon`, `#Exams`), upvotes, and delete-own-message controls.
   - Everything persists locally in `localStorage` (with a **Reset Local Data** button in the footer).
5. **Quick Command Search (`Ctrl+K` / `⌘K`)** — Search colleges, events, and chat messages from anywhere.
6. **Mobile-First App Experience** — Glassmorphic bottom navigation bar with safe-area padding, animated slide-out drawer, horizontal snap-scroll phone showcase on phones, responsive bottom-sheet modals, and zero horizontal overflow.
7. **Installable PWA & Offline Mode** — Includes `manifest.webmanifest`, `sw.js`, `offline.html`, vector SVG icon, and generated `192×192` & `512×512` PNG icons.
8. **Interactive Android Sideload Guide** — Android version switcher (14/15, 12/13, 10/11), checkable progress steps with live completion bar, and copyable SHA-256 verification box.

---

## Adding Your Real Android APK

This bundle intentionally omits a fake binary `.apk`. To activate one-tap APK downloads:

1. Copy your signed Android APK to: `downloads/college-connect.apk`
2. Compute its SHA-256 checksum:
   - Windows PowerShell: `Get-FileHash .\downloads\college-connect.apk -Algorithm SHA256`
   - macOS/Linux: `shasum -a 256 downloads/college-connect.apk`
3. Update `CC_DATA.release.sha256` in `js/data.js` and the displayed hash text in `index.html`.

---

## Deployment

Deploy as a static site anywhere (no build command needed):

- **Netlify**: Drag and drop the `college-connect/` folder into Netlify Drop, or connect the Git repo with publish directory `.`.
- **Vercel**: Run `npx vercel` inside `college-connect/` (Framework Preset: *Other*).
- **GitHub Pages**: Push to a repository → **Settings → Pages → Deploy from branch (`main` / root)**.
- **Cloudflare Pages**: Upload the folder or connect Git with empty build command and output directory `/`.

> **Note**: PWA installation prompts and Service Worker offline caching require **HTTPS** (or `localhost` / `127.0.0.1`).

---

## Customizing Campuses & Events

Edit `js/data.js` to add more colleges, customize campus accent gradients, modify initial events/notices, update chat messages, or edit FAQs — no other files need to be touched.
