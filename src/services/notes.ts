import { db } from "../database/db";
import { noteSchema, type Note } from "../domain/schemas";
import { decryptPrivateValue, encryptPrivateValue } from "./security";

async function storedNote(note: Note): Promise<Note> {
  return noteSchema.parse({ ...note, title: (await encryptPrivateValue(note.title))!, content: (await encryptPrivateValue(note.content))! });
}
async function readableNote(note: Note): Promise<Note> {
  return noteSchema.parse({ ...note, title: (await decryptPrivateValue(note.title))!, content: (await decryptPrivateValue(note.content))! });
}
export async function createNote(title:string,content:string,tags:string[]=[]):Promise<Note>{
 const now=new Date().toISOString();const note=noteSchema.parse({id:crypto.randomUUID(),title,content,tags,favorite:false,createdAt:now,updatedAt:now});await db.notes.add(await storedNote(note));return note;
}
export async function updateNote(note:Note,changes:Pick<Note,"title"|"content"|"tags"|"favorite">):Promise<void>{
 await db.notes.put(await storedNote(noteSchema.parse({...note,...changes,updatedAt:new Date().toISOString()})));
}
export async function archiveNote(note:Note):Promise<void>{const now=new Date().toISOString();await db.notes.put(await storedNote(noteSchema.parse({...note,archivedAt:now,updatedAt:now})));}
export async function deleteNote(note:Note):Promise<void>{const now=new Date().toISOString();await db.notes.put(await storedNote(noteSchema.parse({...note,deletedAt:now,updatedAt:now})));}
export async function listNotes():Promise<Note[]>{
 const items=await db.notes.toArray();return Promise.all(items.map(readableNote));
}

export async function restoreNote(note: Note): Promise<void> {
  const { deletedAt: _deletedAt, ...rest } = note;
  await db.notes.put(await storedNote(noteSchema.parse({ ...rest, updatedAt: new Date().toISOString() })));
}
export async function unarchiveNote(note: Note): Promise<void> {
  const { archivedAt: _archivedAt, ...rest } = note;
  await db.notes.put(await storedNote(noteSchema.parse({ ...rest, updatedAt: new Date().toISOString() })));
}
export async function listArchivedNotes(): Promise<Note[]> {
  const items = await db.notes.filter((note) => Boolean(note.archivedAt) && !note.deletedAt).toArray();
  return Promise.all(items.map(readableNote));
}
