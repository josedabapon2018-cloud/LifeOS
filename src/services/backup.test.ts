import { describe, expect, it } from "vitest";
import { backupSchema, taskSchema } from "../domain/schemas";

describe("validación de datos de LifeOS", () => {
  it("acepta una tarea válida", () => {
    const now = new Date().toISOString();
    const result = taskSchema.safeParse({
      id: "f3a6bde1-7a3e-4d0a-9a3a-6f55f5c7d4a1",
      title: "Preparar mochila",
      priority: "medium",
      completed: false,
      createdAt: now,
      updatedAt: now
    });
    expect(result.success).toBe(true);
  });

  it("rechaza un título vacío", () => {
    const now = new Date().toISOString();
    const result = taskSchema.safeParse({
      id: "f3a6bde1-7a3e-4d0a-9a3a-6f55f5c7d4a1",
      title: "   ",
      priority: "medium",
      completed: false,
      createdAt: now,
      updatedAt: now
    });
    expect(result.success).toBe(false);
  });

  it("rechaza una versión de esquema no válida", () => {
    const result = backupSchema.safeParse({
      app: "LifeOS",
      schemaVersion: -1,
      exportedAt: new Date().toISOString(),
      data: { tasks: [], habits: [], habitEntries: [] }
    });
    expect(result.success).toBe(false);
  });
});
