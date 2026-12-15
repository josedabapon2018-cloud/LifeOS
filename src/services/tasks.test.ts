import {beforeEach,describe,expect,it} from "vitest";
import "fake-indexeddb/auto";
import {db} from "../database/db";
import {archiveTask,createTask,deleteTask,listDeletedTasks,purgeExpiredTasks,restoreTask,toggleTask,updateTask} from "./tasks";
beforeEach(async()=>{await db.delete();await db.open();});
describe("organización avanzada de tareas",()=>{
 it("crea subtareas con etiquetas y dependencias válidas",async()=>{
  const parent=await createTask("Proyecto");
  const prerequisite=await createTask("Preparación");
  const task=await createTask("Entrega",{parentId:parent.id,dependsOn:[prerequisite.id],tags:["estudio","proyecto"]});
  expect(task.parentId).toBe(parent.id);expect(task.tags).toEqual(["estudio","proyecto"]);
 });
 it("rechaza dependencias circulares",async()=>{
  const a=await createTask("A");const b=await createTask("B",{dependsOn:[a.id]});
  await expect(updateTask(a,{title:"A",priority:"medium",dependsOn:[b.id]})).rejects.toThrow(/ciclo/i);
 });
 it("impide completar una tarea mientras sus dependencias sigan pendientes",async()=>{
  const a=await createTask("A");const b=await createTask("B",{dependsOn:[a.id]});
  await expect(toggleTask(b)).rejects.toThrow(/Primero completa/i);
  await toggleTask(a);await toggleTask(b);expect((await db.tasks.get(b.id))?.completed).toBe(true);
 });
 it("archiva y permite recuperar elementos de la papelera",async()=>{
  const task=await createTask("Temporal");await archiveTask(task);
  expect((await db.tasks.get(task.id))?.archivedAt).toBeTruthy();
  const fresh=await db.tasks.get(task.id);await deleteTask(fresh!);
  const deleted=await listDeletedTasks();expect(deleted).toHaveLength(1);
  await restoreTask(deleted[0]);expect((await db.tasks.get(task.id))?.deletedAt).toBeUndefined();
 });
 it("desvincula subtareas y dependencias antes de purgar una tarea",async()=>{
  const parent=await createTask("Padre");const prerequisite=await createTask("Requisito");
  const child=await createTask("Hija",{parentId:parent.id,dependsOn:[prerequisite.id]});
  await db.tasks.update(parent.id,{deletedAt:new Date(Date.now()-31*86400000).toISOString()});
  await db.tasks.update(prerequisite.id,{deletedAt:new Date(Date.now()-31*86400000).toISOString()});
  expect(await purgeExpiredTasks()).toBe(2);
  const saved=await db.tasks.get(child.id);expect(saved?.parentId).toBeUndefined();expect(saved?.dependsOn).toEqual([]);
 });
 it("purga tareas que superaron treinta días en la papelera",async()=>{
  const task=await createTask("Antigua");
  await db.tasks.update(task.id,{deletedAt:new Date(Date.now()-31*86400000).toISOString()});
  expect(await purgeExpiredTasks()).toBe(1);expect(await db.tasks.get(task.id)).toBeUndefined();
 });
});
