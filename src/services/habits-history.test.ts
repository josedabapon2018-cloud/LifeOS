import {beforeEach,describe,expect,it} from "vitest";
import "fake-indexeddb/auto";
import {db} from "../database/db";
import {createHabit,saveHabitReflection,toggleHabitEntry,updateHabit} from "./habits";
beforeEach(async()=>{await db.delete();await db.open();});
describe("historial de hábitos",()=>{
 it("guarda reflexiones sin modificar el estado de cumplimiento",async()=>{
  const habit=await createHabit("Leer",[1,2,3]);
  await saveHabitReflection(habit.id,"2026-12-15","Me concentré mejor.");
  const entry=await db.habitEntries.where("[habitId+date]").equals([habit.id,"2026-12-15"]).first();
  expect(entry?.completed).toBe(false);expect(entry?.reflection).toBe("Me concentré mejor.");
  await toggleHabitEntry(habit.id,"2026-12-15");
  expect((await db.habitEntries.get(entry!.id))?.reflection).toBe("Me concentré mejor.");
 });
 it("permite pausar un hábito hasta una fecha sin borrar su historial",async()=>{
  const habit=await createHabit("Caminar",[1,3,5]);
  await toggleHabitEntry(habit.id,"2026-12-14");
  await updateHabit(habit,{name:habit.name,weekdays:habit.weekdays,pausedUntil:"2026-12-31"});
  expect((await db.habits.get(habit.id))?.pausedUntil).toBe("2026-12-31");
  expect(await db.habitEntries.where("habitId").equals(habit.id).count()).toBe(1);
 });
});
