# Ishe Chihwa — Mambo Militias The Poet (Official Web App)

A modern, classy React + TypeScript + Vite + Tailwind CSS + Firebase web application for **Ishe Chihwa (Mambo Militias The Poet)**. Designed around an obsidian-and-gold theme with full **Dark & Light Mode** support, real-time Firestore synchronization, and modular, scalable components.

---

## Features

- **Rotating Circular Dual-Image Logo** — Smoothly rotates/flips between `milton1.jpg` and `milton2.jpg` (with live replacement upload from the Admin Portal).
- **Interactive Booking Modal** — Event type dropdown with conditional **"Other (Please specify)"** input, clickable availability calendar showing locked/past dates, time picker, and instant submission.
- **Real-Time Admin Portal** — Accessed from the footer (`Artist Admin Portal`, default PIN: `1234`), featuring:
  - Live unread booking popup alerts (`onSnapshot` real-time updates)
  - Approve / Decline bookings
  - Publish & delete ticketed events
  - Lock / Unlock calendar booking dates
  - Update hero title, subtitle, featured banner, and EcoCash details anytime
- **Events & Ticket Checkout** — Dynamic event cards with an EcoCash fallback payment modal displaying *"Online Payment Setup in Progress"* while PayFast integration is finalized.
- **Sample Video Carousel** — Interactive horizontal showcase with lightbox player modal.
- **Social Media Footer** — Clickable links to YouTube, Instagram, Facebook, TikTok, and Spotify.
- **Offline / Local Fallback Mode** — Runs immediately out-of-the-box using `localStorage` before you add Firebase credentials.

---

## Project Structure

```text
ishe-chihwa-poet-app/
├── public/
│   └── assets/
│       └── PUT_IMAGES_HERE.txt     # Add milton1.jpg & milton2.jpg here
├── src/
│   ├── components/
│   │   ├── AdminPortalModal.tsx    # PIN-protected admin dashboard
│   │   ├── BookingModal.tsx        # Calendar booking & event type modal
│   │   ├── EventsSection.tsx       # Ticketed events + EcoCash checkout modal
│   │   ├── Footer.tsx              # Social links + Admin portal trigger
│   │   ├── Hero.tsx                # Featured banner, tagline & rotating emblem
│   │   ├── Navbar.tsx              # Sticky glass header + theme toggle
│   │   ├── RotatingLogo.tsx        # Dual-image circular rotating logo
│   │   └── VideoCarousel.tsx       # Sample performance video carousel
│   ├── types/
│   │   └── index.ts                # Shared TypeScript interfaces
│   ├── utils/
│   │   ├── constants.ts            # Default seed data & event types
│   │   ├── dateHelpers.ts          # Calendar grid & date formatting helpers
│   │   ├── firebase.ts             # Firebase app & Firestore initialization
│   │   └── firestoreService.ts     # Real-time CRUD + onSnapshot listeners
│   ├── App.tsx                     # Root component & real-time subscriptions
│   ├── index.css                   # Tailwind base styles
│   ├── main.tsx                    # React entrypoint
│   └── vite-env.d.ts               # Vite client types
├── .env.example                    # Environment variable template
├── .gitignore                      # Git ignore rules
├── firestore.rules                 # Starter Firestore security rules
├── index.html                      # HTML entry document
├── package.json                    # Dependencies & scripts
├── postcss.config.js               # PostCSS config
├── tailwind.config.js              # Tailwind obsidian/gold theme config
├── tsconfig.json                   # TypeScript config
└── vite.config.ts                  # Vite dev/build config
```

---

## Quick Start (Local Setup)

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Add the artist logo images:**
   Place `milton1.jpg` and `milton2.jpg` inside `public/assets/`.

3. **Configure environment variables:**
   ```bash
   cp .env.example .env
   ```
   Open `.env` and fill in your Firebase credentials (optional for initial preview — the app falls back to `localStorage` automatically until Firebase keys are added).

4. **Start the development server:**
   ```bash
   npm run dev
   ```

5. **Build for production:**
   ```bash
   npm run build
   ```

---

## Firebase / Firestore Setup

1. Create a project at [console.firebase.google.com](https://console.firebase.google.com/).
2. Enable **Cloud Firestore** in your project.
3. Copy your Web App config values into `.env` matching `.env.example`.
4. Deploy or paste the rules from `firestore.rules` into your Firestore Rules tab (tighten write rules with **Firebase Authentication** before launching publicly).
5. Collections created automatically:
   - `bookings` — Incoming booking requests (`isRead`, `status`, `date`, `time`)
   - `events` — Ticketed live shows
   - `locked_dates` — Unavailable calendar dates (document ID = `YYYY-MM-DD`)
   - `site_settings` — Document `main` holding hero copy, featured banner, and EcoCash details

---

## Pushing to Git

```bash
git init
git add .
git commit -m "Initial commit: Ishe Chihwa artist web app"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

---

## Security Note Before Production
The demo Admin Portal uses `VITE_ADMIN_PIN` (default `1234`) for fast previewing. Before handling real customer payments or public traffic, migrate Admin login to **Firebase Authentication** and lock down `firestore.rules` so only authenticated admin UIDs can modify `events`, `locked_dates`, `site_settings`, and read/update `bookings`.
