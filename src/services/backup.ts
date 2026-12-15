import { z } from "zod";
import { db } from "../database/db";
import { backupSchema, type Backup } from "../domain/schemas";
import { decryptPrivateBackup, encryptPrivateBackup } from "./security";

const MAX_BACKUP_BYTES = 10 * 1024 * 1024;
const LAST_BACKUP_KEY = "lifeos-last-backup-at";
export function getLastBackupAt(): string | null {
  try { return localStorage.getItem(LAST_BACKUP_KEY); } catch { return null; }
}
function markBackupCreated(): void {
  try { localStorage.setItem(LAST_BACKUP_KEY, new Date().toISOString()); } catch {}
}

const encryptedBackupEnvelopeSchema = z.object({
  app: z.literal("LifeOS"),
  format: z.literal("encrypted-backup"),
  version: z.literal(1),
  kdf: z.literal("PBKDF2-SHA-256"),
  iterations: z.number().int().min(100000).max(1000000),
  salt: z.string().min(1),
  iv: z.string().min(1),
  ciphertext: z.string().min(1)
});

const BACKUP_KDF_ITERATIONS = 310000;

function encodeBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let offset = 0; offset < bytes.length; offset += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
  }
  return btoa(binary);
}

function decodeBase64(value: string): Uint8Array {
  const binary = atob(value);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  return Uint8Array.from(bytes).buffer as ArrayBuffer;
}

async function deriveBackupKey(passphrase: string, salt: Uint8Array): Promise<CryptoKey> {
  const material = await crypto.subtle.importKey("raw", new TextEncoder().encode(passphrase), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt: toArrayBuffer(salt), iterations: BACKUP_KDF_ITERATIONS, hash: "SHA-256" },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

export async function encryptBackup(backup: Backup, passphrase: string): Promise<z.infer<typeof encryptedBackupEnvelopeSchema>> {
  if (passphrase.length < 12) throw new Error("La contraseña del respaldo debe tener al menos 12 caracteres.");
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveBackupKey(passphrase, salt);
  const plaintext = new TextEncoder().encode(JSON.stringify(backup));
  const encrypted = await crypto.subtle.encrypt({ name: "AES-GCM", iv: toArrayBuffer(iv) }, key, toArrayBuffer(plaintext));
  return encryptedBackupEnvelopeSchema.parse({
    app: "LifeOS", format: "encrypted-backup", version: 1, kdf: "PBKDF2-SHA-256",
    iterations: BACKUP_KDF_ITERATIONS, salt: encodeBase64(salt), iv: encodeBase64(iv),
    ciphertext: encodeBase64(new Uint8Array(encrypted))
  });
}

export async function decryptBackup(envelope: unknown, passphrase: string): Promise<Backup> {
  const parsed = encryptedBackupEnvelopeSchema.parse(envelope);
  try {
    const material = await crypto.subtle.importKey("raw", new TextEncoder().encode(passphrase), "PBKDF2", false, ["deriveKey"]);
    const key = await crypto.subtle.deriveKey(
      { name: "PBKDF2", salt: toArrayBuffer(decodeBase64(parsed.salt)), iterations: parsed.iterations, hash: "SHA-256" },
      material,
      { name: "AES-GCM", length: 256 },
      false,
      ["decrypt"]
    );
    const plaintext = await crypto.subtle.decrypt({ name: "AES-GCM", iv: toArrayBuffer(decodeBase64(parsed.iv)) }, key, toArrayBuffer(decodeBase64(parsed.ciphertext)));
    const decoded: unknown = JSON.parse(new TextDecoder().decode(plaintext));
    return backupSchema.parse(decoded);
  } catch {
    throw new Error("No se pudo descifrar el respaldo. Revisa la contraseña o el archivo.");
  }
}


export async function createBackup(): Promise<Backup> {
  const [tasks, habits, habitEntries, events, notes, journalEntries, goals, projects, taskTemplates] = await Promise.all([
    db.tasks.toArray(), db.habits.toArray(), db.habitEntries.toArray(), db.events.toArray(),
    db.notes.toArray(), db.journalEntries.toArray(), db.goals.toArray(), db.projects.toArray(), db.taskTemplates.toArray()
  ]);
  const backup = backupSchema.parse({
    app: "LifeOS",
    schemaVersion: 7,
    exportedAt: new Date().toISOString(),
    data: { tasks, habits, habitEntries, events, notes, journalEntries, goals, projects, taskTemplates }
  });
  return decryptPrivateBackup(backup);
}

export async function downloadBackup(passphrase: string): Promise<void> {
  const backup = await createBackup();
  const encryptedBackup = await encryptBackup(backup, passphrase);
  const fileName = "lifeos-respaldo-" + new Date().toISOString().slice(0, 10) + ".lifeos";
  const blob = new Blob([JSON.stringify(encryptedBackup)], { type: "application/vnd.lifeos.backup+json" });
  const file = new File([blob], fileName, { type: "application/vnd.lifeos.backup+json" });

  if (navigator.share && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: "Respaldo de LifeOS" });
      markBackupCreated();
      return;
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
    }
  }

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  markBackupCreated();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export async function restoreBackup(file: File, passphrase?: string): Promise<void> {
  if (file.size > MAX_BACKUP_BYTES) {
    throw new Error("El archivo supera el máximo permitido de 10 MB.");
  }
  const lowerName = file.name.toLocaleLowerCase("es");
  if (!lowerName.endsWith(".json") && !lowerName.endsWith(".lifeos") &&
      file.type !== "application/json" && file.type !== "application/vnd.lifeos.backup+json") {
    throw new Error("Selecciona un respaldo de LifeOS (.lifeos o .json antiguo).");
  }

  let raw: unknown;
  try {
    raw = JSON.parse(await file.text());
  } catch {
    throw new Error("El archivo no contiene JSON válido.");
  }

  const encryptedEnvelope = encryptedBackupEnvelopeSchema.safeParse(raw);
  let backup: Backup;
  if (encryptedEnvelope.success) {
    if (!passphrase) throw new Error("Este respaldo está cifrado y necesita su contraseña.");
    backup = await decryptBackup(encryptedEnvelope.data, passphrase);
  } else {
    backup = backupSchema.parse(raw);
  }
  const privateBackup = await encryptPrivateBackup(backup);
  const events = privateBackup.data.events ?? [];
  const notes = privateBackup.data.notes ?? [];
  const journalEntries = privateBackup.data.journalEntries ?? [];
  const goals = privateBackup.data.goals ?? [];
  const projects = privateBackup.data.projects ?? [];
  const taskTemplates = privateBackup.data.taskTemplates ?? [];

  await db.transaction("rw", [db.tasks, db.habits, db.habitEntries, db.events, db.notes, db.journalEntries, db.goals, db.projects, db.taskTemplates], async () => {
    await db.tasks.clear();
    await db.habits.clear();
    await db.habitEntries.clear();
    await db.events.clear();
    await db.notes.clear();
    await db.journalEntries.clear();
    await db.goals.clear();
    await db.projects.clear();
    await db.taskTemplates.clear();
    await db.tasks.bulkPut(privateBackup.data.tasks);
    await db.habits.bulkPut(privateBackup.data.habits);
    await db.habitEntries.bulkPut(privateBackup.data.habitEntries);
    await db.events.bulkPut(events);
    await db.notes.bulkPut(notes);
    await db.journalEntries.bulkPut(journalEntries);
    await db.goals.bulkPut(goals);
    await db.projects.bulkPut(projects);
    await db.taskTemplates.bulkPut(taskTemplates);
  });
}
