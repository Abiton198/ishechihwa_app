import React, { useState } from 'react';
import { Calendar, Clock, MapPin, Ticket, X, AlertCircle, Copy, Check } from 'lucide-react';
import { SiteSettings, TicketEvent } from '../types';
import { formatDisplayDate } from '../utils/dateHelpers';

interface EventsSectionProps {
  events: TicketEvent[];
  settings: SiteSettings;
}

/**
 * Displays upcoming live events posted by the artist from the Admin Portal.
 * Clicking "Buy Ticket" opens the checkout modal showing the EcoCash fallback
 * instructions while PayFast online gateway integration is in progress.
 */
export const EventsSection: React.FC<EventsSectionProps> = ({ events, settings }) => {
  const [selectedEvent, setSelectedEvent] = useState<TicketEvent | null>(null);
  const [copied, setCopied] = useState(false);

  const handleCopyNumber = async () => {
    try {
      await navigator.clipboard.writeText(settings.ecoCashNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  return (
    <section
      id="events"
      className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 border-t border-[#D4AF37]/15 bg-neutral-100/60 dark:bg-[#0F0F0F]"
    >
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs uppercase tracking-[0.25em] text-[#B59024] dark:text-[#D4AF37] font-semibold">
            Live Shows & Tickets
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold mt-1">
            Upcoming Events
          </h2>
          <p className="mt-3 text-neutral-600 dark:text-neutral-400">
            Reserve your seat for Ishe Chihwa&apos;s next live poetry experience.
          </p>
        </div>

        {events.length === 0 ? (
          <div className="text-center py-12 rounded-2xl border border-dashed border-[#D4AF37]/30">
            <p className="text-neutral-500">New live shows are being announced soon. Check back shortly.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {events.map((event) => (
              <div
                key={event.id}
                className="rounded-2xl p-6 border border-[#D4AF37]/25 bg-white dark:bg-[#141414] flex flex-col justify-between shadow-sm hover:border-[#D4AF37]/60 transition"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="font-serif text-2xl font-bold">{event.title}</h3>
                    <span className="shrink-0 px-3 py-1 rounded-full bg-[#D4AF37]/15 text-[#B59024] dark:text-[#F3D27A] font-semibold text-sm">
                      {event.price}
                    </span>
                  </div>

                  <p className="mt-3 text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                    {event.description}
                  </p>

                  <div className="mt-5 space-y-2 text-sm text-neutral-700 dark:text-neutral-300">
                    <p className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-[#D4AF37]" />
                      {formatDisplayDate(event.date)}
                    </p>
                    <p className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-[#D4AF37]" />
                      {event.time}
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-[#D4AF37]" />
                      {event.venue}
                    </p>
                  </div>
                </div>

                <div className="mt-6 pt-5 border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-between gap-4">
                  {event.ticketCount !== undefined && (
                    <span className="text-xs text-neutral-500">
                      {event.ticketCount} tickets available
                    </span>
                  )}
                  <button
                    onClick={() => setSelectedEvent(event)}
                    className="ml-auto inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#B59024] text-black font-semibold text-sm hover:brightness-110 transition"
                  >
                    <Ticket className="w-4 h-4" />
                    Buy Ticket
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Ticket Checkout Modal (EcoCash notice while PayFast is in progress) */}
      {selectedEvent && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedEvent(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[#D4AF37]/40 bg-white dark:bg-[#141414] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-neutral-200 dark:border-neutral-800">
              <div>
                <p className="text-xs uppercase tracking-wider text-[#B59024] dark:text-[#D4AF37] font-semibold">
                  Ticket Checkout
                </p>
                <h3 className="font-serif text-xl font-bold mt-0.5">{selectedEvent.title}</h3>
                <p className="text-xs text-neutral-500 mt-1">
                  {formatDisplayDate(selectedEvent.date)} • {selectedEvent.time} • {selectedEvent.venue}
                </p>
              </div>
              <button
                onClick={() => setSelectedEvent(null)}
                className="p-1.5 rounded-full hover:bg-neutral-200 dark:hover:bg-neutral-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {!settings.payFastEnabled ? (
              <div className="mt-5 space-y-4">
                <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-sm">
                  <AlertCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-amber-600 dark:text-amber-400">
                      Online Payment Setup in Progress
                    </p>
                    <p className="text-neutral-600 dark:text-neutral-300 mt-1">
                      Automated PayFast card checkout is currently being finalized. Please complete
                      your ticket payment via <strong>EcoCash</strong> using the details below:
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-[#D4AF37]/30 bg-[#D4AF37]/5 space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-neutral-500">Amount</span>
                    <span className="font-bold text-[#B59024] dark:text-[#F3D27A]">
                      {selectedEvent.price}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-neutral-500">EcoCash Name</span>
                    <span className="font-semibold">{settings.ecoCashName}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-neutral-500">EcoCash Number</span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold">{settings.ecoCashNumber}</span>
                      <button
                        onClick={handleCopyNumber}
                        className="p-1 rounded hover:bg-[#D4AF37]/20 transition"
                        title="Copy EcoCash number"
                      >
                        {copied ? (
                          <Check className="w-4 h-4 text-emerald-500" />
                        ) : (
                          <Copy className="w-4 h-4 text-[#D4AF37]" />
                        )}
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-neutral-500">Reference</span>
                    <span className="font-medium text-xs">{selectedEvent.title.slice(0, 18)}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-5 text-sm text-neutral-600 dark:text-neutral-300">
                PayFast gateway is enabled. Connect your serverless signing endpoint to redirect.
              </div>
            )}

            <button
              onClick={() => setSelectedEvent(null)}
              className="mt-6 w-full py-2.5 rounded-full border border-[#D4AF37]/40 hover:bg-[#D4AF37]/10 font-medium text-sm transition"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
