import { db } from "../database/db";
import { habitEntrySchema, habitSchema, type Habit } from "../domain/schemas";

export type HabitChanges = Pick<Habit, "name" | "weekdays">;

export async function createHabit(name: string, weekdays: number[]): Promise<Habit> {
  const now = new Date().toISOString();
  const habit = habitSchema.parse({
    id: crypto.randomUUID(),
    name,
    weekdays,
    createdAt: now,
    updatedAt: now
  });
  await db.habits.add(habit);
  return habit;
}

export async function updateHabit(habit: Habit, changes: HabitChanges): Promise<void> {
  await db.habits.put(habitSchema.parse({
    ...habit,
    ...changes,
    updatedAt: new Date().toISOString()
  }));
}

export async function deleteHabit(habit: Habit): Promise<void> {
  const now = new Date().toISOString();
  await db.habits.put(habitSchema.parse({
    ...habit,
    deletedAt: now,
    updatedAt: now
  }));
}

export async function toggleHabitEntry(habitId: string, date: string): Promise<void> {
  await db.transaction("rw", db.habitEntries, async () => {
    const existing = await db.habitEntries
      .where("[habitId+date]")
      .equals([habitId, date])
      .first();
    const now = new Date().toISOString();
    if (existing) {
      await db.habitEntries.put(habitEntrySchema.parse({
        ...existing,
        completed: !existing.completed,
        updatedAt: now
      }));
      return;
    }
    await db.habitEntries.add(habitEntrySchema.parse({
      id: crypto.randomUUID(),
      habitId,
      date,
      completed: true,
      createdAt: now,
      updatedAt: now
    }));
  });
}
