import { describe, expect, it } from "vitest";
import "fake-indexeddb/auto";
import Dexie from "dexie";
import { db, DATABASE_NAME } from "../database/db";

describe("migración de tareas v3 a v4", () => {
  it("añade valores por defecto sin perder tareas existentes", async () => {
    await db.delete();
    const legacy = new Dexie(DATABASE_NAME);
    legacy.version(3).stores({
      tasks: "id, dueDate, completed, updatedAt, deletedAt",
      habits: "id, name, updatedAt, deletedAt",
      habitEntries: "id, [habitId+date], habitId, date, updatedAt",
      events: "id, startDate, updatedAt, deletedAt",
      notes: "id, title, favorite, updatedAt, archivedAt, deletedAt",
      journalEntries: "id, &date, updatedAt"
    });
    await legacy.open();
    const id = "f3a6bde1-7a3e-4d0a-9a3a-6f55f5c7d4a1";
    await legacy.table("tasks").add({
      id, title: "Tarea antigua", priority: "medium", completed: false,
      createdAt: "2026-12-01T00:00:00.000Z", updatedAt: "2026-12-01T00:00:00.000Z"
    });
    legacy.close();

    await db.open();
    const migrated = await db.tasks.get(id);
    expect(migrated?.title).toBe("Tarea antigua");
    expect(migrated?.tags).toEqual([]);
    expect(migrated?.dependsOn).toEqual([]);
    expect(migrated?.favorite).toBe(false);
    await db.delete();
  });
});
