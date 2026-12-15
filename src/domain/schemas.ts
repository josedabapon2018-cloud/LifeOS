import { z } from "zod";

const isoDateTime = z.string().min(1);
const localDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Usa el formato YYYY-MM-DD.");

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
  weekdays: z.array(z.number().int().min(0).max(6)).min(1).max(7),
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
    tasks: z.array(taskSchema),
    habits: z.array(habitSchema),
    habitEntries: z.array(habitEntrySchema)
  })
});

export type Task = z.infer<typeof taskSchema>;
export type Habit = z.infer<typeof habitSchema>;
export type HabitEntry = z.infer<typeof habitEntrySchema>;
export type Backup = z.infer<typeof backupSchema>;
