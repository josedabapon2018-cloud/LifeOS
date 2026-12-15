import { db } from "../database/db";
import { journalEntrySchema,type JournalEntry } from "../domain/schemas";
import { decryptPrivateValue, encryptPrivateValue } from "./security";
export async function saveJournalEntry(date:string,title:string,content:string):Promise<JournalEntry>{
 const existing=await db.journalEntries.where("date").equals(date).first();const now=new Date().toISOString();
 const entry=journalEntrySchema.parse({id:existing?.id??crypto.randomUUID(),date,title:title.trim()||undefined,content,createdAt:existing?.createdAt??now,updatedAt:now});
 await db.journalEntries.put({...entry,title:await encryptPrivateValue(entry.title),content:(await encryptPrivateValue(entry.content))!});return entry;
}
export async function listJournalEntries():Promise<JournalEntry[]>{
 const items=await db.journalEntries.orderBy("date").reverse().toArray();
 return Promise.all(items.map(async(entry)=>journalEntrySchema.parse({...entry,title:await decryptPrivateValue(entry.title),content:(await decryptPrivateValue(entry.content))!})));
}
