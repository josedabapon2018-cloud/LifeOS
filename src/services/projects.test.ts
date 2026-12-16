import { beforeEach, describe, expect, it } from "vitest";
import "fake-indexeddb/auto";
import { db } from "../database/db";
import { createTask, toggleTask } from "./tasks";
import { createGoal, createProject, deleteGoal, deleteProject, listProjectSummaries, restoreGoal, restoreProject, updateGoal, updateProject } from "./projects";

beforeEach(async () => { await db.delete(); await db.open(); });
describe("objetivos y proyectos", () => {
  it("vincula proyectos a objetivos y calcula progreso desde tareas", async () => {
    const goal = await createGoal("Aprender programación", "Meta anual", "2027-12-31");
    const project = await createProject("LifeOS", "Construir la app", goal.id);
    const first = await createTask("Diseñar datos", { projectId: project.id });
    await createTask("Crear interfaz", { projectId: project.id });
    await toggleTask(first);
    const [summary] = await listProjectSummaries();
    expect(summary.totalTasks).toBe(2); expect(summary.completedTasks).toBe(1); expect(summary.progress).toBe(50);
  });
  it("rechaza proyectos asociados a objetivos inexistentes", async () => {
    await expect(createProject("Proyecto", "", "f3a6bde1-7a3e-4d0a-9a3a-6f55f5c7d4a1")).rejects.toThrow(/objetivo/i);
  });
  it("permite editar y enviar objetivos/proyectos a papelera para restaurarlos", async () => {
    const goal = await createGoal("Objetivo", "Antes");
    const project = await createProject("Proyecto", "Antes", goal.id);
    await updateGoal(goal, { title: "Objetivo editado", description: "Después", targetDate: "2027-01-01" });
    await updateProject(project, { title: "Proyecto editado", description: "Después", goalId: undefined });
    await deleteGoal((await db.goals.get(goal.id))!);
    await deleteProject((await db.projects.get(project.id))!);
    expect(await listProjectSummaries()).toHaveLength(0);
    await restoreGoal((await db.goals.get(goal.id))!);
    await restoreProject((await db.projects.get(project.id))!);
    expect((await listProjectSummaries())[0].project.title).toBe("Proyecto editado");
  });
});
