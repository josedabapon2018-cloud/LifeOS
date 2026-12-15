import { db } from "../database/db";
import { goalSchema, projectSchema, type Goal, type Project, type Task } from "../domain/schemas";

export type ProjectSummary = { project: Project; totalTasks: number; completedTasks: number; progress: number };

export async function createGoal(title:string,description:string,targetDate?:string):Promise<Goal>{
 const now=new Date().toISOString();const goal=goalSchema.parse({id:crypto.randomUUID(),title,description:description||undefined,targetDate:targetDate||undefined,createdAt:now,updatedAt:now});await db.goals.add(goal);return goal;
}
export async function createProject(title:string,description:string,goalId?:string):Promise<Project>{
 if(goalId && !(await db.goals.get(goalId)))throw new Error("El objetivo seleccionado no existe.");
 const now=new Date().toISOString();const project=projectSchema.parse({id:crypto.randomUUID(),title,description:description||undefined,goalId:goalId||undefined,createdAt:now,updatedAt:now});await db.projects.add(project);return project;
}
export async function listProjectSummaries():Promise<ProjectSummary[]>{
 const [projects,tasks]=await Promise.all([db.projects.toArray(),db.tasks.toArray()]);
 return projects.filter((p)=>!p.deletedAt&&!p.archivedAt).map((project)=>{
  const linked:Task[]=tasks.filter((task)=>task.projectId===project.id&&!task.deletedAt&&!task.archivedAt);
  const completedTasks=linked.filter((task)=>task.completed).length;
  return {project,totalTasks:linked.length,completedTasks,progress:linked.length?Math.round(completedTasks/linked.length*100):0};
 }).sort((a,b)=>b.project.updatedAt.localeCompare(a.project.updatedAt));
}
export async function listGoals():Promise<Goal[]>{return db.goals.filter((goal)=>!goal.deletedAt).toArray();}
