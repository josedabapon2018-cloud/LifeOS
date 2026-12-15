import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";
import { db } from "../database/db";
import { createBackup, restoreBackup } from "./backup";
import { createHabit, toggleHabitEntry } from "./habits";
import { createTask, deleteTask, toggleTask } from "./tasks";

beforeEach(async () => {
  await db.delete();
  await db.open();
});

describe("servicios con IndexedDB", () => {
  it("crea, completa y elimina lógicamente una tarea", async () => {
    const task = await createTask("Preparar mochila", {
      dueDate: "2026-12-20",
      priority: "high"
    });

    expect(await db.tasks.get(task.id)).toMatchObject({
      title: "Preparar mochila",
      dueDate: "2026-12-20",
      priority: "high",
      completed: false
    });

    await toggleTask(task);
    expect((await db.tasks.get(task.id))?.completed).toBe(true);

    const completedTask = await db.tasks.get(task.id);
    if (!completedTask) throw new Error("La tarea no se guardó.");
    await deleteTask(completedTask);

    const deletedTask = await db.tasks.get(task.id);
    expect(deletedTask?.deletedAt).toBeDefined();
    expect(await db.tasks.count()).toBe(1);
  });

  it("alterna un registro de hábito sin duplicar la fecha", async () => {
    const habit = await createHabit("Leer", [1, 2, 3]);

    await toggleHabitEntry(habit.id, "2026-12-15");
    expect(await db.habitEntries.where("[habitId+date]").equals([habit.id, "2026-12-15"]).count()).toBe(1);
    expect((await db.habitEntries.toArray())[0]?.completed).toBe(true);

    await toggleHabitEntry(habit.id, "2026-12-15");
    expect(await db.habitEntries.where("[habitId+date]").equals([habit.id, "2026-12-15"]).count()).toBe(1);
    expect((await db.habitEntries.toArray())[0]?.completed).toBe(false);
  });

  it("restaura un respaldo válido reemplazando los datos en una transacción", async () => {
    await createTask("Tarea del respaldo");
    const backup = await createBackup();
    await createTask("Tarea que debe reemplazarse");

    const file = new File([JSON.stringify(backup)], "lifeos.json", {
      type: "application/json"
    });
    await restoreBackup(file);

    const tasks = await db.tasks.toArray();
    expect(tasks).toHaveLength(1);
    expect(tasks[0]?.title).toBe("Tarea del respaldo");
  });

  it("no altera los datos cuando el respaldo es inválido", async () => {
    await createTask("Conservar esta tarea");
    const file = new File(['{"app":"LifeOS","schemaVersion":999}'], "invalid.json", {
      type: "application/json"
    });

    await expect(restoreBackup(file)).rejects.toThrow();
    expect(await db.tasks.count()).toBe(1);
    expect((await db.tasks.toArray())[0]?.title).toBe("Conservar esta tarea");
  });
});
