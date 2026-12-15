import { db } from "../database/db";
import { calendarEventSchema, type CalendarEvent } from "../domain/schemas";

export type CalendarEventChanges = Pick<CalendarEvent,
  "title" | "startDate" | "startTime" | "endDate" | "endTime" |
  "location" | "description" | "recurrence"
>;

export async function createCalendarEvent(
  input: Omit<CalendarEvent, "id" | "createdAt" | "updatedAt" | "deletedAt">
): Promise<CalendarEvent> {
  const now = new Date().toISOString();
  const event = calendarEventSchema.parse({
    ...input,
    id: crypto.randomUUID(),
    createdAt: now,
    updatedAt: now
  });
  await db.events.add(event);
  return event;
}

export async function updateCalendarEvent(
  event: CalendarEvent,
  changes: CalendarEventChanges
): Promise<CalendarEvent> {
  const updated = calendarEventSchema.parse({
    ...event,
    ...changes,
    updatedAt: new Date().toISOString()
  });
  await db.events.put(updated);
  return updated;
}

export async function deleteCalendarEvent(event: CalendarEvent): Promise<void> {
  const now = new Date().toISOString();
  await db.events.put(calendarEventSchema.parse({
    ...event,
    deletedAt: now,
    updatedAt: now
  }));
}

export async function listCalendarEvents(): Promise<CalendarEvent[]> {
  const events = await db.events.filter((event) => !event.deletedAt).toArray();
  return events.sort((a, b) =>
    a.startDate.localeCompare(b.startDate) ||
    (a.startTime ?? "").localeCompare(b.startTime ?? "") ||
    a.title.localeCompare(b.title, "es")
  );
}

export async function listEventsForDate(date: string): Promise<CalendarEvent[]> {
  const events = await db.events.where("startDate").equals(date).toArray();
  return events.filter((event) => !event.deletedAt);
}

export async function restoreCalendarEvent(event: CalendarEvent): Promise<void> {
  const { deletedAt: _deletedAt, ...rest } = event;
  await db.events.put(calendarEventSchema.parse({ ...rest, updatedAt: new Date().toISOString() }));
}
