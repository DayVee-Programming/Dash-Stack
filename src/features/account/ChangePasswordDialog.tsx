import { useMessages } from "@/locales";
import Dialog from "@mui/material/Dialog";
import { X } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { Link } from "react-router";
import { toast } from "react-toastify";
import "@/features/workspace/workspace.scss";
import PasswordField from "./PasswordField";
import { useDemoAccount } from "./useDemoAccount";

type PasswordError = { field?: "current" | "next" | "confirm"; message: string };

export default function ChangePasswordDialog({ onClose }: { onClose: () => void }) {
  const msg = useMessages();
  const { email, changePassword } = useDemoAccount();
  const titleId = useId();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<PasswordError | null>(null);
  const title = msg("header.changePassword");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !email) return;
    const data = new FormData(event.currentTarget);
    const current = String(data.get("current"));
    const next = String(data.get("next"));
    const confirm = String(data.get("confirm"));

    if (next !== confirm) {
      setError({ field: "confirm", message: msg("password.passwordsDoNotMatch") });
      return;
    }
    if (current === next) {
      setError({ field: "next", message: msg("password.chooseAPasswordDifferentFromYourCurrentOne") });
      return;
    }

    setBusy(true);
    try {
      const changed = await changePassword(current, next);
      if (!changed) {
        setError({ field: "current", message: msg("password.currentPasswordIsIncorrect") });
        return;
      }
      toast.success(msg("password.passwordChanged"));
      onClose();
    } catch {
      setError({ message: msg("password.couldntChangeYourPasswordPleaseTryAgain") });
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
            aria-label={msg("common.close")}>
            <X />
          </button>
        </div>
        {email ? (
          <>
            <p className="mt-2 text-sm text-[var(--muted)]">
              {msg("password.useAtLeast6Characters")}
            </p>
            <fieldset className="workspace-fields" disabled={busy}>
              <PasswordField id="current-password" name="current" autoComplete="current-password"
                label={msg("password.currentPassword")}
                error={error?.field === "current" ? error.message : undefined} />
              <PasswordField id="new-password" name="next" autoComplete="new-password"
                label={msg("password.newPassword")}
                error={error?.field === "next" ? error.message : undefined} />
              <PasswordField id="confirm-password" name="confirm" autoComplete="new-password"
                label={msg("password.confirmNewPassword")}
                error={error?.field === "confirm" ? error.message : undefined} />
            </fieldset>
            {error && !error.field && <p className="mt-3" role="alert">{error.message}</p>}
          </>
        ) : (
          <p className="mt-4">{msg("password.signInHint")}</p>
        )}
        <div className="workspace-actions">
          <button className="secondary-btn" type="button" onClick={onClose} disabled={busy}>
            {msg("common.cancel")}
          </button>
          {email ? (
            <button className="primary-btn" type="submit" disabled={busy}>
              {busy ? msg("password.saving") : title}
            </button>
          ) : (
            <Link className="primary-btn" to="/login">{msg("password.signIn")}</Link>
          )}
        </div>
      </form>
    </Dialog>
  );
}
