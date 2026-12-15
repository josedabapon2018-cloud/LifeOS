import { db } from "../database/db";
import { journalEntrySchema,type JournalEntry } from "../domain/schemas";
export async function saveJournalEntry(date:string,title:string,content:string):Promise<JournalEntry>{
 const existing=await db.journalEntries.where("date").equals(date).first();const now=new Date().toISOString();
 const entry=journalEntrySchema.parse({id:existing?.id??crypto.randomUUID(),date,title:title.trim()||undefined,content,createdAt:existing?.createdAt??now,updatedAt:now});
 await db.journalEntries.put(entry);return entry;
}
export async function listJournalEntries():Promise<JournalEntry[]>{return db.journalEntries.orderBy("date").reverse().toArray();}
