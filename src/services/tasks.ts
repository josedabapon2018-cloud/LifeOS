import { db } from "../database/db";
import { taskSchema, type Task } from "../domain/schemas";

export type TaskChanges = Partial<Pick<Task, "title" | "priority" | "dueDate" | "parentId" | "projectId" | "dependsOn" | "tags" | "favorite">> & Pick<Task, "title" | "priority">;

export async function createTask(title: string, options: {
  dueDate?: string; priority?: Task["priority"]; parentId?: string; projectId?: string; dependsOn?: string[]; tags?: string[];
} = {}): Promise<Task> {
  const now = new Date().toISOString();
  if (options.parentId) {
    const parent = await db.tasks.get(options.parentId);
    if (!parent || parent.deletedAt || parent.archivedAt) throw new Error("La tarea padre no está disponible.");
  }
  if (options.projectId && !(await db.projects.get(options.projectId))) throw new Error("El proyecto no existe.");
  const task = taskSchema.parse({
    id: crypto.randomUUID(), title, dueDate: options.dueDate, priority: options.priority ?? "medium",
    parentId: options.parentId, projectId: options.projectId, dependsOn: options.dependsOn ?? [], tags: options.tags ?? [],
    favorite: false, completed: false, createdAt: now, updatedAt: now
  });
  await assertValidRelations(task);
  await db.tasks.add(task);
  return task;
}

async function assertValidRelations(candidate: Task): Promise<void> {
  if (candidate.parentId === candidate.id) throw new Error("Una tarea no puede ser subtarea de sí misma.");
  const all = await db.tasks.toArray();
  const byId = new Map(all.map((task) => [task.id, task]));
  if (candidate.parentId) {
    let parent = byId.get(candidate.parentId);
    const seen = new Set<string>([candidate.id]);
    while (parent) {
      if (seen.has(parent.id)) throw new Error("La jerarquía de subtareas no puede tener ciclos.");
      seen.add(parent.id);
      parent = parent.parentId ? byId.get(parent.parentId) : undefined;
    }
  }
  for (const dependency of candidate.dependsOn) {
    const required = byId.get(dependency);
    if (dependency === candidate.id || !required || required.deletedAt || required.archivedAt) throw new Error("Selecciona dependencias activas y distintas de esta tarea.");
    const pending = [dependency];
    const seen = new Set<string>();
    while (pending.length) {
      const current = pending.pop()!;
      if (current === candidate.id) throw new Error("Las dependencias no pueden formar un ciclo.");
      if (seen.has(current)) continue;
      seen.add(current);
      pending.push(...(byId.get(current)?.dependsOn ?? []));
    }
  }
}

export async function updateTask(task: Task, changes: TaskChanges): Promise<void> {
  const updated = taskSchema.parse({ ...task, ...changes, updatedAt: new Date().toISOString() });
  if (updated.projectId && !(await db.projects.get(updated.projectId))) throw new Error("El proyecto no existe.");
  await assertValidRelations(updated);
  await db.tasks.put(updated);
}

export async function toggleTask(task: Task): Promise<void> {
  if (!task.completed) {
    const dependencies = await Promise.all(task.dependsOn.map((id) => db.tasks.get(id)));
    if (dependencies.some((dependency) => !dependency?.completed)) throw new Error("Primero completa las tareas de las que depende esta.");
  }
  await db.tasks.put(taskSchema.parse({ ...task, completed: !task.completed, updatedAt: new Date().toISOString() }));
}

export async function deleteTask(task: Task): Promise<void> {
  const now = new Date().toISOString();
  await db.tasks.put(taskSchema.parse({ ...task, deletedAt: now, updatedAt: now }));
}
export async function restoreTask(task: Task): Promise<void> {
  const { deletedAt: _deletedAt, ...rest } = task;
  await db.tasks.put(taskSchema.parse({ ...rest, updatedAt: new Date().toISOString() }));
}
export async function archiveTask(task: Task): Promise<void> {
  const now = new Date().toISOString();
  await db.tasks.put(taskSchema.parse({ ...task, archivedAt: now, updatedAt: now }));
}
export async function unarchiveTask(task: Task): Promise<void> {
  const { archivedAt: _archivedAt, ...rest } = task;
  await db.tasks.put(taskSchema.parse({ ...rest, updatedAt: new Date().toISOString() }));
}
export async function toggleFavoriteTask(task: Task): Promise<void> {
  await db.tasks.put(taskSchema.parse({ ...task, favorite: !task.favorite, updatedAt: new Date().toISOString() }));
}
export async function listDeletedTasks(): Promise<Task[]> {
  const cutoff = Date.now() - 30 * 24 * 60 * 60 * 1000;
  const items = await db.tasks.filter((task) => Boolean(task.deletedAt)).toArray();
  return items.filter((task) => Date.parse(task.deletedAt!) >= cutoff).sort((a,b) => b.deletedAt!.localeCompare(a.deletedAt!));
}
export async function purgeExpiredTasks(): Promise<number> {
  const cutoff = Date.now() - 30 * 24 * 60 * 60 * 1000;
  const expired = await db.tasks.filter((task) => Boolean(task.deletedAt) && Date.parse(task.deletedAt!) < cutoff).primaryKeys();
  if (!expired.length) return 0;
  const expiredIds = new Set(expired.map(String));
  await db.transaction("rw", db.tasks, async () => {
    const remaining = await db.tasks.toArray();
    const detached = remaining.filter((task) => !expiredIds.has(task.id) &&
      ((task.parentId && expiredIds.has(task.parentId)) || task.dependsOn.some((id) => expiredIds.has(id))));
    for (const task of detached) {
      const { parentId: _parentId, ...withoutParent } = task;
      await db.tasks.put(taskSchema.parse({
        ...withoutParent,
        parentId: task.parentId && !expiredIds.has(task.parentId) ? task.parentId : undefined,
        dependsOn: task.dependsOn.filter((id) => !expiredIds.has(id)),
        updatedAt: new Date().toISOString()
      }));
    }
    await db.tasks.bulkDelete(expired);
  });
  return expired.length;
}
