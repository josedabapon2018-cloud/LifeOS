import {beforeEach,describe,expect,it} from "vitest";
import "fake-indexeddb/auto";
import {db} from "../database/db";
import {createTask,deleteTask} from "./tasks";
import {createNote,deleteNote} from "./notes";
import {createHabit,deleteHabit,toggleHabitEntry} from "./habits";
import {createCalendarEvent,deleteCalendarEvent} from "./calendar";
import {listTrash,purgeExpiredTrash,restoreTrashItem} from "./trash";
beforeEach(async()=>{await db.delete();await db.open();});
describe("papelera unificada de 30 días",()=>{
 it("lista y restaura tareas, notas, eventos y hábitos",async()=>{
  const task=await createTask("Tarea");
  const note=await createNote("Nota","Contenido");
  const habit=await createHabit("Leer",[1,2,3]);
  const event=await createCalendarEvent({title:"Reunión",startDate:"2026-12-16",recurrence:"none"});
  await Promise.all([deleteTask(task),deleteNote(note),deleteHabit(habit),deleteCalendarEvent(event)]);
  const items=await listTrash();expect(items).toHaveLength(4);
  for(const item of items)await restoreTrashItem(item);
  expect(await listTrash()).toHaveLength(0);
  expect((await db.tasks.get(task.id))?.deletedAt).toBeUndefined();
  expect((await db.notes.get(note.id))?.deletedAt).toBeUndefined();
  expect((await db.habits.get(habit.id))?.deletedAt).toBeUndefined();
  expect((await db.events.get(event.id))?.deletedAt).toBeUndefined();
 });
 it("purga registros expirados y su historial de hábitos",async()=>{
  const habit=await createHabit("Antiguo",[1,2,3]);
  await toggleHabitEntry(habit.id,"2026-12-01");
  await db.habits.update(habit.id,{deletedAt:new Date(Date.now()-31*86400000).toISOString()});
  const note=await createNote("Antigua","Texto");
  await db.notes.update(note.id,{deletedAt:new Date(Date.now()-31*86400000).toISOString()});
  const count=await purgeExpiredTrash();
  expect(count).toBeGreaterThanOrEqual(2);
  expect(await db.habits.get(habit.id)).toBeUndefined();
  expect(await db.habitEntries.where("habitId").equals(habit.id).count()).toBe(0);
  expect(await db.notes.get(note.id)).toBeUndefined();
 });
});
