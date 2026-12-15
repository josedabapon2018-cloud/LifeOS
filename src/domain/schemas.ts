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
  parentId: z.string().uuid().optional(),
  projectId: z.string().uuid().optional(),
  dependsOn: z.array(z.string().uuid()).max(100).default([]),
  tags: z.array(z.string().trim().min(1).max(32)).max(20).default([]),
  favorite: z.boolean().default(false),
  createdAt: isoDateTime,
  updatedAt: isoDateTime,
  archivedAt: isoDateTime.optional(),
  deletedAt: isoDateTime.optional()
});

export const taskTemplateSchema = z.object({
  id: z.string().uuid(), name: z.string().trim().min(1).max(100),
  title: z.string().trim().min(1).max(160), notes: z.string().max(2000).optional(),
  priority: z.enum(["low","medium","high"]), tags: z.array(z.string().trim().min(1).max(32)).max(20).default([]),
  createdAt: isoDateTime, updatedAt: isoDateTime
});

export const goalSchema = z.object({
  id: z.string().uuid(), title: z.string().trim().min(1).max(160),
  description: z.string().max(2000).optional(), targetDate: localDate.optional(),
  createdAt: isoDateTime, updatedAt: isoDateTime, completedAt: isoDateTime.optional(), deletedAt: isoDateTime.optional()
});
export const projectSchema = z.object({
  id: z.string().uuid(), title: z.string().trim().min(1).max(160),
  description: z.string().max(2000).optional(), goalId: z.string().uuid().optional(),
  createdAt: isoDateTime, updatedAt: isoDateTime, archivedAt: isoDateTime.optional(), deletedAt: isoDateTime.optional()
});

export const habitSchema = z.object({
  id: z.string().uuid(),
  name: z.string().trim().min(1).max(100),
  weekdays: z.array(z.number().int().min(0).max(6)).min(1).max(7)
    .refine((days) => new Set(days).size === days.length, "No repitas días de la semana."),
  pausedUntil: localDate.optional(),
  archivedAt: isoDateTime.optional(),
  createdAt: isoDateTime,
  updatedAt: isoDateTime,
  deletedAt: isoDateTime.optional()
});

export const habitEntrySchema = z.object({
  id: z.string().uuid(),
  habitId: z.string().uuid(),
  date: localDate,
  completed: z.boolean(),
  reflection: z.string().max(4000).optional(),
  createdAt: isoDateTime,
  updatedAt: isoDateTime
});

export const noteSchema = z.object({
  id: z.string().uuid(), title: z.string().trim().min(1).max(1000),
  content: z.string().max(30000), tags: z.array(z.string().trim().min(1).max(32)).max(20).default([]),
  favorite: z.boolean().default(false), createdAt: isoDateTime, updatedAt: isoDateTime,
  archivedAt: isoDateTime.optional(), deletedAt: isoDateTime.optional()
});
export const journalEntrySchema = z.object({
  id: z.string().uuid(), date: localDate, title: z.string().max(1000).optional(),
  content: z.string().max(30000), createdAt: isoDateTime, updatedAt: isoDateTime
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
  journalEntries: z.array(journalEntrySchema).max(10000).default([]),
  goals: z.array(goalSchema).max(2000).default([]),
  projects: z.array(projectSchema).max(5000).default([]),
  taskTemplates: z.array(taskTemplateSchema).max(2000).default([])
});

export const backupSchema = z.object({
  app: z.literal("LifeOS"),
  schemaVersion: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5), z.literal(6), z.literal(7)]),
  exportedAt: isoDateTime,
  data: backupDataSchema
}).superRefine((backup, context) => {
  const collections = [
    ["tasks", backup.data.tasks],
    ["habits", backup.data.habits],
    ["habitEntries", backup.data.habitEntries],
    ["events", backup.data.events], ["notes", backup.data.notes], ["journalEntries", backup.data.journalEntries],
    ["goals", backup.data.goals], ["projects", backup.data.projects], ["taskTemplates", backup.data.taskTemplates]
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

  const goalIds = new Set(backup.data.goals.map((goal) => goal.id));
  const projectIds = new Set(backup.data.projects.map((project) => project.id));
  backup.data.projects.forEach((project, index) => {
    if (project.goalId && !goalIds.has(project.goalId)) context.addIssue({ code: "custom", path: ["data", "projects", index, "goalId"], message: "El proyecto apunta a un objetivo inexistente." });
  });
  backup.data.tasks.forEach((task, index) => {
    if (task.projectId && !projectIds.has(task.projectId)) context.addIssue({ code: "custom", path: ["data", "tasks", index, "projectId"], message: "La tarea apunta a un proyecto inexistente." });
  });

  const taskIds = new Set(backup.data.tasks.map((task) => task.id));
  const taskMap = new Map(backup.data.tasks.map((task) => [task.id, task]));
  backup.data.tasks.forEach((task, index) => {
    if (task.parentId && (!taskIds.has(task.parentId) || task.parentId === task.id)) {
      context.addIssue({ code: "custom", path: ["data", "tasks", index, "parentId"], message: "La tarea padre no es válida." });
    }
    if (new Set(task.dependsOn).size !== task.dependsOn.length || task.dependsOn.includes(task.id) || task.dependsOn.some((id) => !taskIds.has(id))) {
      context.addIssue({ code: "custom", path: ["data", "tasks", index, "dependsOn"], message: "Las dependencias deben ser tareas existentes y distintas." });
    }
  });
  const visit = (id: string, target: string, seen: Set<string>): boolean => {
    if (id === target) return true;
    if (seen.has(id)) return false;
    seen.add(id);
    return (taskMap.get(id)?.dependsOn ?? []).some((dependency) => visit(dependency, target, seen));
  };
  backup.data.tasks.forEach((task, index) => {
    if (task.dependsOn.some((dependency) => visit(dependency, task.id, new Set()))) {
      context.addIssue({ code: "custom", path: ["data", "tasks", index, "dependsOn"], message: "El respaldo contiene dependencias circulares." });
    }
  });
  backup.data.tasks.forEach((task, index) => {
    let parent = task.parentId ? taskMap.get(task.parentId) : undefined;
    const seen = new Set<string>([task.id]);
    while (parent) {
      if (seen.has(parent.id)) {
        context.addIssue({ code: "custom", path: ["data", "tasks", index, "parentId"], message: "El respaldo contiene una jerarquía circular de subtareas." });
        break;
      }
      seen.add(parent.id);
      parent = parent.parentId ? taskMap.get(parent.parentId) : undefined;
    }
  });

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
export type Goal = z.infer<typeof goalSchema>;
export type Project = z.infer<typeof projectSchema>;
export type TaskTemplate = z.infer<typeof taskTemplateSchema>;
export type Backup = z.infer<typeof backupSchema>;
