import {db} from "../database/db";
import {taskTemplateSchema,type TaskTemplate} from "../domain/schemas";
export async function createTaskTemplate(name:string,title:string,priority:TaskTemplate["priority"],tags:string[],notes?:string):Promise<TaskTemplate>{
 const now=new Date().toISOString();const template=taskTemplateSchema.parse({id:crypto.randomUUID(),name,title,priority,tags,notes:notes||undefined,createdAt:now,updatedAt:now});await db.taskTemplates.add(template);return template;
}
export async function listTaskTemplates():Promise<TaskTemplate[]>{return db.taskTemplates.orderBy("name").toArray();}
export async function deleteTaskTemplate(template:TaskTemplate):Promise<void>{await db.taskTemplates.delete(template.id);}
