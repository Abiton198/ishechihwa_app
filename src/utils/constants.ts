/**
 * Application constants and bootstrap/fallback defaults for Ishe Chihwa (Mambo Militias The Poet).
 *
 * Real-time data (bookings, events, locked dates, and site settings) should live in Firestore.
 * These defaults are only used:
 *  1. When Firebase environment variables are not yet configured (Local Preview Mode), or
 *  2. As an initial bootstrap fallback before documents are created in Firestore.
 */

import { SampleVideo, SiteSettings, TicketEvent } from '../types';

/** Centralized Firestore collection names to avoid typos across services. */
export const FIRESTORE_COLLECTIONS = {
  bookings: 'bookings',
  events: 'events',
  lockedDates: 'locked_dates',
  siteSettings: 'site_settings',
  videos: 'videos'
} as const;

export const SITE_SETTINGS_DOC_ID = 'main';

/** Default artist emblem paths inside `public/assets/`. */
export const LOGO_ASSETS = {
  primary: '/assets/milton1.jpg',
  secondary: '/assets/milton2.jpg'
} as const;

export const EVENT_TYPES = [
  'Live Poetry Recital',
  'Corporate Keynote & Spoken Word',
  'Wedding / Private Celebration',
  'Festival / Concert Headline',
  'University / School Workshop',
  'Album / Book Launch',
  'Other'
] as const;

/**
 * Bootstrap defaults for `site_settings/main`.
 * Replace social URLs and EcoCash details in `.env` or directly in the Admin Portal
 * so they persist in Firestore.
 */
export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  heroTitle: 'Ishe Chihwa',
  heroSubtitle: 'Mambo Militias The Poet',
  heroTagline:
    'Unchaining truth through rhythm, fire, and spoken word. Available for live performances, corporate engagements, and curated poetry showcases.',
  featuredBanner: 'New Spoken Word Tour & Live Recordings Coming Soon',
  ecoCashNumber: import.meta.env.VITE_ECOCASH_NUMBER || '',
  ecoCashName: import.meta.env.VITE_ECOCASH_NAME || 'Ishe Chihwa',
  payFastEnabled: import.meta.env.VITE_PAYFAST_ENABLED === 'true',
  socialLinks: {
    youtube: 'https://youtube.com',
    instagram: 'https://instagram.com',
    facebook: 'https://facebook.com',
    tiktok: 'https://tiktok.com',
    spotify: 'https://open.spotify.com'
  }
};

/**
 * Artist's 3 real spoken-word performances hosted on Firebase Storage
 * with matching thumbnails in `public/assets/`.
 */
export const DEFAULT_VIDEOS: SampleVideo[] = [
  {
    id: 'vid-moyo-wangu',
    title: 'Moyo wangu',
    category: 'Life Advice',
    duration: '01:34',
    thumbnailUrl: '/assets/eart.jpeg',
    videoUrl:
      'https://firebasestorage.googleapis.com/v0/b/nextgen-skills-dashboard.firebasestorage.app/o/milton%20videos%2FWhatsApp%20Video%202026-12-22%20at%2018.03.36.mp4?alt=media&token=50027efb-ef9e-43dd-8e91-031cf963645a'
  },
  {
    id: 'vid-break-heart',
    title: 'Break heart',
    category: 'Youth Love Matters',
    duration: '01:42',
    thumbnailUrl: '/assets/eartbreak.jpeg',
    videoUrl:
      'https://firebasestorage.googleapis.com/v0/b/nextgen-skills-dashboard.firebasestorage.app/o/milton%20videos%2FWhatsApp%20Video%202026-12-22%20at%2018.03.02.mp4?alt=media&token=a3eb8e47-823e-4231-9acd-a58ac91963cf'
  },
  {
    id: 'vid-zvatinoda',
    title: 'Zvatinoda',
    category: 'Mystery of Life',
    duration: '01:55',
    thumbnailUrl: '/assets/mystery.jpeg',
    videoUrl:
      'https://firebasestorage.googleapis.com/v0/b/nextgen-skills-dashboard.firebasestorage.app/o/milton%20videos%2FWhatsApp%20Video%202026-12-22%20at%2018.03.48.mp4?alt=media&token=9c8fdb3e-eba2-4f10-93cc-d7205b359951'
  }
];

/**
 * Intentionally empty so live events are driven 100% by Firestore `events`
 * rather than showing stale/dummy shows.
 */
export const DEFAULT_EVENTS: TicketEvent[] = [];

export const ADMIN_PIN = import.meta.env.VITE_ADMIN_PIN || '1234';