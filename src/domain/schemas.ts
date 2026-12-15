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

export const noteSchema = z.object({
  id: z.string().uuid(), title: z.string().trim().min(1).max(160),
  content: z.string().max(20000), tags: z.array(z.string().trim().min(1).max(32)).max(20).default([]),
  favorite: z.boolean().default(false), createdAt: isoDateTime, updatedAt: isoDateTime,
  archivedAt: isoDateTime.optional(), deletedAt: isoDateTime.optional()
});
export const journalEntrySchema = z.object({
  id: z.string().uuid(), date: localDate, title: z.string().max(160).optional(),
  content: z.string().max(20000), createdAt: isoDateTime, updatedAt: isoDateTime
});

export const calendarEventSchema = z.object({
  id: z.string().uuid(),
  title: z.string().trim().min(1).max(160),
  startDate: localDate,
  startTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).optional(),
  endDate: localDate.optional(),
  endTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).optional(),
  location: z.string().max(180).optional(),
  description: z.string().max(2000).optional(),
  recurrence: z.enum(["none", "daily", "weekly", "monthly", "yearly"]).default("none"),
  createdAt: isoDateTime,
  updatedAt: isoDateTime,
  deletedAt: isoDateTime.optional()
}).superRefine((event, context) => {
  if (event.endDate && event.endDate < event.startDate) {
    context.addIssue({ code: "custom", path: ["endDate"], message: "El fin no puede ser anterior al inicio." });
  }
  if (event.endDate === event.startDate && event.startTime && event.endTime &&
      event.endTime < event.startTime) {
    context.addIssue({ code: "custom", path: ["endTime"], message: "La hora de fin debe ser posterior al inicio." });
  }
});

const backupDataSchema = z.object({
  tasks: z.array(taskSchema).max(10000),
  habits: z.array(habitSchema).max(2000),
  habitEntries: z.array(habitEntrySchema).max(50000),
  events: z.array(calendarEventSchema).max(20000).default([]),
  notes: z.array(noteSchema).max(20000).default([]),
  journalEntries: z.array(journalEntrySchema).max(10000).default([])
});

export const backupSchema = z.object({
  app: z.literal("LifeOS"),
  schemaVersion: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  exportedAt: isoDateTime,
  data: backupDataSchema
}).superRefine((backup, context) => {
  const collections = [
    ["tasks", backup.data.tasks],
    ["habits", backup.data.habits],
    ["habitEntries", backup.data.habitEntries],
    ["events", backup.data.events], ["notes", backup.data.notes], ["journalEntries", backup.data.journalEntries]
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

  const journalDates = new Set<string>();
  backup.data.journalEntries.forEach((entry, index) => {
    if (journalDates.has(entry.date)) context.addIssue({ code: "custom", path: ["data", "journalEntries", index, "date"], message: "Solo puede existir una entrada por día." });
    journalDates.add(entry.date);
  });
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
export type CalendarEvent = z.infer<typeof calendarEventSchema>;
export type Note = z.infer<typeof noteSchema>;
export type JournalEntry = z.infer<typeof journalEntrySchema>;
export type Backup = z.infer<typeof backupSchema>;
