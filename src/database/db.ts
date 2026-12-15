import Dexie, { type EntityTable } from "dexie";
import type { Habit, HabitEntry, Task } from "../domain/schemas";

export const DATABASE_NAME = "lifeos-local";
export const DATABASE_VERSION = 1;

class LifeOSDatabase extends Dexie {
  tasks!: EntityTable<Task, "id">;
  habits!: EntityTable<Habit, "id">;
  habitEntries!: EntityTable<HabitEntry, "id">;

  constructor() {
    super(DATABASE_NAME);
    this.version(DATABASE_VERSION).stores({
      tasks: "id, dueDate, completed, updatedAt, deletedAt",
      habits: "id, name, updatedAt, deletedAt",
      habitEntries: "id, [habitId+date], habitId, date, updatedAt"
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
