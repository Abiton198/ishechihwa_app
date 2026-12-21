import React, { useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { VideoCarousel } from './components/VideoCarousel';
import { EventsSection } from './components/EventsSection';
import { BookingModal } from './components/BookingModal';
import { AdminPortalModal } from './components/AdminPortalModal';
import { Footer } from './components/Footer';
import { BookingRequest, SiteSettings, ThemeMode, TicketEvent } from './types';
import { DEFAULT_EVENTS, DEFAULT_SITE_SETTINGS, DEFAULT_VIDEOS } from './utils/constants';
import {
  subscribeBookings,
  subscribeEvents,
  subscribeLockedDates,
  subscribeSiteSettings
} from './utils/firestoreService';

/**
 * Root application component coordinating real-time Firestore subscriptions,
 * theme state (dark/light), rotating logos, and modal visibility.
 */
export function App() {
  const [theme, setTheme] = useState<ThemeMode>('dark');
  const [logoOne, setLogoOne] = useState('/assets/milton1.jpg');
  const [logoTwo, setLogoTwo] = useState('/assets/milton2.jpg');

  // Real-time synced state
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [events, setEvents] = useState<TicketEvent[]>(DEFAULT_EVENTS);
  const [bookings, setBookings] = useState<BookingRequest[]>([]);
  const [lockedDates, setLockedDates] = useState<string[]>([]);

  // Modal visibility state
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);

  // Apply Tailwind dark mode class to <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Subscribe to real-time Firestore streams (falls back cleanly to localStorage if unconfigured)
  useEffect(() => {
    const unsubSettings = subscribeSiteSettings(setSettings);
    const unsubEvents = subscribeEvents(setEvents);
    const unsubBookings = subscribeBookings(setBookings);
    const unsubLocked = subscribeLockedDates(setLockedDates);

    return () => {
      unsubSettings();
      unsubEvents();
      unsubBookings();
      unsubLocked();
    };
  }, []);

  const unreadCount = bookings.filter((b) => !b.isRead).length;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F4] text-neutral-900 dark:bg-[#0A0A0A] dark:text-neutral-100 transition-colors duration-300">
      <Navbar
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        onOpenBooking={() => setIsBookingOpen(true)}
        logoOne={logoOne}
        logoTwo={logoTwo}
      />

      <main className="flex-1">
        <Hero
          settings={settings}
          logoOne={logoOne}
          logoTwo={logoTwo}
          onOpenBooking={() => setIsBookingOpen(true)}
        />

        <VideoCarousel videos={DEFAULT_VIDEOS} />

        <EventsSection events={events} settings={settings} />
      </main>

      <Footer
        settings={settings}
        unreadCount={unreadCount}
        onOpenAdmin={() => setIsAdminOpen(true)}
      />

      <BookingModal
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
        lockedDates={lockedDates}
      />

      <AdminPortalModal
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        bookings={bookings}
        events={events}
        lockedDates={lockedDates}
        settings={settings}
        onUpdateLogos={(one, two) => {
          if (one) setLogoOne(one);
          if (two) setLogoTwo(two);
        }}
      />
    </div>
  );
}

export default App;
