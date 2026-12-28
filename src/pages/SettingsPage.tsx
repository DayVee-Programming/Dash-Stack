import { useState, type ChangeEvent, type FormEvent } from "react";
import { Camera, Moon, Sun } from "lucide-react";
import { toast } from "react-toastify";
import PageContent from "@/components/contents/PageContent";
import { languages, usePreferences, type Language } from "@/contexts/Preferences";
import { defaultSettings } from "@/data/settings";
import { useStoredState } from "@/utils/useStoredState";
import avatar from "@/assets/images/people/1.webp";

export default function SettingsPage() {
  const { theme, setTheme, language, setLanguage, t } = usePreferences();
  const [settings, saveSettings] = useStoredState("dashstack.settings", defaultSettings);
  const [logo, setLogo] = useState(settings.logo);
  const fields = [
    ["name", t("Display name", "Имя профиля", "Profil nomi")],
    ["siteName", t("Site name", "Название сайта", "Sayt nomi")],
    ["copyright", t("Copyright", "Авторские права", "Mualliflik huquqi")],
    ["seoTitle", t("SEO title", "SEO-заголовок", "SEO sarlavhasi")],
    ["seoDescription", t("SEO description", "SEO-описание", "SEO tavsifi")],
    ["keywords", t("SEO keywords", "Ключевые слова", "Kalit so‘zlar")],
  ] as const;

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const next = { ...settings, logo };
    for (const [key] of fields) next[key] = String(data.get(key)).trim();
    saveSettings(next);
    toast.success(t("Settings saved", "Настройки сохранены", "Sozlamalar saqlandi"));
  }

  function upload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 512000) {
      toast.error(t("Use PNG, JPEG or WebP up to 500 KB.", "Выберите PNG, JPEG или WebP до 500 КБ.", "500 KB gacha PNG, JPEG yoki WebP tanlang."));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setLogo(String(reader.result));
    reader.readAsDataURL(file);
  }

  return (
    <PageContent title={t("General Settings", "Общие настройки", "Umumiy sozlamalar")}>
      <form className="panel settings-form" onSubmit={save}>
        <div className="settings-photo">
          <label>
            <img alt="" src={logo || avatar} />
            <span><Camera /></span>
            <input className="sr-only" type="file" accept="image/png,image/jpeg,image/webp" onChange={upload} />
            {t("Upload photo", "Загрузить фото", "Rasm yuklash")}
          </label>
          {logo && <button type="button" onClick={() => setLogo("")}>{t("Remove", "Удалить", "O‘chirish")}</button>}
        </div>
        <div className="settings-grid">
          {fields.map(([key, label]) => (
            <label key={key}>
              {label}
              <input name={key} required pattern=".*\S.*" defaultValue={settings[key]}
                className="field" maxLength={key === "name" ? 44 : 240} />
            </label>
          ))}
          <label>
            {t("Language", "Язык", "Til")}
            <select className="field" value={language} onChange={e => setLanguage(e.target.value as Language)}>
              {Object.entries(languages).map(([code, name]) => <option key={code} value={code}>{name}</option>)}
            </select>
          </label>
          <fieldset>
            <legend>{t("Appearance", "Оформление", "Ko‘rinish")}</legend>
            <div className="theme-options">
              <button type="button" aria-pressed={theme === "light"} onClick={() => setTheme("light")}>
                <Sun />{t("Light", "Светлая", "Yorug‘")}
              </button>
              <button type="button" aria-pressed={theme === "dark"} onClick={() => setTheme("dark")}>
                <Moon />{t("Dark", "Тёмная", "Tungi")}
              </button>
            </div>
          </fieldset>
        </div>
        <button className="primary-btn min-w-[150px]" type="submit">
          {t("Save", "Сохранить", "Saqlash")}
        </button>
      </form>
    </PageContent>
  );
}
