import { db } from "../database/db";
import { backupSchema, type Backup } from "../domain/schemas";

const STORAGE_KEY = "lifeos-security-v1";
const ATTEMPTS_KEY = "lifeos-security-attempts-v1";
const ITERATIONS = 600000;
const PREFIX = "enc:v1:";
type LegacyConfig = { version: 1; iterations: number; salt: string; checkIv: string; check: string };
type SecurityConfig = {
  version: 2; iterations: number;
  pinSalt: string; pinIv: string; pinWrappedKey: string;
  recoverySalt: string; recoveryIv: string; recoveryWrappedKey: string;
};
type AnyConfig = LegacyConfig | SecurityConfig;
let activeKey: CryptoKey | null = null;
let activeRawKey: Uint8Array | null = null;
let configCache: AnyConfig | null = readConfig();

function storage(): Storage {
  if (typeof localStorage === "undefined") throw new Error("Este navegador no permite guardar la configuración de seguridad.");
  return localStorage;
}
function readConfig(): AnyConfig | null {
  try {
    const raw = typeof localStorage === "undefined" ? null : localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw) as AnyConfig;
    if (value.version === 1 && value.iterations >= 100000 && value.salt && value.checkIv && value.check) return value;
    if (value.version === 2 && value.iterations >= 100000 && value.pinSalt && value.pinIv && value.pinWrappedKey && value.recoverySalt && value.recoveryIv && value.recoveryWrappedKey) return value;
    return null;
  } catch { return null; }
}
function encode(bytes: Uint8Array): string {
  let binary = "";
  for (let offset = 0; offset < bytes.length; offset += 0x8000) binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
  return btoa(binary);
}
function encodeRecovery(bytes: Uint8Array): string {
  return encode(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function decode(value: string): Uint8Array {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - normalized.length % 4) % 4);
  const binary = atob(padded);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}
function buffer(bytes: Uint8Array): ArrayBuffer { return Uint8Array.from(bytes).buffer as ArrayBuffer; }
async function derive(secret: string, salt: Uint8Array, iterations = ITERATIONS): Promise<CryptoKey> {
  const material = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", salt: buffer(salt), iterations, hash: "SHA-256" }, material, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}
async function importDataKey(raw: Uint8Array): Promise<CryptoKey> {
  return crypto.subtle.importKey("raw", buffer(raw), { name: "AES-GCM" }, false, ["encrypt", "decrypt"]);
}
async function wrapRawKey(raw: Uint8Array, wrappingKey: CryptoKey): Promise<{ iv: string; wrapped: string }> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const wrapped = await crypto.subtle.encrypt({ name: "AES-GCM", iv: buffer(iv) }, wrappingKey, buffer(raw));
  return { iv: encode(iv), wrapped: encode(new Uint8Array(wrapped)) };
}
async function unwrapRawKey(iv: string, wrapped: string, wrappingKey: CryptoKey): Promise<Uint8Array> {
  const raw = await crypto.subtle.decrypt({ name: "AES-GCM", iv: buffer(decode(iv)) }, wrappingKey, buffer(decode(wrapped)));
  return new Uint8Array(raw);
}
async function encryptWithKey(value: string, key: CryptoKey): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encrypted = await crypto.subtle.encrypt({ name: "AES-GCM", iv: buffer(iv) }, key, buffer(new TextEncoder().encode(value)));
  return PREFIX + encode(iv) + "." + encode(new Uint8Array(encrypted));
}
async function decryptWithKey(value: string, key: CryptoKey): Promise<string> {
  if (!value.startsWith(PREFIX)) return value;
  const [ivText, cipherText] = value.slice(PREFIX.length).split(".");
  if (!ivText || !cipherText) throw new Error("El dato cifrado está dañado.");
  const decrypted = await crypto.subtle.decrypt({ name: "AES-GCM", iv: buffer(decode(ivText)) }, key, buffer(decode(cipherText)));
  return new TextDecoder().decode(decrypted);
}
function createRecoveryCode(): string { return encodeRecovery(crypto.getRandomValues(new Uint8Array(24))); }
async function createConfig(rawKey: Uint8Array, pin: string, recoveryCode: string): Promise<SecurityConfig> {
  const pinSalt = crypto.getRandomValues(new Uint8Array(16));
  const recoverySalt = crypto.getRandomValues(new Uint8Array(16));
  const [pinWrapKey, recoveryWrapKey] = await Promise.all([
    derive(pin, pinSalt), derive(recoveryCode, recoverySalt)
  ]);
  const [pinWrap, recoveryWrap] = await Promise.all([
    wrapRawKey(rawKey, pinWrapKey), wrapRawKey(rawKey, recoveryWrapKey)
  ]);
  return {
    version: 2, iterations: ITERATIONS, pinSalt: encode(pinSalt), pinIv: pinWrap.iv, pinWrappedKey: pinWrap.wrapped,
    recoverySalt: encode(recoverySalt), recoveryIv: recoveryWrap.iv, recoveryWrappedKey: recoveryWrap.wrapped
  };
}

