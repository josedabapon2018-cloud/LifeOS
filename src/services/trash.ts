import { db } from "../database/db";
import type { CalendarEvent, Habit, Note, Task } from "../domain/schemas";
import { restoreCalendarEvent } from "./calendar";
import { restoreHabit } from "./habits";
import { listNotes, restoreNote } from "./notes";
import { restoreTask, purgeExpiredTasks } from "./tasks";

export type TrashItem = { id: string; type: "task" | "note" | "event" | "habit"; title: string; deletedAt: string };

const RETENTION_MS = 30 * 24 * 60 * 60 * 1000;
function withinRetention(deletedAt?: string): deletedAt is string {
  return Boolean(deletedAt && Date.parse(deletedAt) >= Date.now() - RETENTION_MS);
}
export async function listTrash(): Promise<TrashItem[]> {
  const [tasks,allNotes,events,habits] = await Promise.all([
    db.tasks.filter((item)=>withinRetention(item.deletedAt)).toArray(),
    listNotes(),
    db.events.filter((item)=>withinRetention(item.deletedAt)).toArray(),
    db.habits.filter((item)=>withinRetention(item.deletedAt)).toArray()
  ]);
  const notes=allNotes.filter((item)=>withinRetention(item.deletedAt));
  return [
    ...tasks.map((item:Task)=>({id:item.id,type:"task" as const,title:item.title,deletedAt:item.deletedAt!})),
    ...notes.map((item:Note)=>({id:item.id,type:"note" as const,title:item.title,deletedAt:item.deletedAt!})),
    ...events.map((item:CalendarEvent)=>({id:item.id,type:"event" as const,title:item.title,deletedAt:item.deletedAt!})),
    ...habits.map((item:Habit)=>({id:item.id,type:"habit" as const,title:item.name,deletedAt:item.deletedAt!}))
  ].sort((a,b)=>b.deletedAt.localeCompare(a.deletedAt));
}
export async function restoreTrashItem(item:TrashItem):Promise<void>{
  if(item.type==="task"){const value=await db.tasks.get(item.id);if(value)await restoreTask(value);}
  else if(item.type==="note"){const value=await db.notes.get(item.id);if(value)await restoreNote(value);}
  else if(item.type==="event"){const value=await db.events.get(item.id);if(value)await restoreCalendarEvent(value);}
  else {const value=await db.habits.get(item.id);if(value)await restoreHabit(value);}
}
export async function purgeExpiredTrash():Promise<number>{
  const cutoff=Date.now()-RETENTION_MS;
  const [notes,events,habits]=await Promise.all([
    db.notes.filter((item)=>Boolean(item.deletedAt)&&Date.parse(item.deletedAt!)<cutoff).primaryKeys(),
    db.events.filter((item)=>Boolean(item.deletedAt)&&Date.parse(item.deletedAt!)<cutoff).primaryKeys(),
    db.habits.filter((item)=>Boolean(item.deletedAt)&&Date.parse(item.deletedAt!)<cutoff).toArray()
  ]);
  await db.transaction("rw",[db.notes,db.events,db.habits,db.habitEntries],async()=>{
    await db.notes.bulkDelete(notes);
    await db.events.bulkDelete(events);
    const habitIds=habits.map((item)=>item.id);
    if(habitIds.length){
      const entries=await db.habitEntries.filter((entry)=>habitIds.includes(entry.habitId)).primaryKeys();
      await db.habitEntries.bulkDelete(entries);
      await db.habits.bulkDelete(habitIds);
    }
  });
  const taskCount=await purgeExpiredTasks();
  return notes.length+events.length+habits.length+taskCount;
}
