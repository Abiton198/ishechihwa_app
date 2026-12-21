/**
 * Date formatting and calendar grid utilities for the Booking Modal and Admin Date Locker.
 */

/** Formats a Date object as YYYY-MM-DD in local time. */
export function toISODate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Formats a YYYY-MM-DD string into a human-readable date like "Aug 22, 2026". */
export function formatDisplayDate(isoDate: string): string {
  if (!isoDate) return '';
  const [year, month, day] = isoDate.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}

/** Returns the days to render in a monthly calendar grid, including leading null slots. */
export function getCalendarDays(year: number, monthIndex: number): Array<Date | null> {
  const firstDayOfMonth = new Date(year, monthIndex, 1);
  const lastDayOfMonth = new Date(year, monthIndex + 1, 0);

  const leadingEmptyDays = firstDayOfMonth.getDay(); // 0 = Sunday
  const totalDays = lastDayOfMonth.getDate();

  const days: Array<Date | null> = [];
  for (let i = 0; i < leadingEmptyDays; i++) {
    days.push(null);
  }
  for (let d = 1; d <= totalDays; d++) {
    days.push(new Date(year, monthIndex, d));
  }
  return days;
}

/** Checks if a given YYYY-MM-DD date is strictly before today. */
export function isPastDate(isoDate: string): boolean {
  const todayIso = toISODate(new Date());
  return isoDate < todayIso;
}
