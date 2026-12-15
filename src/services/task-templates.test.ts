import {beforeEach,describe,expect,it} from "vitest";
import "fake-indexeddb/auto";
import {db} from "../database/db";
import {createTaskTemplate,deleteTaskTemplate,listTaskTemplates} from "./task-templates";
beforeEach(async()=>{await db.delete();await db.open();});
describe("plantillas de tareas",()=>{
 it("guarda, lista y elimina una plantilla",async()=>{
  const template=await createTaskTemplate("Preparar evaluación","Estudiar capítulo 1","high",["estudio"]);
  expect((await listTaskTemplates())[0]).toMatchObject({name:"Preparar evaluación",title:"Estudiar capítulo 1",priority:"high",tags:["estudio"]});
  await deleteTaskTemplate(template);expect(await listTaskTemplates()).toHaveLength(0);
 });
});
