import { db } from "../database/db";
import { habitEntrySchema, habitSchema, type Habit, type HabitEntry } from "../domain/schemas";
import { decryptPrivateValue, encryptPrivateValue } from "./security";

export type HabitChanges = Pick<Habit, "name" | "weekdays"> & Partial<Pick<Habit, "pausedUntil">>;

export async function createHabit(name: string, weekdays: number[], pausedUntil?: string): Promise<Habit> {
  const now = new Date().toISOString();
  const habit = habitSchema.parse({ id: crypto.randomUUID(), name, weekdays, pausedUntil: pausedUntil || undefined, createdAt: now, updatedAt: now });
  await db.habits.add(habit);
  return habit;
}
export async function updateHabit(habit: Habit, changes: HabitChanges): Promise<void> {
  await db.habits.put(habitSchema.parse({ ...habit, ...changes, updatedAt: new Date().toISOString() }));
}
export async function deleteHabit(habit: Habit): Promise<void> {
  const now = new Date().toISOString();
  await db.habits.put(habitSchema.parse({ ...habit, deletedAt: now, updatedAt: now }));
}
export async function archiveHabit(habit: Habit): Promise<void> {
  const now = new Date().toISOString();
  await db.habits.put(habitSchema.parse({ ...habit, archivedAt: now, updatedAt: now }));
}
export async function toggleHabitEntry(habitId: string, date: string): Promise<void> {
  await db.transaction("rw", db.habitEntries, async () => {
    const existing = await db.habitEntries.where("[habitId+date]").equals([habitId, date]).first();
    const now = new Date().toISOString();
    if (existing) {
      await db.habitEntries.put(habitEntrySchema.parse({ ...existing, completed: !existing.completed, updatedAt: now }));
      return;
    }
    await db.habitEntries.add(habitEntrySchema.parse({ id: crypto.randomUUID(), habitId, date, completed: true, createdAt: now, updatedAt: now }));
  });
}
export async function saveHabitReflection(habitId: string, date: string, reflection: string): Promise<void> {
  const existing = await db.habitEntries.where("[habitId+date]").equals([habitId, date]).first();
  const now = new Date().toISOString();
  const entry = habitEntrySchema.parse({
    id: existing?.id ?? crypto.randomUUID(), habitId, date, completed: existing?.completed ?? false,
    reflection: await encryptPrivateValue(reflection.trim() || undefined), createdAt: existing?.createdAt ?? now, updatedAt: now
  });
  await db.habitEntries.put(entry);
}

export async function listHabitEntries(): Promise<HabitEntry[]> {
  const entries = await db.habitEntries.toArray();
  return Promise.all(entries.map(async (entry) => habitEntrySchema.parse({
    ...entry, reflection: await decryptPrivateValue(entry.reflection)
  })));
}

export async function restoreHabit(habit: Habit): Promise<void> {
  const { deletedAt: _deletedAt, ...rest } = habit;
  await db.habits.put(habitSchema.parse({ ...rest, updatedAt: new Date().toISOString() }));
}

export async function unarchiveHabit(habit: Habit): Promise<void> {
  const { archivedAt: _archivedAt, ...rest } = habit;
  await db.habits.put(habitSchema.parse({ ...rest, updatedAt: new Date().toISOString() }));
}
