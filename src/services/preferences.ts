export type Theme = "dark" | "light" | "green";
export type FontSize = "normal" | "large";

export interface Preferences {
  theme: Theme;
  fontSize: FontSize;
  reduceMotion: boolean;
}

const STORAGE_KEY = "lifeos-preferences";

export const DEFAULT_PREFERENCES: Preferences = {
  theme: "dark",
  fontSize: "normal",
  reduceMotion: false
};

export function parsePreferences(value: unknown): Preferences {
  if (!value || typeof value !== "object") return { ...DEFAULT_PREFERENCES };
  const candidate = value as Record<string, unknown>;
  return {
    theme: candidate.theme === "light" || candidate.theme === "green" ? candidate.theme : "dark",
    fontSize: candidate.fontSize === "large" ? "large" : "normal",
    reduceMotion: candidate.reduceMotion === true
  };
}

export function loadPreferences(): Preferences {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? parsePreferences(JSON.parse(raw)) : { ...DEFAULT_PREFERENCES };
  } catch {
    return { ...DEFAULT_PREFERENCES };
  }
}

export function savePreferences(preferences: Preferences): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(parsePreferences(preferences)));
  } catch {
    // La aplicación sigue funcionando con los valores en memoria si el almacenamiento falla.
  }
}
