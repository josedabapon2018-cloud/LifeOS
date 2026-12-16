import { afterEach, describe, expect, it } from "vitest";
import "fake-indexeddb/auto";
import Dexie from "dexie";
import { db, DATABASE_NAME, DATABASE_VERSION } from "./db";

const taskId = "f3a6bde1-7a3e-4d0a-9a3a-6f55f5c7d4a1";
const habitId = "8a6bde1f-7a3e-4d0a-9a3a-6f55f5c7d4a1";
const goalId = "9b7cde2f-7a3e-4d0a-9a3a-6f55f5c7d4a1";
const projectId = "ab8cde3f-7a3e-4d0a-9a3a-6f55f5c7d4a1";

async function clearDatabase() {
  db.close();
  await db.delete();
}

afterEach(async () => {
  await clearDatabase();
});

describe("migraciones de IndexedDB", () => {
  it("migra una instalación v1 hasta la versión actual sin perder tareas ni hábitos", async () => {
    await clearDatabase();
    const legacy = new Dexie(DATABASE_NAME);
    legacy.version(1).stores({
      tasks: "id, dueDate, completed, updatedAt, deletedAt",
      habits: "id, name, updatedAt, deletedAt",
      habitEntries: "id, [habitId+date], habitId, date, updatedAt"
    });
    await legacy.open();
    await legacy.table("tasks").add({
      id: taskId, title: "Tarea v1", priority: "medium", completed: false,
      createdAt: "2026-12-01T00:00:00.000Z", updatedAt: "2026-12-01T00:00:00.000Z"
    });
    await legacy.table("habits").add({
      id: habitId, name: "Leer", weekdays: [1, 3, 5],
      createdAt: "2026-12-01T00:00:00.000Z", updatedAt: "2026-12-01T00:00:00.000Z"
    });
    await legacy.table("habitEntries").add({
      id: "bc9def4f-7a3e-4d0a-9a3a-6f55f5c7d4a1", habitId, date: "2026-12-02",
      completed: true, createdAt: "2026-12-02T00:00:00.000Z", updatedAt: "2026-12-02T00:00:00.000Z"
    });
    legacy.close();

    await db.open();
    expect(DATABASE_VERSION).toBe(7);
    expect((await db.tasks.get(taskId))?.tags).toEqual([]);
    expect((await db.tasks.get(taskId))?.dependsOn).toEqual([]);
    expect((await db.tasks.get(taskId))?.favorite).toBe(false);
    expect((await db.habits.get(habitId))?.name).toBe("Leer");
    expect(await db.habitEntries.where("habitId").equals(habitId).count()).toBe(1);
    expect(await db.events.count()).toBe(0);
    expect(await db.notes.count()).toBe(0);
    expect(await db.journalEntries.count()).toBe(0);
    expect(await db.taskTemplates.count()).toBe(0);
  });

  it("migra v3 preservando notas y diario y creando las tablas posteriores", async () => {
    await clearDatabase();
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
    await legacy.table("tasks").add({
      id: taskId, title: "Tarea v3", priority: "high", completed: false,
      createdAt: "2026-12-01T00:00:00.000Z", updatedAt: "2026-12-01T00:00:00.000Z"
    });
    await legacy.table("notes").add({
      id: "bc9def4f-7a3e-4d0a-9a3a-6f55f5c7d4a1", title: "Nota antigua", content: "Contenido",
      tags: [], favorite: false, createdAt: "2026-12-01T00:00:00.000Z", updatedAt: "2026-12-01T00:00:00.000Z"
    });
    await legacy.table("journalEntries").add({
      id: "cd0ef05f-7a3e-4d0a-9a3a-6f55f5c7d4a1", date: "2026-12-01",
      content: "Entrada antigua", createdAt: "2026-12-01T00:00:00.000Z", updatedAt: "2026-12-01T00:00:00.000Z"
    });
    legacy.close();

    await db.open();
    expect((await db.tasks.get(taskId))?.dependsOn).toEqual([]);
    expect((await db.notes.toArray())[0]?.title).toBe("Nota antigua");
    expect((await db.journalEntries.toArray())[0]?.content).toBe("Entrada antigua");
    expect(await db.goals.count()).toBe(0);
    expect(await db.projects.count()).toBe(0);
    expect(await db.taskTemplates.count()).toBe(0);
  });

  it("migra v5 a v7 sin perder objetivos y proyectos y añade plantillas", async () => {
    await clearDatabase();
    const legacy = new Dexie(DATABASE_NAME);
    legacy.version(5).stores({
      tasks: "id, dueDate, completed, updatedAt, deletedAt, archivedAt, favorite, parentId, projectId, *tags",
      habits: "id, name, updatedAt, deletedAt",
      habitEntries: "id, [habitId+date], habitId, date, updatedAt",
      events: "id, startDate, updatedAt, deletedAt",
      notes: "id, title, favorite, updatedAt, archivedAt, deletedAt",
      journalEntries: "id, &date, updatedAt",
      goals: "id, title, targetDate, updatedAt, deletedAt",
      projects: "id, title, goalId, updatedAt, archivedAt, deletedAt"
    });
    await legacy.open();
    await legacy.table("goals").add({
      id: goalId, title: "Meta", createdAt: "2026-12-01T00:00:00.000Z", updatedAt: "2026-12-01T00:00:00.000Z"
    });
    await legacy.table("projects").add({
      id: projectId, title: "Proyecto", goalId, createdAt: "2026-12-01T00:00:00.000Z", updatedAt: "2026-12-01T00:00:00.000Z"
    });
    legacy.close();

    await db.open();
    expect((await db.goals.get(goalId))?.title).toBe("Meta");
    expect((await db.projects.get(projectId))?.goalId).toBe(goalId);
    expect(await db.taskTemplates.count()).toBe(0);
    expect(db.tables.map((table) => table.name)).toContain("taskTemplates");
  });
});
