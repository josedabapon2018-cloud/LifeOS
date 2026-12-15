import {afterEach,beforeEach,describe,expect,it,vi} from "vitest";
import "fake-indexeddb/auto";
import {db} from "../database/db";
import {createNote,listNotes} from "./notes";
import {saveJournalEntry,listJournalEntries} from "./journal";
import {createHabit,saveHabitReflection,listHabitEntries} from "./habits";
import {changeSecurityPin,hasSecurityPin,lockSecurity,resetSecurityPinWithRecovery,setupSecurityPin,unlockSecurityPin} from "./security";
class MemoryStorage implements Storage {
 private values=new Map<string,string>();
 get length(){return this.values.size;}
 clear(){this.values.clear();}
 getItem(key:string){return this.values.get(key)??null;}
 key(index:number){return [...this.values.keys()][index]??null;}
 removeItem(key:string){this.values.delete(key);}
 setItem(key:string,value:string){this.values.set(key,String(value));}
}
beforeEach(async()=>{await db.delete();await db.open();vi.stubGlobal("localStorage",new MemoryStorage());lockSecurity();});
afterEach(()=>{vi.unstubAllGlobals();lockSecurity();});
describe("cifrado de datos privados locales",()=>{
 it("migra notas, diario y reflexiones a AES-GCM y los descifra tras validar el PIN",async()=>{
  const note=await createNote("Idea privada","Contenido privado",["personal"]);
  await saveJournalEntry("2026-12-15","Día privado","Entrada privada");
  const habit=await createHabit("Leer",[1,2,3]);
  await saveHabitReflection(habit.id,"2026-12-15","Reflexión privada");
  await setupSecurityPin("12345678");
  expect(hasSecurityPin()).toBe(true);
  const storedNote=await db.notes.get(note.id);
  expect(storedNote?.title.startsWith("enc:v1:")).toBe(true);
  expect(storedNote?.content.startsWith("enc:v1:")).toBe(true);
  expect((await db.journalEntries.toArray())[0].content.startsWith("enc:v1:")).toBe(true);
  expect((await db.habitEntries.toArray())[0].reflection?.startsWith("enc:v1:")).toBe(true);
  lockSecurity();
  await expect(listNotes()).rejects.toThrow(/Desbloquea/i);
  await unlockSecurityPin("12345678");
  expect((await listNotes())[0].content).toBe("Contenido privado");
  expect((await listJournalEntries())[0].content).toBe("Entrada privada");
  expect((await listHabitEntries())[0].reflection).toBe("Reflexión privada");
 });
 it("permite cambiar el PIN y recuperarlo con un código de un solo uso",async()=>{
  const recovery=await setupSecurityPin("12344321");
  expect(recovery.length).toBeGreaterThan(20);
  const changedRecovery=await changeSecurityPin("12344321","87654321");
  lockSecurity();
  await expect(unlockSecurityPin("12344321")).rejects.toThrow(/PIN incorrecto/i);
  await unlockSecurityPin("87654321");
  lockSecurity();
  const rotatedRecovery=await resetSecurityPinWithRecovery(changedRecovery,"11223344");
  lockSecurity();
  await unlockSecurityPin("11223344");
  expect(rotatedRecovery).not.toBe(changedRecovery);
 });
 it("rechaza un PIN incorrecto sin desbloquear los datos",async()=>{
  await createNote("Privada","Texto secreto");
  await setupSecurityPin("87654321");
  lockSecurity();
  await expect(unlockSecurityPin("11111111")).rejects.toThrow(/PIN incorrecto/i);
  await expect(listNotes()).rejects.toThrow(/Desbloquea/i);
  await unlockSecurityPin("87654321");
  expect((await listNotes())[0].title).toBe("Privada");
 });
});
