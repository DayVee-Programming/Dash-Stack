import Dialog from "@mui/material/Dialog";
import { Trash2, X } from "lucide-react";
import { useId, useState, type FormEvent, type ReactNode } from "react";
import { usePreferences } from "@/contexts/Preferences";
import "./workspace.scss";

type WorkspaceDialogProps = {
  children: ReactNode;
  title: string;
  onClose: () => void;
  onSave: (data: FormData) => void;
  onDelete?: () => void;
  busy?: boolean;
};

export default function WorkspaceDialog({
  children,
  title,
  onClose,
  onSave,
  onDelete,
  busy,
}: WorkspaceDialogProps) {
  const { t } = usePreferences();
  const id = useId();
  const [confirm, setConfirm] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!busy) onSave(new FormData(event.currentTarget));
  }

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm" aria-labelledby={id}>
      <form className="workspace-form" onSubmit={submit}>
        <div className="workspace-form-header">
          <h2 id={id}>{title}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label={t("Close", "Закрыть", "Yopish")}>
            <X size={20} />
          </button>
        </div>
        <div className="workspace-fields">{children}</div>
        <div className="workspace-actions">
          {onDelete && (
            <button
              type="button"
              className="delete-record"
              onClick={() => setConfirm(true)}
              aria-label={t("Delete", "Удалить", "O‘chirish")}
            >
              <Trash2 size={18} />
            </button>
          )}
          <button type="button" className="secondary-btn" onClick={onClose}>
            {t("Cancel", "Отмена", "Bekor qilish")}
          </button>
          <button type="submit" className="primary-btn" disabled={busy}>
            {t("Save", "Сохранить", "Saqlash")}
          </button>
        </div>
      </form>
      {onDelete && confirm && (
        <Dialog open onClose={() => setConfirm(false)} aria-label={t("Delete", "Удалить", "O‘chirish")}>
          <div className="workspace-form">
            <p>{t("Delete this item permanently?", "Удалить эту запись навсегда?", "Bu yozuv butunlay o‘chirilsinmi?")}</p>
            <div className="workspace-actions">
              <button className="secondary-btn" onClick={() => setConfirm(false)} autoFocus>
                {t("Cancel", "Отмена", "Bekor qilish")}
              </button>
              <button className="primary-btn delete-confirm" onClick={onDelete}>
                {t("Delete", "Удалить", "O‘chirish")}
              </button>
            </div>
          </div>
        </Dialog>
      )}
    </Dialog>
  );
}
