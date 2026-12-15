import { db } from "../database/db";
import { taskSchema, type Task } from "../domain/schemas";

export type TaskChanges = Pick<Task, "title" | "priority" | "dueDate">;

export async function createTask(
  title: string,
  options: { dueDate?: string; priority?: Task["priority"] } = {}
): Promise<Task> {
  const now = new Date().toISOString();
  const task = taskSchema.parse({
    id: crypto.randomUUID(),
    title,
    dueDate: options.dueDate,
    priority: options.priority ?? "medium",
    completed: false,
    createdAt: now,
    updatedAt: now
  });
  await db.tasks.add(task);
  return task;
}

export async function updateTask(task: Task, changes: TaskChanges): Promise<void> {
  await db.tasks.put(taskSchema.parse({
    ...task,
    ...changes,
    updatedAt: new Date().toISOString()
  }));
}

export async function toggleTask(task: Task): Promise<void> {
  await db.tasks.put(taskSchema.parse({
    ...task,
    completed: !task.completed,
    updatedAt: new Date().toISOString()
  }));
}

export async function deleteTask(task: Task): Promise<void> {
  const now = new Date().toISOString();
  await db.tasks.put(taskSchema.parse({
    ...task,
    deletedAt: now,
    updatedAt: now
  }));
}
