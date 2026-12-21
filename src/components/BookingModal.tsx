import React, { useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, Clock, Lock, X, CheckCircle2 } from 'lucide-react';
import { EVENT_TYPES } from '../utils/constants';
import { getCalendarDays, isPastDate, toISODate } from '../utils/dateHelpers';
import { createBooking } from '../utils/firestoreService';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  lockedDates: string[];
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/**
 * Interactive Booking Modal featuring:
 * - Event type dropdown with conditional "Other (Please specify)" field
 * - Clickable calendar grid displaying available vs. locked/past dates
 * - Time picker for the actual event start time
 * - Real-time submission directly to Firestore (triggers Admin popup notification)
 */
export const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  onClose,
  lockedDates
}) => {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());

  const [eventType, setEventType] = useState<string>(EVENT_TYPES[0]);
  const [customEventType, setCustomEventType] = useState('');
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState('18:00');
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [venue, setVenue] = useState('');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const calendarDays = getCalendarDays(viewYear, viewMonth);
  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric'
  });

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!selectedDate) {
      setError('Please click an available date on the calendar.');
      return;
    }
    if (eventType === 'Other' && !customEventType.trim()) {
      setError('Please specify your event type.');
      return;
    }

    setSubmitting(true);
    try {
      await createBooking({
        clientName: clientName.trim(),
        clientEmail: clientEmail.trim(),
        clientPhone: clientPhone.trim(),
        eventType,
        customEventType: eventType === 'Other' ? customEventType.trim() : undefined,
        date: selectedDate,
        time: selectedTime,
        venue: venue.trim(),
        notes: notes.trim()
      });
      setSubmitted(true);
    } catch (err) {
      console.error(err);
      setError('Could not submit booking. Please check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetAndClose = () => {
    setSubmitted(false);
    setError('');
    setSelectedDate('');
    setClientName('');
    setClientEmail('');
    setClientPhone('');
    setVenue('');
    setNotes('');
    setCustomEventType('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      onClick={resetAndClose}
    >
      <div
        className="w-full max-w-3xl rounded-2xl border border-[#D4AF37]/40 bg-white dark:bg-[#121212] p-6 sm:p-8 shadow-2xl my-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-neutral-200 dark:border-neutral-800">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#B59024] dark:text-[#D4AF37] font-semibold">
              Event Booking
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold mt-1">
              Book Ishe Chihwa
            </h2>
          </div>
          <button
            onClick={resetAndClose}
            className="p-2 rounded-full hover:bg-neutral-200 dark:hover:bg-neutral-800 transition"
            aria-label="Close booking modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submitted ? (
          <div className="py-12 text-center space-y-4">
            <CheckCircle2 className="w-16 h-16 text-emerald-500 mx-auto" />
            <h3 className="font-serif text-2xl font-bold">Booking Request Sent</h3>
            <p className="text-neutral-600 dark:text-neutral-400 max-w-md mx-auto">
              Thank you, <strong>{clientName}</strong>. Your request for{' '}
              <strong>{selectedDate}</strong> at <strong>{selectedTime}</strong> has been sent
              directly to Ishe Chihwa&apos;s Admin Portal.
            </p>
            <button
              onClick={resetAndClose}
              className="mt-4 px-7 py-2.5 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#B59024] text-black font-semibold text-sm"
            >
              Return to Page
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* LEFT: Interactive Availability Calendar */}
            <div className="space-y-4">
              <div className="rounded-xl border border-[#D4AF37]/25 p-4 bg-neutral-50 dark:bg-[#0B0B0B]">
                <div className="flex items-center justify-between mb-3">
                  <button
                    type="button"
                    onClick={handlePrevMonth}
                    className="p-1.5 rounded-full hover:bg-[#D4AF37]/15"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="font-serif font-semibold text-sm flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-[#D4AF37]" />
                    {monthLabel}
                  </span>
                  <button
                    type="button"
                    onClick={handleNextMonth}
                    className="p-1.5 rounded-full hover:bg-[#D4AF37]/15"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-neutral-500 mb-2">
                  {WEEKDAYS.map((day) => (
                    <div key={day}>{day}</div>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-1">
                  {calendarDays.map((dayObj, idx) => {
                    if (!dayObj) return <div key={`empty-${idx}`} />;
                    const iso = toISODate(dayObj);
                    const locked = lockedDates.includes(iso);
                    const past = isPastDate(iso);
                    const unavailable = locked || past;
                    const isSelected = selectedDate === iso;

                    return (
                      <button
                        key={iso}
                        type="button"
                        disabled={unavailable}
                        onClick={() => setSelectedDate(iso)}
                        title={locked ? 'Unavailable (Locked by artist)' : past ? 'Past date' : iso}
                        className={`h-9 rounded-lg text-xs font-medium flex items-center justify-center transition ${
                          isSelected
                            ? 'bg-[#D4AF37] text-black font-bold shadow'
                            : locked
                            ? 'bg-red-500/15 text-red-500 line-through cursor-not-allowed'
                            : past
                            ? 'text-neutral-400/50 cursor-not-allowed'
                            : 'hover:bg-[#D4AF37]/20 border border-transparent hover:border-[#D4AF37]/40'
                        }`}
                      >
                        {locked ? <Lock className="w-3 h-3" /> : dayObj.getDate()}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-3 flex items-center gap-4 text-[11px] text-neutral-500">
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-sm bg-[#D4AF37]" /> Selected
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-sm bg-red-500/40" /> Locked
                  </span>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-neutral-500 flex items-center gap-1.5 mb-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#D4AF37]" /> Event Start Time
                </label>
                <input
                  type="time"
                  required
                  value={selectedTime}
                  onChange={(e) => setSelectedTime(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-transparent text-sm focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
            </div>

            {/* RIGHT: Event & Client Details */}
            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1">
                  Event Type
                </label>
                <select
                  value={eventType}
                  onChange={(e) => setEventType(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] text-sm focus:outline-none focus:border-[#D4AF37]"
                >
                  {EVENT_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              {eventType === 'Other' && (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1">
                    Specify Event Type *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Charity Gala Dinner"
                    value={customEventType}
                    onChange={(e) => setCustomEventType(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-transparent text-sm focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
              )}

              <input
                type="text"
                required
                placeholder="Your Full Name *"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-transparent text-sm focus:outline-none focus:border-[#D4AF37]"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="email"
                  required
                  placeholder="Email Address *"
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-transparent text-sm focus:outline-none focus:border-[#D4AF37]"
                />
                <input
                  type="tel"
                  required
                  placeholder="Phone / WhatsApp *"
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-transparent text-sm focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <input
                type="text"
                required
                placeholder="Event Venue / City *"
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-transparent text-sm focus:outline-none focus:border-[#D4AF37]"
              />

              <textarea
                rows={3}
                placeholder="Additional details, theme, or expectations..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-transparent text-sm focus:outline-none focus:border-[#D4AF37]"
              />

              {error && <p className="text-xs text-red-500 font-medium">{error}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#B59024] text-black font-semibold text-sm hover:brightness-110 transition disabled:opacity-60"
              >
                {submitting ? 'Submitting...' : 'Submit Booking Request'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
