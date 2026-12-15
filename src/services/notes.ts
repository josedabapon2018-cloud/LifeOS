import { db } from "../database/db";
import { noteSchema, type Note } from "../domain/schemas";
export async function createNote(title:string,content:string,tags:string[]=[]):Promise<Note>{
 const now=new Date().toISOString();const note=noteSchema.parse({id:crypto.randomUUID(),title,content,tags,favorite:false,createdAt:now,updatedAt:now});await db.notes.add(note);return note;
}
export async function updateNote(note:Note,changes:Pick<Note,"title"|"content"|"tags"|"favorite">):Promise<void>{await db.notes.put(noteSchema.parse({...note,...changes,updatedAt:new Date().toISOString()}));}
export async function archiveNote(note:Note):Promise<void>{const now=new Date().toISOString();await db.notes.put(noteSchema.parse({...note,archivedAt:now,updatedAt:now}));}
export async function deleteNote(note:Note):Promise<void>{const now=new Date().toISOString();await db.notes.put(noteSchema.parse({...note,deletedAt:now,updatedAt:now}));}
