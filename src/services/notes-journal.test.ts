import {beforeEach,describe,expect,it} from "vitest";
import "fake-indexeddb/auto";
import {db} from "../database/db";
import {createNote,updateNote,archiveNote} from "./notes";
import {saveJournalEntry,listJournalEntries} from "./journal";
beforeEach(async()=>{await db.delete();await db.open();});
describe("notas y diario",()=>{
 it("crea, edita y archiva notas",async()=>{const n=await createNote("Idea","Contenido",["personal"]);await updateNote(n,{title:"Idea 2",content:"Editada",tags:["estudio"],favorite:true});const u=await db.notes.get(n.id);expect(u?.favorite).toBe(true);await archiveNote(u!);expect((await db.notes.get(n.id))?.archivedAt).toBeTruthy();});
 it("mantiene una entrada por fecha",async()=>{const a=await saveJournalEntry("2026-12-15","Día","Primera");const b=await saveJournalEntry("2026-12-15","Día 2","Actualizada");expect(b.id).toBe(a.id);expect(await listJournalEntries()).toHaveLength(1);});
});
