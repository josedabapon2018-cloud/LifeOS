import {beforeEach,describe,expect,it} from "vitest";
import "fake-indexeddb/auto";
import {db} from "../database/db";
import {archiveHabit,createHabit,toggleHabitEntry,unarchiveHabit} from "./habits";
beforeEach(async()=>{await db.delete();await db.open();});
describe("archivo de hábitos",()=>{
 it("archiva y restaura un hábito sin perder historial",async()=>{
  const habit=await createHabit("Leer",[1,2,3]);
  await toggleHabitEntry(habit.id,"2026-12-14");
  await archiveHabit(habit);
  expect((await db.habits.get(habit.id))?.archivedAt).toBeTruthy();
  await unarchiveHabit((await db.habits.get(habit.id))!);
  expect((await db.habits.get(habit.id))?.archivedAt).toBeUndefined();
  expect(await db.habitEntries.where("habitId").equals(habit.id).count()).toBe(1);
 });
});
