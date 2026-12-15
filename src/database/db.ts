import Dexie, { type EntityTable } from "dexie";
import type { CalendarEvent, Habit, HabitEntry, Task } from "../domain/schemas";

export const DATABASE_NAME = "lifeos-local";
export const DATABASE_VERSION = 2;

class LifeOSDatabase extends Dexie {
  tasks!: EntityTable<Task, "id">;
  habits!: EntityTable<Habit, "id">;
  habitEntries!: EntityTable<HabitEntry, "id">;
  events!: EntityTable<CalendarEvent, "id">;

  constructor() {
    super(DATABASE_NAME);
    this.version(1).stores({
      tasks: "id, dueDate, completed, updatedAt, deletedAt",
      habits: "id, name, updatedAt, deletedAt",
      habitEntries: "id, [habitId+date], habitId, date, updatedAt"
    });
    this.version(2).stores({
      tasks: "id, dueDate, completed, updatedAt, deletedAt",
      habits: "id, name, updatedAt, deletedAt",
      habitEntries: "id, [habitId+date], habitId, date, updatedAt",
      events: "id, startDate, updatedAt, deletedAt"
    });
  }
}

export const db = new LifeOSDatabase();

export async function requestPersistentStorage(): Promise<boolean> {
  if (!navigator.storage?.persist) return false;
  try {
    return await navigator.storage.persist();
  } catch {
    return false;
  }
}
