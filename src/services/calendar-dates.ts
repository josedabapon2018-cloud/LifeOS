import type { CalendarEvent } from "../domain/schemas";

export function eventOccursOn(event: CalendarEvent, date: string): boolean {
  if (event.deletedAt || date < event.startDate) return false;
  if (event.recurrence === "none") {
    return date === event.startDate || Boolean(event.endDate && date <= event.endDate);
  }
  const start = new Date(event.startDate + "T12:00:00");
  const current = new Date(date + "T12:00:00");
  if (event.recurrence === "daily") return true;
  if (event.recurrence === "weekly") return start.getDay() === current.getDay();
  if (event.recurrence === "monthly") return start.getDate() === current.getDate();
  return start.getMonth() === current.getMonth() && start.getDate() === current.getDate();
}

export function nextOccurrenceDate(event: CalendarEvent, fromDate: string): string | null {
  if (event.deletedAt) return null;
  const firstDate = fromDate < event.startDate ? event.startDate : fromDate;
  const cursor = new Date(firstDate + "T12:00:00");
  for (let offset = 0; offset <= 3660; offset += 1) {
    const local = new Date(cursor.getTime() - cursor.getTimezoneOffset() * 60_000);
    const date = local.toISOString().slice(0, 10);
    if (eventOccursOn(event, date)) return date;
    cursor.setDate(cursor.getDate() + 1);
  }
  return null;
}