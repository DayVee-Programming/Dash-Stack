import { useMessages } from "@/locales";
import ConfirmDialog from "@/ui/ConfirmDialog";
import Dialog from "@mui/material/Dialog";
import { Trash2, X } from "lucide-react";
import { useId, useState, type FormEvent, type ReactNode } from "react";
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
  const msg = useMessages();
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
          <button type="button" className="icon-btn" onClick={onClose} aria-label={msg("common.close")}>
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
              aria-label={msg("common.delete")}
            >
              <Trash2 size={18} />
            </button>
          )}
          <button type="button" className="secondary-btn" onClick={onClose}>
            {msg("common.cancel")}
          </button>
          <button type="submit" className="primary-btn" disabled={busy}>
            {msg("common.save")}
          </button>
        </div>
      </form>
      {onDelete && confirm && (
        <ConfirmDialog title={msg("workspace.confirmDelete")} onCancel={() => setConfirm(false)} onConfirm={onDelete} />
      )}
    </Dialog>
  );
}
