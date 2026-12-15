import { db } from "../database/db";
import { taskSchema, type Task } from "../domain/schemas";

export async function createTask(title: string): Promise<Task> {
  const now = new Date().toISOString();
  const task = taskSchema.parse({
    id: crypto.randomUUID(),
    title,
    priority: "medium",
    completed: false,
    createdAt: now,
    updatedAt: now
  });
  await db.tasks.add(task);
  return task;
}

export async function toggleTask(task: Task): Promise<void> {
  await db.tasks.put(taskSchema.parse({
    ...task,
    completed: !task.completed,
    updatedAt: new Date().toISOString()
  }));
}
