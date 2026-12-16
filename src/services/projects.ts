import { db } from "../database/db";
import { goalSchema, projectSchema, type Goal, type Project, type Task } from "../domain/schemas";

export type ProjectSummary = { project: Project; totalTasks: number; completedTasks: number; progress: number };

export async function createGoal(title: string, description: string, targetDate?: string): Promise<Goal> {
  const now = new Date().toISOString();
  const goal = goalSchema.parse({ id: crypto.randomUUID(), title, description: description || undefined, targetDate: targetDate || undefined, createdAt: now, updatedAt: now });
  await db.goals.add(goal);
  return goal;
}
export async function updateGoal(goal: Goal, changes: Pick<Goal, "title" | "description" | "targetDate">): Promise<void> {
  await db.goals.put(goalSchema.parse({ ...goal, ...changes, updatedAt: new Date().toISOString() }));
}
export async function deleteGoal(goal: Goal): Promise<void> {
  const now = new Date().toISOString();
  await db.goals.put(goalSchema.parse({ ...goal, deletedAt: now, updatedAt: now }));
}
export async function restoreGoal(goal: Goal): Promise<void> {
  const { deletedAt: _deletedAt, ...rest } = goal;
  await db.goals.put(goalSchema.parse({ ...rest, updatedAt: new Date().toISOString() }));
}
export async function createProject(title: string, description: string, goalId?: string): Promise<Project> {
  if (goalId) {
    const goal = await db.goals.get(goalId);
    if (!goal || goal.deletedAt) throw new Error("El objetivo seleccionado no existe o está eliminado.");
  }
  const now = new Date().toISOString();
  const project = projectSchema.parse({ id: crypto.randomUUID(), title, description: description || undefined, goalId: goalId || undefined, createdAt: now, updatedAt: now });
  await db.projects.add(project);
  return project;
}
export async function updateProject(project: Project, changes: Pick<Project, "title" | "description" | "goalId">): Promise<void> {
  if (changes.goalId) {
    const goal = await db.goals.get(changes.goalId);
    if (!goal || goal.deletedAt) throw new Error("El objetivo seleccionado no existe o está eliminado.");
  }
  await db.projects.put(projectSchema.parse({ ...project, ...changes, updatedAt: new Date().toISOString() }));
}
export async function deleteProject(project: Project): Promise<void> {
  const now = new Date().toISOString();
  await db.projects.put(projectSchema.parse({ ...project, deletedAt: now, updatedAt: now }));
}
export async function restoreProject(project: Project): Promise<void> {
  const { deletedAt: _deletedAt, ...rest } = project;
  await db.projects.put(projectSchema.parse({ ...rest, updatedAt: new Date().toISOString() }));
}
export async function listProjectSummaries(): Promise<ProjectSummary[]> {
  const [projects, tasks] = await Promise.all([db.projects.toArray(), db.tasks.toArray()]);
  return projects.filter((project) => !project.deletedAt && !project.archivedAt).map((project) => {
    const linked: Task[] = tasks.filter((task) => task.projectId === project.id && !task.deletedAt && !task.archivedAt);
    const completedTasks = linked.filter((task) => task.completed).length;
    return { project, totalTasks: linked.length, completedTasks, progress: linked.length ? Math.round(completedTasks / linked.length * 100) : 0 };
  }).sort((a, b) => b.project.updatedAt.localeCompare(a.project.updatedAt));
}
export async function listGoals(): Promise<Goal[]> {
  return db.goals.filter((goal) => !goal.deletedAt).toArray();
}
