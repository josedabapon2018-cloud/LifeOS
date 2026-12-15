import Dexie, { type EntityTable } from "dexie";
import type { CalendarEvent, Goal, Habit, HabitEntry, JournalEntry, Note, Project, Task, TaskTemplate } from "../domain/schemas";

export const DATABASE_NAME = "lifeos-local";
export const DATABASE_VERSION = 7;

class LifeOSDatabase extends Dexie {
  tasks!: EntityTable<Task, "id">;
  habits!: EntityTable<Habit, "id">;
  habitEntries!: EntityTable<HabitEntry, "id">;
  events!: EntityTable<CalendarEvent, "id">;
  notes!: EntityTable<Note, "id">;
  journalEntries!: EntityTable<JournalEntry, "id">;
  goals!: EntityTable<Goal, "id">;
  projects!: EntityTable<Project, "id">;
  taskTemplates!: EntityTable<TaskTemplate, "id">;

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
    this.version(5).stores({
      tasks: "id, dueDate, completed, updatedAt, deletedAt, archivedAt, favorite, parentId, projectId, *tags",
      habits: "id, name, updatedAt, deletedAt",
      habitEntries: "id, [habitId+date], habitId, date, updatedAt",
      events: "id, startDate, updatedAt, deletedAt",
      notes: "id, title, favorite, updatedAt, archivedAt, deletedAt",
      journalEntries: "id, &date, updatedAt",
      goals: "id, title, targetDate, updatedAt, deletedAt",
      projects: "id, title, goalId, updatedAt, archivedAt, deletedAt"
    });
    this.version(7).stores({
      tasks: "id, dueDate, completed, updatedAt, deletedAt, archivedAt, favorite, parentId, projectId, *tags",
      habits: "id, name, updatedAt, deletedAt, archivedAt, pausedUntil",
      habitEntries: "id, [habitId+date], habitId, date, updatedAt",
      events: "id, startDate, updatedAt, deletedAt",
      notes: "id, title, favorite, updatedAt, archivedAt, deletedAt",
      journalEntries: "id, &date, updatedAt",
      goals: "id, title, targetDate, updatedAt, deletedAt",
      projects: "id, title, goalId, updatedAt, archivedAt, deletedAt",
      taskTemplates: "id, name, updatedAt"
    });
    this.version(6).stores({
      tasks: "id, dueDate, completed, updatedAt, deletedAt, archivedAt, favorite, parentId, projectId, *tags",
      habits: "id, name, updatedAt, deletedAt, archivedAt, pausedUntil",
      habitEntries: "id, [habitId+date], habitId, date, updatedAt",
      events: "id, startDate, updatedAt, deletedAt",
      notes: "id, title, favorite, updatedAt, archivedAt, deletedAt",
      journalEntries: "id, &date, updatedAt",
      goals: "id, title, targetDate, updatedAt, deletedAt",
      projects: "id, title, goalId, updatedAt, archivedAt, deletedAt"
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
