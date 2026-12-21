/**
 * Real-time Firestore service layer.
 *
 * Uses `onSnapshot` listeners so any update made in the Admin Portal (posting an event,
 * locking a date, editing hero copy, or receiving a new booking request) reflects in real time
 * across all connected browser tabs and visitors.
 *
 * When Firebase is not yet configured (`!db`), every function falls back gracefully to
 * browser localStorage so the app stays fully interactive offline.
 */

import {
  collection,
  doc,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  Unsubscribe
} from 'firebase/firestore';
import { db } from './firebase';
import { BookingRequest, BookingStatus, SiteSettings, TicketEvent } from '../types';
import { DEFAULT_EVENTS, DEFAULT_SITE_SETTINGS } from './constants';

const STORAGE_KEYS = {
  bookings: 'ishe_bookings_v1',
  events: 'ishe_events_v1',
  lockedDates: 'ishe_locked_dates_v1',
  settings: 'ishe_settings_v1'
};

// -------------------- Helper: Safe localStorage --------------------
function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

// ===================================================================
// BOOKINGS
// ===================================================================

/** Subscribe to real-time booking requests (ordered newest first). */
export function subscribeBookings(
  onData: (bookings: BookingRequest[]) => void
): Unsubscribe {
  if (!db) {
    onData(readLocal<BookingRequest[]>(STORAGE_KEYS.bookings, []));
    return () => {};
  }

  const q = query(collection(db, 'bookings'), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snapshot) => {
    const items: BookingRequest[] = snapshot.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<BookingRequest, 'id'>)
    }));
    onData(items);
  });
}

/** Submit a new booking request from the public Booking Modal. */
export async function createBooking(
  payload: Omit<BookingRequest, 'id' | 'status' | 'createdAt' | 'isRead'>
): Promise<BookingRequest> {
  const newBookingData = {
    ...payload,
    status: 'pending' as BookingStatus,
    createdAt: new Date().toISOString(),
    isRead: false
  };

  if (!db) {
    const localItem: BookingRequest = {
      id: `bk-${Date.now()}`,
      ...newBookingData
    };
    const existing = readLocal<BookingRequest[]>(STORAGE_KEYS.bookings, []);
    writeLocal(STORAGE_KEYS.bookings, [localItem, ...existing]);
    return localItem;
  }

  const ref = await addDoc(collection(db, 'bookings'), newBookingData);
  return { id: ref.id, ...newBookingData };
}

/** Update booking status (approved / declined / pending) or mark as read. */
export async function updateBookingStatus(
  id: string,
  status: BookingStatus,
  isRead = true
): Promise<void> {
  if (!db) {
    const existing = readLocal<BookingRequest[]>(STORAGE_KEYS.bookings, []);
    const updated = existing.map((b) => (b.id === id ? { ...b, status, isRead } : b));
    writeLocal(STORAGE_KEYS.bookings, updated);
    return;
  }

  await updateDoc(doc(db, 'bookings', id), { status, isRead });
}

/** Mark all unread bookings as read (dismisses admin notification badge). */
export async function markBookingAsRead(id: string): Promise<void> {
  if (!db) {
    const existing = readLocal<BookingRequest[]>(STORAGE_KEYS.bookings, []);
    const updated = existing.map((b) => (b.id === id ? { ...b, isRead: true } : b));
    writeLocal(STORAGE_KEYS.bookings, updated);
    return;
  }

  await updateDoc(doc(db, 'bookings', id), { isRead: true });
}

// ===================================================================
// EVENTS & TICKETS
// ===================================================================

/** Subscribe to real-time ticketed events. */
export function subscribeEvents(onData: (events: TicketEvent[]) => void): Unsubscribe {
  if (!db) {
    onData(readLocal<TicketEvent[]>(STORAGE_KEYS.events, DEFAULT_EVENTS));
    return () => {};
  }

  const q = query(collection(db, 'events'), orderBy('date', 'asc'));
  return onSnapshot(q, (snapshot) => {
    if (snapshot.empty) {
      onData(DEFAULT_EVENTS);
      return;
    }
    const items: TicketEvent[] = snapshot.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<TicketEvent, 'id'>)
    }));
    onData(items);
  });
}

/** Create a new ticketed event from the Admin Portal. */
export async function createEvent(
  payload: Omit<TicketEvent, 'id' | 'createdAt'>
): Promise<TicketEvent> {
  const data = { ...payload, createdAt: new Date().toISOString() };

  if (!db) {
    const localItem: TicketEvent = { id: `evt-${Date.now()}`, ...data };
    const existing = readLocal<TicketEvent[]>(STORAGE_KEYS.events, DEFAULT_EVENTS);
    writeLocal(STORAGE_KEYS.events, [localItem, ...existing]);
    return localItem;
  }

  const ref = await addDoc(collection(db, 'events'), data);
  return { id: ref.id, ...data };
}

/** Delete an event from the Admin Portal. */
export async function deleteEvent(id: string): Promise<void> {
  if (!db) {
    const existing = readLocal<TicketEvent[]>(STORAGE_KEYS.events, DEFAULT_EVENTS);
    writeLocal(
      STORAGE_KEYS.events,
      existing.filter((e) => e.id !== id)
    );
    return;
  }

  await deleteDoc(doc(db, 'events', id));
}

// ===================================================================
// LOCKED DATES
// ===================================================================

/** Subscribe to real-time locked/unavailable booking dates (array of YYYY-MM-DD). */
export function subscribeLockedDates(onData: (dates: string[]) => void): Unsubscribe {
  if (!db) {
    onData(readLocal<string[]>(STORAGE_KEYS.lockedDates, []));
    return () => {};
  }

  return onSnapshot(collection(db, 'locked_dates'), (snapshot) => {
    const dates = snapshot.docs.map((d) => d.id);
    onData(dates);
  });
}

/** Toggle lock status for a specific YYYY-MM-DD date. */
export async function toggleLockedDate(isoDate: string, currentlyLocked: boolean): Promise<void> {
  if (!db) {
    const existing = readLocal<string[]>(STORAGE_KEYS.lockedDates, []);
    const updated = currentlyLocked
      ? existing.filter((d) => d !== isoDate)
      : Array.from(new Set([...existing, isoDate]));
    writeLocal(STORAGE_KEYS.lockedDates, updated);
    return;
  }

  const ref = doc(db, 'locked_dates', isoDate);
  if (currentlyLocked) {
    await deleteDoc(ref);
  } else {
    await setDoc(ref, { lockedAt: new Date().toISOString() });
  }
}

// ===================================================================
// SITE SETTINGS (HERO, FEATURED BANNER, ECOCASH DETAILS)
// ===================================================================

/** Subscribe to real-time main page site settings. */
export function subscribeSiteSettings(
  onData: (settings: SiteSettings) => void
): Unsubscribe {
  if (!db) {
    onData(readLocal<SiteSettings>(STORAGE_KEYS.settings, DEFAULT_SITE_SETTINGS));
    return () => {};
  }

  return onSnapshot(doc(db, 'site_settings', 'main'), (snapshot) => {
    if (!snapshot.exists()) {
      onData(DEFAULT_SITE_SETTINGS);
      return;
    }
    onData({ ...DEFAULT_SITE_SETTINGS, ...(snapshot.data() as Partial<SiteSettings>) });
  });
}

/** Save updated hero text, featured banner, or payment settings. */
export async function saveSiteSettings(settings: SiteSettings): Promise<void> {
  if (!db) {
    writeLocal(STORAGE_KEYS.settings, settings);
    return;
  }

  await setDoc(doc(db, 'site_settings', 'main'), settings, { merge: true });
}
