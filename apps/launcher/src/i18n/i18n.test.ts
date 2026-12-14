import { describe, expect, it } from "vitest";

import { languageFromLocale, resolveLanguage, resources } from "./index";

function flattenKeys(value: unknown, prefix = ""): string[] {
  if (typeof value !== "object" || value === null) return [prefix];
  return Object.entries(value).flatMap(([key, child]) =>
    flattenKeys(child, prefix ? `${prefix}.${key}` : key),
  );
}

describe("language resolution", () => {
  it("maps German locales to de and everything else to en", () => {
    expect(languageFromLocale("de-AT")).toBe("de");
    expect(languageFromLocale("DE")).toBe("de");
    expect(languageFromLocale("fr-FR")).toBe("en");
    expect(languageFromLocale(undefined)).toBe("en");
  });

  it("honours explicit settings and resolves system", () => {
    expect(resolveLanguage("de", "en-US")).toBe("de");
    expect(resolveLanguage("en", "de-DE")).toBe("en");
    expect(resolveLanguage("system", "de-CH")).toBe("de");
  });
});

describe("translations", () => {
  it("have identical keys in German and English", () => {
    for (const namespace of Object.keys(resources.de) as (keyof typeof resources.de)[]) {
      expect(flattenKeys(resources.en[namespace]).sort(), namespace).toEqual(
        flattenKeys(resources.de[namespace]).sort(),
      );
    }
  });

  it("contain no empty strings", () => {
    for (const language of [resources.de, resources.en]) {
      const values = JSON.stringify(language);
      expect(values).not.toContain('""');
    }
  });
});
