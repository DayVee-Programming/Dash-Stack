import { useState, type FormEvent } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Link, useNavigate } from "react-router";
import { useStoredState } from "@/utils/useStoredState";
import { defaultSettings } from "@/data/settings";
import { usePreferences, languages, type Language } from "@/contexts/Preferences";

type Props = { mode: "login" | "register" | "logout" };

export default function AccountPage({ mode }: Props) {
  const { t, language, setLanguage } = usePreferences();
  const [, setSignedOut] = useStoredState("dashstack.signedOut", false);
  const [settings, setSettings] = useStoredState("dashstack.settings", defaultSettings);
  const [visible, setVisible] = useState(false);
  const [help, setHelp] = useState(false);
  const navigate = useNavigate();
  const register = mode === "register";
  const logout = mode === "logout";
  const signup = t("Create Account", "Создать аккаунт", "Hisob yaratish");
  const login = t("Sign In", "Войти", "Kirish");
  const signOut = t("Logout", "Выйти", "Chiqish");
  const password = t("Password", "Пароль", "Parol");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    if (register) {
      setSettings(current => ({ ...current, name: String(form.get("name")).trim() }));
    }
    setSignedOut(logout);
    navigate(logout ? "/login" : "/", { replace: true });
  }

  return (
    <main className="account-page">
      <form className="panel account-form" onSubmit={submit}>
        <select className="account-language" value={language}
          aria-label={t("Language", "Язык", "Til")}
          onChange={e => setLanguage(e.target.value as Language)}>
          {Object.entries(languages).map(([code, name]) => <option key={code} value={code}>{name}</option>)}
        </select>
        <p className="account-brand">{settings.siteName}</p>
        <h1>{logout ? signOut : register
          ? t("Create an Account", "Создайте аккаунт", "Hisob yarating")
          : t("Login to Account", "Вход в аккаунт", "Hisobga kirish")}</h1>
        <p>{logout
          ? t("Leave the dashboard on this device?", "Выйти из панели на этом устройстве?", "Ushbu qurilmada hisobdan chiqasizmi?")
          : t("Local demo. Use sample details. Passwords are never saved.",
              "Демо на этом устройстве. Введите тестовые данные. Пароли не сохраняются.",
              "Mahalliy demo. Sinov ma’lumotlarini kiriting. Parollar saqlanmaydi.")}</p>
        {!logout && (
          <>
            {register && <label>{t("Username", "Имя пользователя", "Foydalanuvchi nomi")}
              <input name="name" className="field" required maxLength={44} pattern=".*\S.*" />
            </label>}
            <label>{t("Email address", "Электронная почта", "Elektron pochta")}
              <input type="email" className="field" placeholder="moni@example.com" required autoComplete="off" />
            </label>
            <div>
              <div className="flex flex-wrap justify-between gap-2">
                <label htmlFor="demo-password">{password}</label>
                {!register && <button type="button" className="text-[var(--muted)]" onClick={() => setHelp(!help)}>
                  {t("Forgot password?", "Забыли пароль?", "Parolni unutdingizmi?")}
                </button>}
              </div>
              <div className="relative">
                <input id="demo-password" className="field !pr-12" type={visible ? "text" : "password"}
                  required minLength={6} placeholder="••••••••" autoComplete="off" />
                <button className="icon-btn absolute right-2 top-1/2 -translate-y-1/2" type="button"
                  aria-label={t("Show password", "Показать пароль", "Parolni ko‘rsatish")}
                  aria-pressed={visible} onClick={() => setVisible(!visible)}>
                  {visible ? <EyeOff /> : <Eye />}
                </button>
              </div>
              {help && <p role="status">{t("Enter any six or more characters for this preview.",
                "Введите любые шесть или более символов для входа в демо.",
                "Demo uchun kamida olti belgi kiriting.")}</p>}
            </div>
          </>
        )}
        <button className="primary-btn w-full" type="submit">
          {logout ? signOut : register ? signup : login}
        </button>
        {logout ? (
          <Link to="/" className="secondary-btn">{t("Cancel", "Отмена", "Bekor qilish")}</Link>
        ) : (
          <p>{register ? t("Already have an account?", "Уже есть аккаунт?", "Hisobingiz bormi?")
            : t("Don’t have an account?", "Нет аккаунта?", "Hisobingiz yo‘qmi?")}{" "}
            <Link to={register ? "/login" : "/register"}>{register ? login : signup}</Link>
          </p>
        )}
        <small className="text-center text-[var(--muted)]">{settings.copyright}</small>
      </form>
    </main>
  );
}
