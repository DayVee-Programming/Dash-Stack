import { Eye, EyeOff } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { usePreferences } from "@/contexts/Preferences";

type PasswordFieldProps = {
  id: string;
  name: string;
  label: string;
  autoComplete: "current-password" | "new-password" | "off";
  error?: string;
};

export default function PasswordField({ id, name, label, autoComplete, error }: PasswordFieldProps) {
  const { t } = usePreferences();
  const input = useRef<HTMLInputElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (error) input.current?.focus();
  }, [error]);

  const toggleLabel = visible
    ? t("Hide password", "Скрыть пароль", "Parolni yashirish")
    : t("Show password", "Показать пароль", "Parolni ko‘rsatish");

  return (
    <div className="wide">
      <label htmlFor={id}>{label}</label>
      <div className="relative">
        <input ref={input} id={id} name={name} className="field !pr-12" type={visible ? "text" : "password"}
          required minLength={6} autoComplete={autoComplete} placeholder="••••••••"
          aria-invalid={!!error} aria-describedby={error ? id + "-error" : undefined} />
        <button type="button" className="icon-btn absolute right-2 top-1/2 -translate-y-1/2"
          aria-label={`${toggleLabel} (${label})`} aria-controls={id} onClick={() => setVisible(!visible)}>
          {visible ? <EyeOff /> : <Eye />}
        </button>
      </div>
      {error && <p role="alert" id={id + "-error"} className="mt-1 text-sm">{error}</p>}
    </div>
  );
}
