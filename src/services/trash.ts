import { db } from "../database/db";
import type { CalendarEvent, Goal, Habit, Note, Project, Task } from "../domain/schemas";
import { restoreCalendarEvent } from "./calendar";
import { restoreHabit } from "./habits";
import { listNotes, restoreNote } from "./notes";
import { restoreTask, purgeExpiredTasks } from "./tasks";
import { restoreGoal, restoreProject } from "./projects";

export type TrashItem = { id: string; type: "task" | "note" | "event" | "habit" | "goal" | "project"; title: string; deletedAt: string };

const RETENTION_MS = 30 * 24 * 60 * 60 * 1000;
function withinRetention(deletedAt?: string): deletedAt is string {
  return Boolean(deletedAt && Date.parse(deletedAt) >= Date.now() - RETENTION_MS);
}
export async function listTrash(): Promise<TrashItem[]> {
  const [tasks, allNotes, events, habits, goals, projects] = await Promise.all([
    db.tasks.filter((item) => withinRetention(item.deletedAt)).toArray(),
    listNotes(),
    db.events.filter((item) => withinRetention(item.deletedAt)).toArray(),
    db.habits.filter((item) => withinRetention(item.deletedAt)).toArray(),
    db.goals.filter((item) => withinRetention(item.deletedAt)).toArray(),
    db.projects.filter((item) => withinRetention(item.deletedAt)).toArray()
  ]);
  const notes = allNotes.filter((item) => withinRetention(item.deletedAt));
  return [
    ...tasks.map((item: Task) => ({ id: item.id, type: "task" as const, title: item.title, deletedAt: item.deletedAt! })),
    ...notes.map((item: Note) => ({ id: item.id, type: "note" as const, title: item.title, deletedAt: item.deletedAt! })),
    ...events.map((item: CalendarEvent) => ({ id: item.id, type: "event" as const, title: item.title, deletedAt: item.deletedAt! })),
    ...habits.map((item: Habit) => ({ id: item.id, type: "habit" as const, title: item.name, deletedAt: item.deletedAt! })),
    ...goals.map((item: Goal) => ({ id: item.id, type: "goal" as const, title: item.title, deletedAt: item.deletedAt! })),
    ...projects.map((item: Project) => ({ id: item.id, type: "project" as const, title: item.title, deletedAt: item.deletedAt! }))
  ].sort((a, b) => b.deletedAt.localeCompare(a.deletedAt));
}
export async function restoreTrashItem(item: TrashItem): Promise<void> {
  if (item.type === "task") { const value = await db.tasks.get(item.id); if (value) await restoreTask(value); }
  else if (item.type === "note") { const value = await db.notes.get(item.id); if (value) await restoreNote(value); }
  else if (item.type === "event") { const value = await db.events.get(item.id); if (value) await restoreCalendarEvent(value); }
  else if (item.type === "habit") { const value = await db.habits.get(item.id); if (value) await restoreHabit(value); }
  else if (item.type === "goal") { const value = await db.goals.get(item.id); if (value) await restoreGoal(value); }
  else { const value = await db.projects.get(item.id); if (value) await restoreProject(value); }
}
export async function purgeExpiredTrash(): Promise<number> {
  const cutoff = Date.now() - RETENTION_MS;
  const [notes, events, habits, goals, projects] = await Promise.all([
    db.notes.filter((item) => Boolean(item.deletedAt) && Date.parse(item.deletedAt!) < cutoff).primaryKeys(),
    db.events.filter((item) => Boolean(item.deletedAt) && Date.parse(item.deletedAt!) < cutoff).primaryKeys(),
    db.habits.filter((item) => Boolean(item.deletedAt) && Date.parse(item.deletedAt!) < cutoff).toArray(),
    db.goals.filter((item) => Boolean(item.deletedAt) && Date.parse(item.deletedAt!) < cutoff).primaryKeys(),
    db.projects.filter((item) => Boolean(item.deletedAt) && Date.parse(item.deletedAt!) < cutoff).primaryKeys()
  ]);
  const goalIds = new Set(goals.map(String));
  const projectIds = new Set(projects.map(String));
  await db.transaction("rw", [db.notes, db.events, db.habits, db.habitEntries, db.goals, db.projects, db.tasks], async () => {
    await db.notes.bulkDelete(notes);
    await db.events.bulkDelete(events);
    const habitIds = habits.map((item) => item.id);
    if (habitIds.length) {
      const entries = await db.habitEntries.filter((entry) => habitIds.includes(entry.habitId)).primaryKeys();
      await db.habitEntries.bulkDelete(entries);
      await db.habits.bulkDelete(habitIds);
    }
    if (goalIds.size) {
      const linkedProjects = await db.projects.toArray();
      for (const project of linkedProjects.filter((item) => item.goalId && goalIds.has(item.goalId))) {
        const { goalId: _goalId, ...rest } = project;
        await db.projects.put({ ...rest, updatedAt: new Date().toISOString() });
      }
      await db.goals.bulkDelete([...goalIds]);
    }
    if (projectIds.size) {
      const linkedTasks = await db.tasks.toArray();
      for (const task of linkedTasks.filter((item) => item.projectId && projectIds.has(item.projectId))) {
        const { projectId: _projectId, ...rest } = task;
        await db.tasks.put({ ...rest, updatedAt: new Date().toISOString() });
      }
      await db.projects.bulkDelete([...projectIds]);
    }
  });
  const taskCount = await purgeExpiredTasks();
  return notes.length + events.length + habits.length + goals.length + projects.length + taskCount;
}
