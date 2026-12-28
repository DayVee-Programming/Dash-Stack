import { createContext, useContext } from "react";

export type Language = "en" | "ru" | "uz";
export type Theme = "light" | "dark";
export type Translate = (en: string, ru: string, uz: string) => string;
export const languages = { en: "English", ru: "Русский", uz: "O‘zbekcha" };

export const Preferences = createContext<{
  language: Language;
  setLanguage: (value: Language) => void;
  theme: Theme;
  setTheme: (value: Theme) => void;
  t: Translate;
  locale: string;
} | null>(null);

export function usePreferences() {
  const preferences = useContext(Preferences);
  if (!preferences) throw new Error("Missing PreferencesProvider");
  return preferences;
}
