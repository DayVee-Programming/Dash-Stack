import Dialog from "@mui/material/Dialog";
import { X } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { Link } from "react-router";
import { toast } from "react-toastify";
import { usePreferences } from "@/contexts/Preferences";
import "@/features/workspace/workspace.scss";
import PasswordField from "./PasswordField";
import { useDemoAccount } from "./useDemoAccount";

type PasswordError = { field?: "current" | "next" | "confirm"; message: string };

export default function ChangePasswordDialog({ onClose }: { onClose: () => void }) {
  const { t } = usePreferences();
  const { email, changePassword } = useDemoAccount();
  const titleId = useId();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<PasswordError | null>(null);
  const title = t("Change Password", "Изменить пароль", "Parolni o‘zgartirish");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !email) return;
    const data = new FormData(event.currentTarget);
    const current = String(data.get("current"));
    const next = String(data.get("next"));
    const confirm = String(data.get("confirm"));

    if (next !== confirm) {
      setError({ field: "confirm", message: t("Passwords do not match.", "Пароли не совпадают.", "Parollar mos kelmadi.") });
      return;
    }
    if (current === next) {
      setError({ field: "next", message: t("Choose a password different from your current one.",
        "Новый пароль должен отличаться от текущего.", "Yangi parol joriy paroldan farq qilishi kerak.") });
      return;
    }

    setBusy(true);
    try {
      const changed = await changePassword(current, next);
      if (!changed) {
        setError({ field: "current", message: t("Current password is incorrect.", "Неверный текущий пароль.", "Joriy parol noto‘g‘ri.") });
        return;
      }
      toast.success(t("Password changed", "Пароль изменён", "Parol o‘zgartirildi"));
      onClose();
    } catch {
      setError({ message: t("Couldn’t change your password. Please try again.",
        "Не удалось изменить пароль. Повторите попытку.", "Parolni o‘zgartirib bo‘lmadi. Qayta urinib ko‘ring.") });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open onClose={busy ? undefined : onClose} fullWidth maxWidth="xs" aria-labelledby={titleId}>
      <form className="workspace-form" onSubmit={submit} aria-busy={busy} onInput={() => setError(null)}>
        <div className="workspace-form-header">
          <h2 id={titleId}>{title}</h2>
          <button type="button" className="icon-btn" disabled={busy} onClick={onClose}
            aria-label={t("Close", "Закрыть", "Yopish")}>
            <X />
          </button>
        </div>
        {email ? (
          <>
            <p className="mt-2 text-sm text-[var(--muted)]">
              {t("Use at least 6 characters.", "Используйте не менее 6 символов.", "Kamida 6 ta belgi kiriting.")}
            </p>
            <fieldset className="workspace-fields" disabled={busy}>
              <PasswordField id="current-password" name="current" autoComplete="current-password"
                label={t("Current password", "Текущий пароль", "Joriy parol")}
                error={error?.field === "current" ? error.message : undefined} />
              <PasswordField id="new-password" name="next" autoComplete="new-password"
                label={t("New password", "Новый пароль", "Yangi parol")}
                error={error?.field === "next" ? error.message : undefined} />
              <PasswordField id="confirm-password" name="confirm" autoComplete="new-password"
                label={t("Confirm new password", "Подтвердите новый пароль", "Yangi parolni tasdiqlang")}
                error={error?.field === "confirm" ? error.message : undefined} />
            </fieldset>
            {error && !error.field && <p className="mt-3" role="alert">{error.message}</p>}
          </>
        ) : (
          <p className="mt-4">{t("Sign in to your demo account on this device to change your password.",
            "Чтобы изменить пароль, войдите в демо-аккаунт на этом устройстве.",
            "Parolni o‘zgartirish uchun shu qurilmada demo hisobingizga kiring.")}</p>
        )}
        <div className="workspace-actions">
          <button className="secondary-btn" type="button" onClick={onClose} disabled={busy}>
            {t("Cancel", "Отмена", "Bekor qilish")}
          </button>
          {email ? (
            <button className="primary-btn" type="submit" disabled={busy}>
              {busy ? t("Saving…", "Сохранение…", "Saqlanmoqda…") : title}
            </button>
          ) : (
            <Link className="primary-btn" to="/login">{t("Sign In", "Войти", "Kirish")}</Link>
          )}
        </div>
      </form>
    </Dialog>
  );
}
