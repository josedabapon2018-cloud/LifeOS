import Dexie, { type EntityTable } from "dexie";
import type { CalendarEvent, Habit, HabitEntry, JournalEntry, Note, Task } from "../domain/schemas";

export const DATABASE_NAME = "lifeos-local";
export const DATABASE_VERSION = 4;

class LifeOSDatabase extends Dexie {
  tasks!: EntityTable<Task, "id">;
  habits!: EntityTable<Habit, "id">;
  habitEntries!: EntityTable<HabitEntry, "id">;
  events!: EntityTable<CalendarEvent, "id">;
  notes!: EntityTable<Note, "id">;
  journalEntries!: EntityTable<JournalEntry, "id">;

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
    this.version(3).stores({
      tasks: "id, dueDate, completed, updatedAt, deletedAt",
      habits: "id, name, updatedAt, deletedAt",
      habitEntries: "id, [habitId+date], habitId, date, updatedAt",
      events: "id, startDate, updatedAt, deletedAt",
      notes: "id, title, favorite, updatedAt, archivedAt, deletedAt",
      journalEntries: "id, &date, updatedAt"
    });
    this.version(4).stores({
      tasks: "id, dueDate, completed, updatedAt, deletedAt, archivedAt, favorite, parentId, *tags",
      habits: "id, name, updatedAt, deletedAt",
      habitEntries: "id, [habitId+date], habitId, date, updatedAt",
      events: "id, startDate, updatedAt, deletedAt",
      notes: "id, title, favorite, updatedAt, archivedAt, deletedAt",
      journalEntries: "id, &date, updatedAt"
    }).upgrade(async (transaction) => {
      await transaction.table("tasks").toCollection().modify((task) => {
        task.dependsOn ??= [];
        task.tags ??= [];
        task.favorite ??= false;
      });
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
