import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { useStoredState } from "@/utils/useStoredState";
import { defaultSettings } from "@/data/settings";
import { usePreferences, languages, type Language } from "@/contexts/Preferences";
import { useDemoAccount } from "@/features/account/useDemoAccount";
import PasswordField from "@/features/account/PasswordField";
import SignupTerms from "@/features/account/SignupTerms";

type Props = { mode: "login" | "register" | "logout" };

export default function AccountPage({ mode }: Props) {
  const { t, language, setLanguage } = usePreferences();
  const account = useDemoAccount();
  const [settings, setSettings] = useStoredState("dashstack.settings", defaultSettings);
  const [remember, setRemember] = useState(!!account.rememberedEmail);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<"exists" | "invalid" | "unavailable" | null>(null);
  const [help, setHelp] = useState(false);
  const navigate = useNavigate();
  const register = mode === "register";
  const logout = mode === "logout";
  const signup = t("Create Account", "Создать аккаунт", "Hisob yaratish");
  const login = t("Sign In", "Войти", "Kirish");
  const signOut = t("Logout", "Выйти", "Chiqish");
  const password = t("Password", "Пароль", "Parol");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (logout) {
      account.signOut();
      navigate("/login", { replace: true });
      return;
    }
    const form = new FormData(event.currentTarget);
    if (register && !form.has("terms")) return;
    setBusy(true);
    try {
      const ok = await account.signIn(String(form.get("email")), String(form.get("password")),
        !register && remember, register);
      if (!ok) {
        setError(register ? "exists" : "invalid");
        return;
      }
      if (register) {
        setSettings(current => ({ ...current, name: String(form.get("name")).trim() }));
      }
      navigate("/", { replace: true });
    } catch {
      setError("unavailable");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="account-page">
      <form key={mode} className="panel account-form" onSubmit={submit} aria-busy={busy}
        onInput={() => setError(null)}>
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
          : account.hasAccount
            ? t("Use the demo account you set up in this browser.",
                "Используйте демо-аккаунт, созданный в этом браузере.",
                "Shu brauzerda yaratilgan demo hisobdan foydalaning.")
            : t("Use sample details only. This sets up one demo account in this browser.",
                "Введите тестовые данные. В этом браузере будет создан один демо-аккаунт.",
                "Faqat sinov ma’lumotlarini kiriting. Bu brauzerda bitta demo hisob yaratiladi.")}</p>
        {!logout && (
          <>
            {register && <label>{t("Username", "Имя пользователя", "Foydalanuvchi nomi")}
              <input name="name" className="field" required maxLength={44} pattern=".*\S.*" />
            </label>}
            <label>{t("Email address", "Электронная почта", "Elektron pochta")}
              <input name="email" type="email" className="field" placeholder="moni@example.com" required
                autoComplete="username" defaultValue={register ? "" : account.rememberedEmail} />
            </label>
            <PasswordField id="demo-password" name="password" label={password}
              autoComplete={register ? "new-password" : remember ? "current-password" : "off"} />
            {register ? <SignupTerms /> : (
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 text-sm">
                <label className="flex cursor-pointer items-center gap-2" htmlFor="remember-password">
                  <input id="remember-password" type="checkbox" name="remember" checked={remember}
                    onChange={event => setRemember(event.target.checked)}
                    aria-describedby="remember-hint" className="size-4 shrink-0 accent-[var(--accent)]" />
                  {t("Remember Password", "Запомнить пароль", "Parolni eslab qolish")}
                </label>
                <button type="button" className="text-[var(--muted)]" aria-expanded={help} onClick={() => setHelp(!help)}>
                  {t("Forgot password?", "Забыли пароль?", "Parolni unutdingizmi?")}
                </button>
                <small id="remember-hint" className="w-full text-[var(--muted)]">
                  {t("Stay signed in on this device until you log out. Your browser handles password autofill.",
                    "Оставайтесь в системе на этом устройстве до выхода. Автозаполнением пароля управляет браузер.",
                    "Chiqmaguningizcha bu qurilmada hisob ochiq qoladi. Parolni brauzer avtomatik to‘ldiradi.")}
                </small>
                {help && <p role="status">{account.hasAccount
                  ? t("This demo has no email recovery. If you saved your password, check your browser’s password manager.",
                    "В демо нет восстановления по почте. Проверьте сохранённые пароли в браузере.",
                    "Demoda elektron pochta orqali tiklash yo‘q. Brauzerda saqlangan parollarni tekshiring.")
                  : t("Choose a sample password of at least six characters.",
                    "Выберите тестовый пароль из шести или более символов.",
                    "Kamida oltita belgidan iborat sinov parolini tanlang.")}</p>}
              </div>
            )}
          </>
        )}
        {error && <p role="alert">{error === "exists"
          ? t("A demo account already exists in this browser. Sign in instead.",
            "В этом браузере уже есть демо-аккаунт. Войдите в него.",
            "Bu brauzerda demo hisob mavjud. Hisobga kiring.")
          : error === "invalid"
            ? t("Incorrect email or password.", "Неверная почта или пароль.", "Email yoki parol noto‘g‘ri.")
            : t("Use HTTPS or localhost and enable browser storage to continue.",
              "Используйте HTTPS или localhost и разрешите хранение данных в браузере.",
              "HTTPS yoki localhost dan foydalaning va brauzerda ma’lumot saqlashga ruxsat bering.")}</p>}
        <button className="primary-btn w-full" type="submit" disabled={busy}>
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
