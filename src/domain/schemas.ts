import { z } from "zod";

const isoDateTime = z.iso.datetime({ offset: true });
const localDate = z.string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Usa el formato YYYY-MM-DD.")
  .refine((value) => {
    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    return date.getUTCFullYear() === year &&
      date.getUTCMonth() === month - 1 &&
      date.getUTCDate() === day;
  }, "La fecha no existe.");

export const taskSchema = z.object({
  id: z.string().uuid(),
  title: z.string().trim().min(1).max(160),
  notes: z.string().max(2000).optional(),
  dueDate: localDate.optional(),
  priority: z.enum(["low", "medium", "high"]),
  completed: z.boolean(),
  createdAt: isoDateTime,
  updatedAt: isoDateTime,
  deletedAt: isoDateTime.optional()
});

export const habitSchema = z.object({
  id: z.string().uuid(),
  name: z.string().trim().min(1).max(100),
  weekdays: z.array(z.number().int().min(0).max(6)).min(1).max(7)
    .refine((days) => new Set(days).size === days.length, "No repitas días de la semana."),
  createdAt: isoDateTime,
  updatedAt: isoDateTime,
  deletedAt: isoDateTime.optional()
});

export const habitEntrySchema = z.object({
  id: z.string().uuid(),
  habitId: z.string().uuid(),
  date: localDate,
  completed: z.boolean(),
  createdAt: isoDateTime,
  updatedAt: isoDateTime
});

export const backupSchema = z.object({
  app: z.literal("LifeOS"),
  schemaVersion: z.number().int().positive(),
  exportedAt: isoDateTime,
  data: z.object({
    tasks: z.array(taskSchema).max(10000),
    habits: z.array(habitSchema).max(2000),
    habitEntries: z.array(habitEntrySchema).max(50000)
  })
}).superRefine((backup, context) => {
  const collections = [
    ["tasks", backup.data.tasks],
    ["habits", backup.data.habits],
    ["habitEntries", backup.data.habitEntries]
  ] as const;

  for (const [name, records] of collections) {
    const seen = new Set<string>();
    records.forEach((record, index) => {
      if (seen.has(record.id)) {
        context.addIssue({
          code: "custom",
          path: ["data", name, index, "id"],
          message: "El respaldo contiene identificadores duplicados."
        });
      }
      seen.add(record.id);
    });
  }

  const habitIds = new Set(backup.data.habits.map((habit) => habit.id));
  backup.data.habitEntries.forEach((entry, index) => {
    if (!habitIds.has(entry.habitId)) {
      context.addIssue({
        code: "custom",
        path: ["data", "habitEntries", index, "habitId"],
        message: "El registro apunta a un hábito inexistente."
      });
    }
  });
});

export type Task = z.infer<typeof taskSchema>;
export type Habit = z.infer<typeof habitSchema>;
export type HabitEntry = z.infer<typeof habitEntrySchema>;
export type Backup = z.infer<typeof backupSchema>;
