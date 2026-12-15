import { db } from "../database/db";
import { backupSchema, type Backup } from "../domain/schemas";

export async function createBackup(): Promise<Backup> {
  const [tasks, habits, habitEntries] = await Promise.all([
    db.tasks.toArray(), db.habits.toArray(), db.habitEntries.toArray()
  ]);
  return backupSchema.parse({
    app: "LifeOS",
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    data: { tasks, habits, habitEntries }
  });
}

export async function downloadBackup(): Promise<void> {
  const backup = await createBackup();
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "lifeos-respaldo-" + new Date().toISOString().slice(0, 10) + ".json";
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function restoreBackup(file: File): Promise<void> {
  const raw: unknown = JSON.parse(await file.text());
  const backup = backupSchema.parse(raw);
  if (backup.schemaVersion !== 1) throw new Error("Versión de respaldo incompatible.");

  await db.transaction("rw", db.tasks, db.habits, db.habitEntries, async () => {
    await Promise.all([db.tasks.clear(), db.habits.clear(), db.habitEntries.clear()]);
    await Promise.all([
      db.tasks.bulkPut(backup.data.tasks),
      db.habits.bulkPut(backup.data.habits),
      db.habitEntries.bulkPut(backup.data.habitEntries)
    ]);
  });
}
