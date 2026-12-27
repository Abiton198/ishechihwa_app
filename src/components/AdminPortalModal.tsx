import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  Calendar,
  Check,
  Cloud,
  CloudOff,
  Image as ImageIcon,
  Lock,
  Plus,
  Settings,
  Trash2,
  Unlock,
  X
} from 'lucide-react';
import { BookingRequest, SiteSettings, TicketEvent } from '../types';
import { ADMIN_PIN } from '../utils/constants';
import { formatDisplayDate } from '../utils/dateHelpers';
import { isFirebaseConfigured } from '../utils/firebase';
import {
  createEvent,
  deleteEvent,
  markBookingAsRead,
  saveSiteSettings,
  toggleLockedDate,
  updateBookingStatus
} from '../utils/firestoreService';

interface AdminPortalModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Real-time bookings stream from Firestore (via App.tsx onSnapshot) */
  bookings: BookingRequest[];
  /** Real-time events stream from Firestore (via App.tsx onSnapshot) */
  events: TicketEvent[];
  /** Real-time locked dates stream from Firestore (via App.tsx onSnapshot) */
  lockedDates: string[];
  /** Real-time site_settings/main document from Firestore */
  settings: SiteSettings;
  /** Callback to update the rotating emblem images in App state */
  onUpdateLogos: (logoOne?: string, logoTwo?: string) => void;
}

type AdminTab = 'bookings' | 'events' | 'dates' | 'settings';

/**
 * Artist Admin Portal for Ishe Chihwa (Mambo Militias The Poet).
 *
 * All reads arrive via real-time Firestore `onSnapshot` listeners in `App.tsx`,
 * and all mutations write directly to Firestore (`bookings`, `events`, `locked_dates`,
 * and `site_settings/main`).
 *
 * Security note: Client-side `ADMIN_PIN` gating is for convenience only. For production,
 * enable Firebase Authentication (Email/Password) and enforce UID/role checks in `firestore.rules`.
 */