export function hasSecurityPin(): boolean { configCache = readConfig(); return Boolean(configCache); }
export function isSecurityUnlocked(): boolean { return activeKey !== null; }
export function lockSecurity(): void {
  activeKey = null;
  activeRawKey?.fill(0);
  activeRawKey = null;
}
function validatePin(pin: string): void {
  if (!/^\d{8,12}$/.test(pin)) throw new Error("El PIN debe tener entre 8 y 12 dígitos.");
}
function checkRateLimit(): void {
  const raw = storage().getItem(ATTEMPTS_KEY);
  if (!raw) return;
  try {
    const state = JSON.parse(raw) as { blockedUntil?: number };
    if (state.blockedUntil && state.blockedUntil > Date.now()) {
      const seconds = Math.ceil((state.blockedUntil - Date.now()) / 1000);
      throw new Error("Demasiados intentos. Espera " + seconds + " segundos.");
    }
  } catch (error) { if (error instanceof Error && error.message.startsWith("Demasiados")) throw error; }
}
function recordFailure(): void {
  const store = storage();
  let attempts = 0;
  try { attempts = Number((JSON.parse(store.getItem(ATTEMPTS_KEY) ?? "{}") as { attempts?: number }).attempts ?? 0); } catch {}
  attempts += 1;
  const blockedUntil = attempts >= 5 ? Date.now() + Math.min(15 * 60_000, 30_000 * 2 ** Math.min(attempts - 5, 5)) : 0;
  store.setItem(ATTEMPTS_KEY, JSON.stringify({ attempts, blockedUntil }));
}
function clearFailures(): void { storage().removeItem(ATTEMPTS_KEY); }
function saveConfig(config: SecurityConfig): void {
  storage().setItem(STORAGE_KEY, JSON.stringify(config));
  configCache = config;
}

export async function setupSecurityPin(pin: string): Promise<string> {
  validatePin(pin);
  if (hasSecurityPin()) throw new Error("La protección ya está configurada.");
  const store = storage();
  const rawKey = crypto.getRandomValues(new Uint8Array(32));
  const recoveryCode = createRecoveryCode();
  const config = await createConfig(rawKey, pin, recoveryCode);
  activeRawKey = rawKey;
  activeKey = await importDataKey(rawKey);
  configCache = config;
  try {
    store.setItem(STORAGE_KEY, JSON.stringify(config));
    await encryptExistingPrivateData();
    clearFailures();
    return recoveryCode;
  } catch (error) {
    lockSecurity();
    configCache = null;
    store.removeItem(STORAGE_KEY);
    throw error;
  }
}

export async function unlockSecurityPin(pin: string): Promise<void> {
  validatePin(pin);
  checkRateLimit();
  const config = readConfig();
  configCache = config;
  if (!config) throw new Error("La protección no está configurada.");
  try {
    if (config.version === 1) {
      const legacyKey = await derive(pin, decode(config.salt), config.iterations);
      const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: buffer(decode(config.checkIv)) }, legacyKey, buffer(decode(config.check)));
      if (new TextDecoder().decode(plain) !== "LifeOS local private data verified") throw new Error("PIN incorrecto.");
      activeKey = legacyKey;
      activeRawKey = null;
    } else {
      const wrappingKey = await derive(pin, decode(config.pinSalt), config.iterations);
      const rawKey = await unwrapRawKey(config.pinIv, config.pinWrappedKey, wrappingKey);
      activeRawKey = rawKey;
      activeKey = await importDataKey(rawKey);
    }
    clearFailures();
  } catch {
    recordFailure();
    throw new Error("PIN incorrecto o datos de seguridad dañados.");
  }
}

export async function changeSecurityPin(currentPin: string, newPin: string): Promise<string> {
  validatePin(newPin);
  await unlockSecurityPin(currentPin);
  if (!activeRawKey) throw new Error("Esta instalación usa un formato de PIN antiguo. Exporta un respaldo y vuelve a configurar la protección.");
  const recoveryCode = createRecoveryCode();
  const config = await createConfig(activeRawKey, newPin, recoveryCode);
  saveConfig(config);
  return recoveryCode;
}

