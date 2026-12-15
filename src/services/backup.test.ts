import { describe, expect, it } from "vitest";
import { backupSchema, taskSchema } from "../domain/schemas";

const now = "2026-12-15T12:00:00.000Z";
const validTask = {
  id: "f3a6bde1-7a3e-4d0a-9a3a-6f55f5c7d4a1",
  title: "Preparar mochila",
  priority: "medium" as const,
  completed: false,
  createdAt: now,
  updatedAt: now
};

describe("validación de datos de LifeOS", () => {
  it("acepta una tarea válida", () => {
    expect(taskSchema.safeParse(validTask).success).toBe(true);
  });

  it("rechaza un título vacío", () => {
    expect(taskSchema.safeParse({ ...validTask, title: "   " }).success).toBe(false);
  });

  it("rechaza fechas de calendario imposibles", () => {
    expect(taskSchema.safeParse({ ...validTask, dueDate: "2026-02-30" }).success).toBe(false);
  });

  it("rechaza fechas que no respetan el formato local", () => {
    expect(taskSchema.safeParse({ ...validTask, dueDate: "15-12-2026" }).success).toBe(false);
  });

  it("acepta una fecha límite válida", () => {
    expect(taskSchema.safeParse({ ...validTask, dueDate: "2026-12-31" }).success).toBe(true);
  });

  it("rechaza días duplicados en la frecuencia de un hábito", () => {
    const result = backupSchema.safeParse({
      app: "LifeOS", schemaVersion: 1, exportedAt: now,
      data: { tasks: [], habits: [{
        id: "8d6b2a11-6a9e-4c51-8d9a-c1d4d0b0f001", name: "Leer", weekdays: [1, 1],
        createdAt: now, updatedAt: now
      }], habitEntries: [] }
    });
    expect(result.success).toBe(false);
  });

  it("rechaza una versión de respaldo no válida", () => {
    expect(backupSchema.safeParse({
      app: "LifeOS",
      schemaVersion: -1,
      exportedAt: now,
      data: { tasks: [], habits: [], habitEntries: [] }
    }).success).toBe(false);
  });

  it("rechaza registros de hábitos sin un hábito asociado", () => {
    expect(backupSchema.safeParse({
      app: "LifeOS",
      schemaVersion: 1,
      exportedAt: now,
      data: {
        tasks: [],
        habits: [],
        habitEntries: [{
          id: "8d6b2a11-6a9e-4c51-8d9a-c1d4d0b0f001",
          habitId: "f3a6bde1-7a3e-4d0a-9a3a-6f55f5c7d4a1",
          date: "2026-12-15",
          completed: true,
          createdAt: now,
          updatedAt: now
        }]
      }
    }).success).toBe(false);
  });
});
