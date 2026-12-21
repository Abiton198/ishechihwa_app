/**
 * Default seed data and application constants.
 * Used as fallback data whenever Firebase is not yet configured or when Firestore collections are empty.
 */

import { SiteSettings, SampleVideo, TicketEvent } from '../types';

export const EVENT_TYPES = [
  'Live Poetry Recital',
  'Corporate Keynote & Spoken Word',
  'Wedding / Private Celebration',
  'Festival / Concert Headline',
  'University / School Workshop',
  'Album / Book Launch',
  'Other'
] as const;

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  heroTitle: 'Ishe Chihwa',
  heroSubtitle: 'Mambo Militias The Poet',
  heroTagline:
    'Unchaining truth through rhythm, fire, and spoken word. Available for live performances, corporate engagements, and curated poetry showcases.',
  featuredBanner: 'New Spoken Word Tour & Live Recordings Coming Soon',
  ecoCashNumber: import.meta.env.VITE_ECOCASH_NUMBER || '+263 77 123 4567',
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

export const DEFAULT_VIDEOS: SampleVideo[] = [
  {
    id: 'vid-1',
    title: 'Chains of the Crown (Live Acoustic)',
    category: 'Spoken Word',
    duration: '04:18',
    thumbnailUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=900&q=80',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ'
  },
  {
    id: 'vid-2',
    title: 'Letters to the Homeland',
    category: 'Stage Performance',
    duration: '05:42',
    thumbnailUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=900&q=80',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ'
  },
  {
    id: 'vid-3',
    title: 'Golden Quill Sessions Vol. 1',
    category: 'Studio Session',
    duration: '03:55',
    thumbnailUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=900&q=80',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ'
  },
  {
    id: 'vid-4',
    title: 'Voice of the Mambo',
    category: 'Festival Highlight',
    duration: '06:10',
    thumbnailUrl: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=900&q=80',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ'
  }
];

export const DEFAULT_EVENTS: TicketEvent[] = [
  {
    id: 'evt-1',
    title: 'An Evening of Fire & Verse',
    date: '2026-08-22',
    time: '19:00',
    venue: 'Reps Theatre, Harare',
    price: '$15 USD',
    description:
      'An intimate live spoken word experience featuring classic anthems and unreleased pieces from Mambo Militias The Poet.',
    ticketCount: 120,
    featured: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'evt-2',
    title: 'Mambo Militias Live in Gqeberha',
    date: '2026-09-12',
    time: '18:30',
    venue: 'Athenaeum Theatre',
    price: 'R200 ZAR',
    description:
      'Cross-border cultural showcase blending African percussion, live keys, and commanding poetry.',
    ticketCount: 80,
    featured: false,
    createdAt: new Date().toISOString()
  }
];

export const ADMIN_PIN = import.meta.env.VITE_ADMIN_PIN || '1234';
