import { describe, expect, it } from "vitest";
import type { CalendarEvent } from "../domain/schemas";
import { eventOccursOn, nextOccurrenceDate } from "./calendar-dates";

function event(overrides: Partial<CalendarEvent> = {}): CalendarEvent {
  return {
    id: "c2c4f4f4-3f30-4c7b-a3a1-f8e9a1f5d1e0",
    title: "Evento",
    startDate: "2026-12-15",
    recurrence: "none",
    createdAt: "2026-12-01T00:00:00.000Z",
    updatedAt: "2026-12-01T00:00:00.000Z",
    ...overrides
  };
}

describe("ocurrencias de agenda", () => {
  it("encuentra la próxima ocurrencia de un evento semanal ya iniciado", () => {
    const weekly = event({ recurrence: "weekly" });
    expect(nextOccurrenceDate(weekly, "2026-12-16")).toBe("2026-12-22");
  });

  it("no inventa días que no existen en recurrencias mensuales", () => {
    const monthly = event({ startDate: "2026-01-31", recurrence: "monthly" });
    expect(eventOccursOn(monthly, "2026-02-28")).toBe(false);
    expect(nextOccurrenceDate(monthly, "2026-02-01")).toBe("2026-03-31");
  });

  it("respeta la duración de eventos sin repetición", () => {
    const multiDay = event({ endDate: "2026-12-18" });
    expect(eventOccursOn(multiDay, "2026-12-17")).toBe(true);
    expect(eventOccursOn(multiDay, "2026-12-19")).toBe(false);
  });

  it("omite eventos eliminados", () => {
    const deleted = event({ deletedAt: "2026-12-10T00:00:00.000Z" });
    expect(nextOccurrenceDate(deleted, "2026-12-15")).toBeNull();
  });
});