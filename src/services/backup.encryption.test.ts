import {beforeEach,describe,expect,it} from "vitest";
import "fake-indexeddb/auto";
import {db} from "../database/db";
import {backupSchema} from "../domain/schemas";
import {decryptBackup,encryptBackup,restoreBackup} from "./backup";
const now="2026-12-15T12:00:00.000Z";
const sample=backupSchema.parse({app:"LifeOS",schemaVersion:7,exportedAt:now,data:{tasks:[],habits:[],habitEntries:[]}});
beforeEach(async()=>{await db.delete();await db.open();});
describe("respaldos cifrados",()=>{
 it("cifra y descifra el respaldo con AES-GCM",async()=>{
  const encrypted=await encryptBackup(sample,"una-frase-secreta-larga");
  expect(encrypted.format).toBe("encrypted-backup");
  await expect(decryptBackup(encrypted,"una-frase-secreta-larga")).resolves.toMatchObject({schemaVersion:7,data:{tasks:[]}});
 });
 it("rechaza contraseña incorrecta y contenido manipulado",async()=>{
  const encrypted=await encryptBackup(sample,"otra-frase-secreta-larga");
  await expect(decryptBackup(encrypted,"contraseña equivocada")).rejects.toThrow(/descifrar/i);
  const tampered={...encrypted,ciphertext:encrypted.ciphertext.slice(0,-2)+"AA"};
  await expect(decryptBackup(tampered,"otra-frase-secreta-larga")).rejects.toThrow(/descifrar/i);
 });
 it("no modifica datos si la contraseña de restauración es incorrecta",async()=>{
  const encrypted=await encryptBackup(sample,"clave-de-respaldo-segura");
  const file=new File([JSON.stringify(encrypted)],"lifeos.lifeos",{type:"application/vnd.lifeos.backup+json"});
  await db.tasks.add({id:"f3a6bde1-7a3e-4d0a-9a3a-6f55f5c7d4a1",title:"Conservar",priority:"medium",completed:false,dependsOn:[],tags:[],favorite:false,createdAt:now,updatedAt:now});
  await expect(restoreBackup(file,"clave-incorrecta")).rejects.toThrow(/descifrar/i);
  expect(await db.tasks.count()).toBe(1);
  await restoreBackup(file,"clave-de-respaldo-segura");
  expect(await db.tasks.count()).toBe(0);
 });
 it("exige contraseña robusta para exportar",async()=>{
  await expect(encryptBackup(sample,"123456")).rejects.toThrow(/12 caracteres/i);
 });
});
