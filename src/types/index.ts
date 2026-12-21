/**
 * Core TypeScript interfaces for the Ishe Chihwa (Mambo Militias The Poet) platform.
 * Keeping types centralized makes refactoring and Firestore schema alignment straightforward.
 */

export type ThemeMode = 'dark' | 'light';

export type BookingStatus = 'pending' | 'approved' | 'declined';

export interface BookingRequest {
  id: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  eventType: string;
  customEventType?: string; // Populated when user selects "Other"
  date: string;             // Format: YYYY-MM-DD
  time: string;             // Format: HH:MM
  venue: string;
  notes?: string;
  status: BookingStatus;
  createdAt: string;        // ISO timestamp
  isRead: boolean;          // Controls the real-time admin popup alert
}

export interface TicketEvent {
  id: string;
  title: string;
  date: string;             // Format: YYYY-MM-DD
  time: string;             // Format: HH:MM
  venue: string;
  price: string;            // e.g. "$15 USD" or "R250"
  description: string;
  imageUrl?: string;
  ticketCount?: number;
  featured?: boolean;
  createdAt: string;
}

export interface SampleVideo {
  id: string;
  title: string;
  category: string;
  duration: string;
  thumbnailUrl: string;
  videoUrl: string;         // YouTube embed/watch URL or direct MP4 URL
}

export interface SiteSettings {
  heroTitle: string;
  heroSubtitle: string;
  heroTagline: string;
  featuredBanner: string;
  ecoCashNumber: string;
  ecoCashName: string;
  payFastEnabled: boolean;
  socialLinks: {
    youtube: string;
    instagram: string;
    facebook: string;
    tiktok: string;
    spotify: string;
  };
}
