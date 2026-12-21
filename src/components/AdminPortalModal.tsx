import React, { useState } from 'react';
import {
  Bell,
  Calendar,
  Check,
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
  bookings: BookingRequest[];
  events: TicketEvent[];
  lockedDates: string[];
  settings: SiteSettings;
  onUpdateLogos: (logoOne?: string, logoTwo?: string) => void;
}

type AdminTab = 'bookings' | 'events' | 'dates' | 'settings';

/**
 * PIN-protected Artist Admin Portal accessible from the bottom footer.
 * Supports real-time booking approval popups, posting/deleting ticketed events,
 * locking/unlocking calendar dates, and updating main page copy/EcoCash details.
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
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [activeTab, setActiveTab] = useState<AdminTab>('bookings');

  // New Event form state
  const [eventTitle, setEventTitle] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [eventTime, setEventTime] = useState('19:00');
  const [eventVenue, setEventVenue] = useState('');
  const [eventPrice, setEventPrice] = useState('$15 USD');
  const [eventDesc, setEventDesc] = useState('');

  // Date Locker input
  const [dateToLock, setDateToLock] = useState('');

  // Site settings draft
  const [draftSettings, setDraftSettings] = useState<SiteSettings>(settings);
  const [savedToast, setSavedToast] = useState(false);

  if (!isOpen) return null;

  const unreadBookings = bookings.filter((b) => !b.isRead);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput === ADMIN_PIN) {
      setUnlocked(true);
      setPinError('');
      setDraftSettings(settings);
    } else {
      setPinError('Incorrect PIN. Default demo PIN is 1234.');
    }
  };

  const handleAddEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventTitle || !eventDate || !eventVenue) return;
    await createEvent({
      title: eventTitle,
      date: eventDate,
      time: eventTime,
      venue: eventVenue,
      price: eventPrice,
      description: eventDesc || 'Live performance by Ishe Chihwa (Mambo Militias The Poet).'
    });
    setEventTitle('');
    setEventDate('');
    setEventVenue('');
    setEventDesc('');
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveSiteSettings(draftSettings);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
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
        <div className="flex items-center justify-between pb-4 border-b border-neutral-200 dark:border-neutral-800">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#B59024] dark:text-[#D4AF37] font-semibold">
              Management Console
            </p>
            <h2 className="font-serif text-2xl font-bold">Artist Admin Portal</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-neutral-200 dark:hover:bg-neutral-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!unlocked ? (
          <form onSubmit={handleLogin} className="py-12 max-w-xs mx-auto text-center space-y-4">
            <Lock className="w-10 h-10 text-[#D4AF37] mx-auto" />
            <p className="text-sm text-neutral-600 dark:text-neutral-400">
              Enter your Admin PIN to manage bookings, dates, events, and page features.
            </p>
            <input
              type="password"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="Enter PIN (default: 1234)"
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
            {/* Real-time New Booking Popup Alert inside Admin */}
            {unreadBookings.length > 0 && (
              <div className="p-4 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37] flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 text-sm">
                  <Bell className="w-5 h-5 text-[#D4AF37] animate-bounce" />
                  <span>
                    You have <strong>{unreadBookings.length}</strong> new unread booking{' '}
                    {unreadBookings.length === 1 ? 'request' : 'requests'}!
                  </span>
                </div>
                <button
                  onClick={() => setActiveTab('bookings')}
                  className="text-xs font-semibold underline text-[#B59024] dark:text-[#F3D27A]"
                >
                  View Now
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
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition ${
                    activeTab === tab.id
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
                    No booking requests yet.
                  </p>
                ) : (
                  bookings.map((b) => (
                    <div
                      key={b.id}
                      className={`p-4 rounded-xl border ${
                        !b.isRead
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
                              className={`px-2 py-0.5 rounded-full text-[10px] uppercase font-bold ${
                                b.status === 'approved'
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
                              onClick={() => markBookingAsRead(b.id)}
                              className="px-3 py-1.5 rounded-lg border border-neutral-300 dark:border-neutral-700 text-xs"
                            >
                              Mark Read
                            </button>
                          )}
                          <button
                            onClick={() => updateBookingStatus(b.id, 'approved')}
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-medium"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => updateBookingStatus(b.id, 'declined')}
                            className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-medium"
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
                      placeholder="Price (e.g. $15 USD / R200)"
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
                    placeholder="Short event description..."
                    value={eventDesc}
                    onChange={(e) => setEventDesc(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-transparent text-sm"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-full bg-[#D4AF37] text-black text-xs font-semibold"
                  >
                    Publish Event
                  </button>
                </form>

                <div className="space-y-2">
                  {events.map((evt) => (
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
                        onClick={() => deleteEvent(evt.id)}
                        className="p-2 rounded-lg text-red-500 hover:bg-red-500/10"
                        title="Delete event"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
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
                    disabled={!dateToLock}
                    onClick={async () => {
                      await toggleLockedDate(dateToLock, lockedDates.includes(dateToLock));
                      setDateToLock('');
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#D4AF37] text-black text-xs font-semibold disabled:opacity-50"
                  >
                    <Calendar className="w-4 h-4" />
                    Toggle Date Lock
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {lockedDates.length === 0 ? (
                    <p className="text-sm text-neutral-500">All upcoming dates are currently open.</p>
                  ) : (
                    lockedDates.map((d) => (
                      <button
                        key={d}
                        onClick={() => toggleLockedDate(d, true)}
                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-red-500/15 text-red-500 text-xs font-medium hover:bg-red-500/25"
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
                    <ImageIcon className="w-4 h-4 text-[#D4AF37]" /> Replace Rotating Logo Images (Local Preview)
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
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#D4AF37] text-black font-semibold text-sm"
                  >
                    <Settings className="w-4 h-4" />
                    Save Settings
                  </button>
                  {savedToast && (
                    <span className="text-xs text-emerald-500 flex items-center gap-1">
                      <Check className="w-4 h-4" /> Saved live!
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
