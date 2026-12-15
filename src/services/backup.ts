import { db } from "../database/db";
import { backupSchema, type Backup } from "../domain/schemas";

const MAX_BACKUP_BYTES = 10 * 1024 * 1024;

export async function createBackup(): Promise<Backup> {
  const [tasks, habits, habitEntries, events, notes, journalEntries, goals, projects, taskTemplates] = await Promise.all([
    db.tasks.toArray(), db.habits.toArray(), db.habitEntries.toArray(), db.events.toArray(),
    db.notes.toArray(), db.journalEntries.toArray(), db.goals.toArray(), db.projects.toArray(), db.taskTemplates.toArray()
  ]);
  return backupSchema.parse({
    app: "LifeOS",
    schemaVersion: 7,
    exportedAt: new Date().toISOString(),
    data: { tasks, habits, habitEntries, events, notes, journalEntries, goals, projects, taskTemplates }
  });
}

export async function downloadBackup(): Promise<void> {
  const backup = await createBackup();
  const fileName = "lifeos-respaldo-" + new Date().toISOString().slice(0, 10) + ".json";
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
  const file = new File([blob], fileName, { type: "application/json" });

  if (navigator.share && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: "Respaldo de LifeOS" });
      return;
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
    }
  }

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export async function restoreBackup(file: File): Promise<void> {
  if (file.size > MAX_BACKUP_BYTES) {
    throw new Error("El archivo supera el máximo permitido de 10 MB.");
  }
  if (!file.name.toLocaleLowerCase("es").endsWith(".json") &&
      file.type !== "application/json") {
    throw new Error("Selecciona un archivo JSON de LifeOS.");
  }

  let raw: unknown;
  try {
    raw = JSON.parse(await file.text());
  } catch {
    throw new Error("El archivo no contiene JSON válido.");
  }

  const backup = backupSchema.parse(raw);
  const events = backup.data.events ?? [];
  const notes = backup.data.notes ?? [];
  const journalEntries = backup.data.journalEntries ?? [];
  const goals = backup.data.goals ?? [];
  const projects = backup.data.projects ?? [];
  const taskTemplates = backup.data.taskTemplates ?? [];

  await db.transaction("rw", [db.tasks, db.habits, db.habitEntries, db.events, db.notes, db.journalEntries, db.goals, db.projects, db.taskTemplates], async () => {
    await db.tasks.clear();
    await db.habits.clear();
    await db.habitEntries.clear();
    await db.events.clear();
    await db.notes.clear();
    await db.journalEntries.clear();
    await db.goals.clear();
    await db.projects.clear();
    await db.taskTemplates.clear();
    await db.tasks.bulkPut(backup.data.tasks);
    await db.habits.bulkPut(backup.data.habits);
    await db.habitEntries.bulkPut(backup.data.habitEntries);
    await db.events.bulkPut(events);
    await db.notes.bulkPut(notes);
    await db.journalEntries.bulkPut(journalEntries);
    await db.goals.bulkPut(goals);
    await db.projects.bulkPut(projects);
    await db.taskTemplates.bulkPut(taskTemplates);
  });
}