export async function resetSecurityPinWithRecovery(recoveryCode: string, newPin: string): Promise<string> {
  validatePin(newPin);
  checkRateLimit();
  const config = readConfig();
  if (!config || config.version !== 2) throw new Error("El código de recuperación no está disponible para este formato.");
  try {
    const recoveryKey = await derive(recoveryCode.trim(), decode(config.recoverySalt), config.iterations);
    const rawKey = await unwrapRawKey(config.recoveryIv, config.recoveryWrappedKey, recoveryKey);
    const newRecoveryCode = createRecoveryCode();
    const newConfig = await createConfig(rawKey, newPin, newRecoveryCode);
    saveConfig(newConfig);
    activeRawKey = rawKey;
    activeKey = await importDataKey(rawKey);
    clearFailures();
    return newRecoveryCode;
  } catch {
    recordFailure();
    throw new Error("El código de recuperación no es válido o los datos de seguridad están dañados.");
  }
}

export async function encryptPrivateValue(value: string | undefined): Promise<string | undefined> {
  if (value === undefined || value.startsWith(PREFIX)) return value;
  if (!hasSecurityPin()) return value;
  if (!activeKey) throw new Error("Desbloquea LifeOS para acceder a los datos privados.");
  return encryptWithKey(value, activeKey);
}
export async function decryptPrivateValue(value: string | undefined): Promise<string | undefined> {
  if (value === undefined || !value.startsWith(PREFIX)) return value;
  if (!activeKey) throw new Error("Desbloquea LifeOS para acceder a los datos privados.");
  return decryptWithKey(value, activeKey);
}

async function encryptExistingPrivateData(): Promise<void> {
  const [notes, journal, entries] = await Promise.all([db.notes.toArray(), db.journalEntries.toArray(), db.habitEntries.toArray()]);
  const encryptedNotes = await Promise.all(notes.map(async (note) => ({
    ...note, title: (await encryptPrivateValue(note.title))!, content: (await encryptPrivateValue(note.content))!
  })));
  const encryptedJournal = await Promise.all(journal.map(async (entry) => ({
    ...entry, title: await encryptPrivateValue(entry.title), content: (await encryptPrivateValue(entry.content))!
  })));
  const encryptedEntries = await Promise.all(entries.map(async (entry) => ({
    ...entry, reflection: await encryptPrivateValue(entry.reflection)
  })));
  await db.transaction("rw", [db.notes, db.journalEntries, db.habitEntries], async () => {
    await db.notes.bulkPut(encryptedNotes);
    await db.journalEntries.bulkPut(encryptedJournal);
    await db.habitEntries.bulkPut(encryptedEntries);
  });
}

export async function encryptPrivateBackup(backup: Backup): Promise<Backup> {
  if (!hasSecurityPin()) return backup;
  if (!activeKey) throw new Error("Desbloquea LifeOS antes de crear o restaurar respaldos.");
  const [notes, journalEntries, habitEntries] = await Promise.all([
    Promise.all(backup.data.notes.map(async (note) => ({ ...note, title: (await encryptPrivateValue(note.title))!, content: (await encryptPrivateValue(note.content))! }))),
    Promise.all(backup.data.journalEntries.map(async (entry) => ({ ...entry, title: await encryptPrivateValue(entry.title), content: (await encryptPrivateValue(entry.content))! }))),
    Promise.all(backup.data.habitEntries.map(async (entry) => ({ ...entry, reflection: await encryptPrivateValue(entry.reflection) })))
  ]);
  return backupSchema.parse({ ...backup, data: { ...backup.data, notes, journalEntries, habitEntries } });
}

export async function decryptPrivateBackup(backup: Backup): Promise<Backup> {
  if (!hasSecurityPin()) return backup;
  if (!activeKey) throw new Error("Desbloquea LifeOS antes de crear o restaurar respaldos.");
  const [notes, journalEntries, habitEntries] = await Promise.all([
    Promise.all(backup.data.notes.map(async (note) => ({ ...note, title: (await decryptPrivateValue(note.title))!, content: (await decryptPrivateValue(note.content))! }))),
    Promise.all(backup.data.journalEntries.map(async (entry) => ({ ...entry, title: await decryptPrivateValue(entry.title), content: (await decryptPrivateValue(entry.content))! }))),
    Promise.all(backup.data.habitEntries.map(async (entry) => ({ ...entry, reflection: await decryptPrivateValue(entry.reflection) })))
  ]);
  return backupSchema.parse({ ...backup, data: { ...backup.data, notes, journalEntries, habitEntries } });
}
