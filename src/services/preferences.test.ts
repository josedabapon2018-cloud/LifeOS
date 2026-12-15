import { beforeEach, describe, expect, it } from "vitest";
import {
  DEFAULT_PREFERENCES,
  loadPreferences,
  parsePreferences,
  savePreferences
} from "./preferences";

const values = new Map<string, string>();

beforeEach(() => {
  values.clear();
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: {
      localStorage: {
        getItem: (key: string) => values.get(key) ?? null,
        setItem: (key: string, value: string) => values.set(key, value),
        removeItem: (key: string) => values.delete(key),
        clear: () => values.clear()
      }
    }
  });
});

describe("preferencias locales", () => {
  it("usa valores predeterminados si no hay configuración", () => {
    expect(loadPreferences()).toEqual(DEFAULT_PREFERENCES);
  });

  it("persiste tema, tamaño de texto y reducción de movimiento", () => {
    savePreferences({ theme: "green", fontSize: "large", reduceMotion: true });
    expect(loadPreferences()).toEqual({
      theme: "green",
      fontSize: "large",
      reduceMotion: true
    });
  });

  it("normaliza valores desconocidos sin romper la aplicación", () => {
    expect(parsePreferences({ theme: "neon", fontSize: "huge", reduceMotion: "yes" }))
      .toEqual(DEFAULT_PREFERENCES);
  });

  it("recupera valores predeterminados si el JSON está dañado", () => {
    values.set("lifeos-preferences", "{");
    expect(loadPreferences()).toEqual(DEFAULT_PREFERENCES);
  });
});