export const AdminPortalModal: React.FC<AdminPortalModalProps> = ({
  isOpen,
  onClose,
  bookings,
  events,
  lockedDates,
  settings,
  onUpdateLogos
}) => {
  // Auth / lock state
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [activeTab, setActiveTab] = useState<AdminTab>('bookings');

  // Real-time incoming booking popup toast (fires when a new unread booking arrives)
  const [livePopupBooking, setLivePopupBooking] = useState<BookingRequest | null>(null);
  const seenBookingIdsRef = useRef<Set<string>>(new Set());
  const initializedBookingsRef = useRef(false);

  // Action feedback (loading & errors for Firestore writes)
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // New Event form state (no dummy price or placeholder description)
  const [eventTitle, setEventTitle] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [eventTime, setEventTime] = useState('19:00');
  const [eventVenue, setEventVenue] = useState('');
  const [eventPrice, setEventPrice] = useState('');
  const [eventDesc, setEventDesc] = useState('');

  // Date Locker input
  const [dateToLock, setDateToLock] = useState('');

  // Site settings draft synced with live Firestore `settings`
  const [draftSettings, setDraftSettings] = useState<SiteSettings>(settings);
  const [savedToast, setSavedToast] = useState(false);

  // Keep draftSettings in sync when Firestore pushes live updates (unless user is actively editing)
  useEffect(() => {
    setDraftSettings(settings);
  }, [settings]);

  // Detect brand-new unread bookings arriving in real time from Firestore
  useEffect(() => {
    if (!initializedBookingsRef.current) {
      bookings.forEach((b) => seenBookingIdsRef.current.add(b.id));
      initializedBookingsRef.current = true;
      return;
    }

    const newestUnread = bookings.find(
      (b) => !b.isRead && !seenBookingIdsRef.current.has(b.id)
    );

    bookings.forEach((b) => seenBookingIdsRef.current.add(b.id));

    if (newestUnread && unlocked) {
      setLivePopupBooking(newestUnread);
    }
  }, [bookings, unlocked]);

  if (!isOpen) return null;

  const unreadBookings = bookings.filter((b) => !b.isRead);

  const runFirestoreAction = async (key: string, fn: () => Promise<void>) => {
    setActionError(null);
    setBusyKey(key);
    try {
      await fn();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Firestore operation failed. Check rules & network.';
      setActionError(message);
    } finally {
      setBusyKey(null);
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput === ADMIN_PIN) {
      setUnlocked(true);
      setPinError('');
      setActionError(null);
      setDraftSettings(settings);
    } else {
      setPinError('Incorrect PIN. Check VITE_ADMIN_PIN in your .env file.');
    }
  };

  const handleAddEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventTitle.trim() || !eventDate || !eventVenue.trim() || !eventPrice.trim()) {
      setActionError('Please complete title, date, venue, and ticket price.');
      return;
    }

    await runFirestoreAction('create-event', async () => {
      await createEvent({
        title: eventTitle.trim(),
        date: eventDate,
        time: eventTime,
        venue: eventVenue.trim(),
        price: eventPrice.trim(),
        description: eventDesc.trim()
      });
      setEventTitle('');
      setEventDate('');
      setEventVenue('');
      setEventPrice('');
      setEventDesc('');
    });
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    await runFirestoreAction('save-settings', async () => {
      await saveSiteSettings(draftSettings);
      setSavedToast(true);
      setTimeout(() => setSavedToast(false), 2500);
    });
  };

  const handleLogoUpload = (slot: 1 | 2, file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        if (slot === 1) onUpdateLogos(reader.result, undefined);
        else onUpdateLogos(undefined, reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl rounded-2xl border border-[#D4AF37]/40 bg-white dark:bg-[#121212] p-6 shadow-2xl my-8 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-neutral-200 dark:border-neutral-800">
          <div>
            <div className="flex items-center gap-2">
              <p className="text-xs uppercase tracking-[0.2em] text-[#B59024] dark:text-[#D4AF37] font-semibold">
                Management Console
              </p>
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${isFirebaseConfigured
                    ? 'bg-emerald-500/15 text-emerald-500'
                    : 'bg-amber-500/15 text-amber-500'
                  }`}
              >
                {isFirebaseConfigured ? (
                  <>
                    <Cloud className="w-3 h-3" /> Firestore Live
                  </>
                ) : (
                  <>
                    <CloudOff className="w-3 h-3" /> Local Fallback
                  </>
                )}
              </span>
            </div>
            <h2 className="font-serif text-2xl font-bold">Artist Admin Portal</h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Close admin portal"
            className="p-2 rounded-full hover:bg-neutral-200 dark:hover:bg-neutral-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!unlocked ? (
          <form onSubmit={handleLogin} className="py-12 max-w-xs mx-auto text-center space-y-4">
            <Lock className="w-10 h-10 text-[#D4AF37] mx-auto" />
            <p className="text-sm text-neutral-600 dark:text-neutral-400">
              Enter your Admin PIN to manage live bookings, dates, events, and page settings.
            </p>
            <input
              type="password"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="Enter Admin PIN"
              className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-transparent text-center tracking-widest text-lg focus:outline-none focus:border-[#D4AF37]"
            />
            {pinError && <p className="text-xs text-red-500">{pinError}</p>}
            <button
              type="submit"
              className="w-full py-2.5 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#B59024] text-black font-semibold text-sm"
            >
              Unlock Dashboard
            </button>
          </form>
        ) : (
          <div className="mt-5 space-y-6">
            {/* Popup toast when a new booking arrives in real time */}
            {livePopupBooking && (
              <div className="p-4 rounded-xl bg-[#D4AF37] text-black flex items-center justify-between gap-4 shadow-lg">
                <div className="flex items-center gap-3 text-sm">
                  <Bell className="w-5 h-5 shrink-0" />
                  <div>
                    <p className="font-bold">New Booking Request Received</p>
                    <p className="text-xs">
                      {livePopupBooking.clientName} —{' '}
                      {livePopupBooking.eventType === 'Other'
                        ? livePopupBooking.customEventType
                        : livePopupBooking.eventType}{' '}
                      ({formatDisplayDate(livePopupBooking.date)} at {livePopupBooking.time})
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => {
                      setActiveTab('bookings');
                      setLivePopupBooking(null);
                    }}
                    className="px-3 py-1 rounded-full bg-black text-[#F3D27A] text-xs font-semibold"
                  >
                    Open Tab
                  </button>
                  <button
                    onClick={() => setLivePopupBooking(null)}
                    aria-label="Dismiss new booking alert"
                    className="p-1 rounded-full hover:bg-black/10"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Unread booking summary banner */}
            {unreadBookings.length > 0 && (
              <div className="p-4 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37] flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 text-sm">
                  <Bell className="w-5 h-5 text-[#D4AF37]" />
                  <span>
                    You have <strong>{unreadBookings.length}</strong> unread booking{' '}
                    {unreadBookings.length === 1 ? 'request' : 'requests'}.
                  </span>
                </div>
                <button
                  onClick={() => setActiveTab('bookings')}
                  className="text-xs font-semibold underline text-[#B59024] dark:text-[#F3D27A]"
                >
                  View Bookings
                </button>
              </div>
            )}

            {/* Firestore error banner */}
            {actionError && (
              <div className="p-3.5 rounded-xl bg-red-500/15 border border-red-500/40 text-red-500 text-xs flex items-center justify-between gap-3">
                <span>{actionError}</span>
                <button onClick={() => setActionError(null)} className="font-semibold underline">
                  Dismiss
                </button>
              </div>
            )}

            {/* Tabs */}
            <div className="flex flex-wrap gap-2 border-b border-neutral-200 dark:border-neutral-800 pb-3">
              {[
                { id: 'bookings', label: `Bookings (${bookings.length})` },
                { id: 'events', label: `Events (${events.length})` },
                { id: 'dates', label: `Locked Dates (${lockedDates.length})` },
                { id: 'settings', label: 'Page Settings & Logos' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as AdminTab)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition ${activeTab === tab.id
                      ? 'bg-[#D4AF37] text-black'
                      : 'bg-neutral-100 dark:bg-neutral-800 hover:bg-[#D4AF37]/20'
                    }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* TAB 1: BOOKINGS */}
            {activeTab === 'bookings' && (
              <div className="space-y-3">
                {bookings.length === 0 ? (
                  <p className="text-sm text-neutral-500 py-8 text-center">
                    No booking requests in Firestore yet.
                  </p>
                ) : (
                  bookings.map((b) => (
                    <div
                      key={b.id}
                      className={`p-4 rounded-xl border ${!b.isRead
                          ? 'border-[#D4AF37] bg-[#D4AF37]/5'
                          : 'border-neutral-200 dark:border-neutral-800'
                        }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-semibold">{b.clientName}</h4>
                            {!b.isRead && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] bg-[#D4AF37] text-black font-bold">
                                NEW
                              </span>
                            )}
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] uppercase font-bold ${b.status === 'approved'
                                  ? 'bg-emerald-500/15 text-emerald-500'
                                  : b.status === 'declined'
                                    ? 'bg-red-500/15 text-red-500'
                                    : 'bg-amber-500/15 text-amber-500'
                                }`}
                            >
                              {b.status}
                            </span>
                          </div>
                          <p className="text-xs text-neutral-500 mt-1">
                            {b.eventType === 'Other' ? b.customEventType : b.eventType} •{' '}
                            {formatDisplayDate(b.date)} at {b.time} • {b.venue}
                          </p>
                          <p className="text-xs text-neutral-500 mt-0.5">
                            {b.clientEmail} • {b.clientPhone}
                          </p>
                          {b.notes && <p className="text-xs mt-2 italic">"{b.notes}"</p>}
                        </div>

                        <div className="flex items-center gap-2">
                          {!b.isRead && (
                            <button
                              disabled={busyKey === `read-${b.id}`}
                              onClick={() =>
                                runFirestoreAction(`read-${b.id}`, () => markBookingAsRead(b.id))
                              }
                              className="px-3 py-1.5 rounded-lg border border-neutral-300 dark:border-neutral-700 text-xs disabled:opacity-50"
                            >
                              Mark Read
                            </button>
                          )}
                          <button
                            disabled={busyKey === `approve-${b.id}`}
                            onClick={() =>
                              runFirestoreAction(`approve-${b.id}`, () =>
                                updateBookingStatus(b.id, 'approved')
                              )
                            }
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-medium disabled:opacity-50"
                          >
                            Approve
                          </button>
                          <button
                            disabled={busyKey === `decline-${b.id}`}
                            onClick={() =>
                              runFirestoreAction(`decline-${b.id}`, () =>
                                updateBookingStatus(b.id, 'declined')
                              )
                            }
                            className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-medium disabled:opacity-50"
                          >
                            Decline
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* TAB 2: EVENTS */}
            {activeTab === 'events' && (
              <div className="space-y-6">
                <form
                  onSubmit={handleAddEvent}
                  className="p-4 rounded-xl border border-[#D4AF37]/30 bg-neutral-50 dark:bg-[#0D0D0D] space-y-3"
                >
                  <h4 className="font-semibold text-sm flex items-center gap-2">
                    <Plus className="w-4 h-4 text-[#D4AF37]" /> Publish New Ticketed Event
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="Event Title"
                      value={eventTitle}
                      onChange={(e) => setEventTitle(e.target.value)}
                      className="px-3 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-transparent text-sm"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Ticket Price (e.g. $15 USD / R200)"
                      value={eventPrice}
                      onChange={(e) => setEventPrice(e.target.value)}
                      className="px-3 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-transparent text-sm"
                    />
                    <input
                      type="date"
                      required
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      className="px-3 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-transparent text-sm"
                    />
                    <input
                      type="time"
                      required
                      value={eventTime}
                      onChange={(e) => setEventTime(e.target.value)}
                      className="px-3 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-transparent text-sm"
                    />
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="Venue & City"
                    value={eventVenue}
                    onChange={(e) => setEventVenue(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-transparent text-sm"
                  />
                  <textarea
                    rows={2}
                    placeholder="Event description..."
                    value={eventDesc}
                    onChange={(e) => setEventDesc(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-transparent text-sm"
                  />
                  <button
                    type="submit"
                    disabled={busyKey === 'create-event'}
                    className="px-5 py-2 rounded-full bg-[#D4AF37] text-black text-xs font-semibold disabled:opacity-50"
                  >
                    {busyKey === 'create-event' ? 'Publishing...' : 'Publish Event'}
                  </button>
                </form>

                <div className="space-y-2">
                  {events.length === 0 ? (
                    <p className="text-sm text-neutral-500 text-center py-6">
                      No published events in Firestore yet.
                    </p>
                  ) : (
                    events.map((evt) => (
                      <div
                        key={evt.id}
                        className="flex items-center justify-between p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800"
                      >
                        <div>
                          <p className="font-semibold text-sm">{evt.title}</p>
                          <p className="text-xs text-neutral-500">
                            {formatDisplayDate(evt.date)} • {evt.time} • {evt.venue} • {evt.price}
                          </p>
                        </div>
                        <button
                          disabled={busyKey === `del-${evt.id}`}
                          onClick={() =>
                            runFirestoreAction(`del-${evt.id}`, () => deleteEvent(evt.id))
                          }
                          className="p-2 rounded-lg text-red-500 hover:bg-red-500/10 disabled:opacity-50"
                          title="Delete event"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* TAB 3: LOCK / UNLOCK DATES */}
            {activeTab === 'dates' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-end gap-3 p-4 rounded-xl border border-[#D4AF37]/30">
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      Select Date to Lock / Unlock
                    </label>
                    <input
                      type="date"
                      value={dateToLock}
                      onChange={(e) => setDateToLock(e.target.value)}
                      className="px-3 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-transparent text-sm"
                    />
                  </div>
                  <button
                    type="button"
                    disabled={!dateToLock || busyKey === 'lock-date'}
                    onClick={() =>
                      runFirestoreAction('lock-date', async () => {
                        await toggleLockedDate(dateToLock, lockedDates.includes(dateToLock));
                        setDateToLock('');
                      })
                    }
                    className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#D4AF37] text-black text-xs font-semibold disabled:opacity-50"
                  >
                    <Calendar className="w-4 h-4" />
                    {busyKey === 'lock-date' ? 'Updating...' : 'Toggle Date Lock'}
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {lockedDates.length === 0 ? (
                    <p className="text-sm text-neutral-500">All upcoming dates are currently open.</p>
                  ) : (
                    lockedDates.map((d) => (
                      <button
                        key={d}
                        disabled={busyKey === `unlock-${d}`}
                        onClick={() =>
                          runFirestoreAction(`unlock-${d}`, () => toggleLockedDate(d, true))
                        }
                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-red-500/15 text-red-500 text-xs font-medium hover:bg-red-500/25 disabled:opacity-50"
                        title="Click to unlock"
                      >
                        <Unlock className="w-3.5 h-3.5" />
                        {formatDisplayDate(d)}
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* TAB 4: SETTINGS & LOGOS */}
            {activeTab === 'settings' && (
              <form onSubmit={handleSaveSettings} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold block mb-1">Hero Title</label>
                    <input
                      type="text"
                      value={draftSettings.heroTitle}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, heroTitle: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-transparent text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold block mb-1">Hero Subtitle</label>
                    <input
                      type="text"
                      value={draftSettings.heroSubtitle}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, heroSubtitle: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-transparent text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs font-semibold block mb-1">Featured Banner</label>
                    <input
                      type="text"
                      value={draftSettings.featuredBanner}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, featuredBanner: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-transparent text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold block mb-1">EcoCash Number</label>
                    <input
                      type="text"
                      value={draftSettings.ecoCashNumber}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, ecoCashNumber: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-transparent text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold block mb-1">EcoCash Account Name</label>
                    <input
                      type="text"
                      value={draftSettings.ecoCashName}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, ecoCashName: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-transparent text-sm"
                    />
                  </div>
                </div>

                {/* Live Logo Image Replacements */}
                <div className="p-4 rounded-xl border border-[#D4AF37]/25 space-y-3">
                  <p className="text-xs font-semibold flex items-center gap-2">
                    <ImageIcon className="w-4 h-4 text-[#D4AF37]" /> Replace Rotating Logo Images (Session Preview)
                  </p>
                  <div className="flex flex-wrap gap-4 text-xs">
                    <label className="cursor-pointer px-4 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 hover:border-[#D4AF37]">
                      Upload Logo 1 (milton1.jpg)
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleLogoUpload(1, e.target.files?.[0])}
                      />
                    </label>
                    <label className="cursor-pointer px-4 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 hover:border-[#D4AF37]">
                      Upload Logo 2 (milton2.jpg)
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleLogoUpload(2, e.target.files?.[0])}
                      />
                    </label>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="submit"
                    disabled={busyKey === 'save-settings'}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#D4AF37] text-black font-semibold text-sm disabled:opacity-50"
                  >
                    <Settings className="w-4 h-4" />
                    {busyKey === 'save-settings' ? 'Saving...' : 'Save Settings'}
                  </button>
                  {savedToast && (
                    <span className="text-xs text-emerald-500 flex items-center gap-1">
                      <Check className="w-4 h-4" /> Synced to Firestore!
                    </span>
                  )}
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};