import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";
import { db } from "../database/db";
import { createCalendarEvent, deleteCalendarEvent, listCalendarEvents, updateCalendarEvent } from "./calendar";
import { createBackup, restoreBackup } from "./backup";

beforeEach(async () => {
  await db.delete();
  await db.open();
});

describe("agenda local", () => {
  it("crea, ordena, edita y elimina lógicamente eventos", async () => {
    const later = await createCalendarEvent({
      title: "Entrenamiento",
      startDate: "2026-12-20",
      startTime: "18:00",
      recurrence: "weekly"
    });
    const earlier = await createCalendarEvent({
      title: "Reunión",
      startDate: "2026-12-18",
      location: "Biblioteca",
      recurrence: "none"
    });

    expect((await listCalendarEvents()).map((event) => event.id)).toEqual([earlier.id, later.id]);
    const changed = await updateCalendarEvent(earlier, {
      title: "Reunión del curso",
      startDate: "2026-12-19",
      recurrence: "monthly"
    });
    expect(changed.title).toBe("Reunión del curso");
    await deleteCalendarEvent(later);
    expect(await listCalendarEvents()).toHaveLength(1);
    expect(await db.events.get(later.id)).toMatchObject({ deletedAt: expect.any(String) });
  });

  it("rechaza fechas y horas de término anteriores al inicio", async () => {
    await expect(createCalendarEvent({
      title: "Evento inválido",
      startDate: "2026-12-20",
      startTime: "18:00",
      endDate: "2026-12-20",
      endTime: "17:00",
      recurrence: "none"
    })).rejects.toThrow();
  });

  it("incluye eventos en respaldos nuevos y restaura respaldos antiguos sin eventos", async () => {
    await createCalendarEvent({
      title: "Acto",
      startDate: "2026-12-22",
      recurrence: "none"
    });
    const backup = await createBackup();
    expect(backup.schemaVersion).toBe(3);
    expect(backup.data.events).toHaveLength(1);

    const legacy = {
      app: "LifeOS",
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      data: { tasks: [], habits: [], habitEntries: [] }
    };
    const file = new File([JSON.stringify(legacy)], "legacy.json", { type: "application/json" });
    await restoreBackup(file);
    expect(await db.events.count()).toBe(0);
  });

  it("no borra eventos si el respaldo es inválido", async () => {
    await createCalendarEvent({ title: "Conservar", startDate: "2026-12-20", recurrence: "none" });
    const file = new File(['{"app":"LifeOS","schemaVersion":999}'], "invalid.json", { type: "application/json" });
    await expect(restoreBackup(file)).rejects.toThrow();
    expect(await db.events.count()).toBe(1);
  });
});
