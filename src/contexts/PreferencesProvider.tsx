import { useEffect, useMemo, type ReactNode } from "react";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import { toast } from "react-toastify";
import { useStoredState } from "@/utils/useStoredState";
import { Preferences, type Language, type Theme, type Translate } from "./Preferences";

export default function PreferencesProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useStoredState<Language>("dashstack.language", "en");
  const [theme, setTheme] = useStoredState<Theme>("dashstack.theme", "light");
  const materialTheme = useMemo(() => createTheme({
    palette: {
      mode: theme,
      primary: { main: "#4880ff" },
      background: { paper: theme === "dark" ? "#273142" : "#fff" },
    },
    typography: { fontFamily: '"Nunito Sans Variable", sans-serif' },
    shape: { borderRadius: 10 },
  }), [theme]);

  const preferences = useMemo(() => {
    const t: Translate = (en, ru, uz) => ({ en, ru, uz })[language] ?? en;
    return { language, setLanguage, theme, setTheme, t, locale: t("en-US", "ru-RU", "uz-UZ") };
  }, [language, setLanguage, theme, setTheme]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.lang = language;
    const report = () => toast.warning(preferences.t(
      "Storage is full or unavailable. Changes will last until refresh.",
      "Хранилище недоступно. Изменения сохранятся до обновления страницы.",
      "Xotira mavjud emas. O‘zgarishlar sahifa yangilanguncha saqlanadi."
    ), { toastId: "storage" });
    window.addEventListener("dashstack:storage-error", report);
    return () => window.removeEventListener("dashstack:storage-error", report);
  }, [theme, language, preferences]);

  return (
    <Preferences.Provider value={preferences}>
      <ThemeProvider theme={materialTheme}>{children}</ThemeProvider>
    </Preferences.Provider>
  );
}
