import { useId, type ReactNode } from "react";
import { Button, Dialog, DialogActions, DialogContent, DialogTitle } from "@mui/material";
import { useMessages } from "@/locales";

type Props = {
  title: string;
  children?: ReactNode;
  onCancel: () => void;
  onConfirm: () => void;
};

export default function ConfirmDialog({ title, children, onCancel, onConfirm }: Props) {
  const id = useId();
  const msg = useMessages();
  return (
    <Dialog open onClose={onCancel} aria-labelledby={id} aria-describedby={children ? id + "-body" : undefined}>
      <DialogTitle id={id}>{title}</DialogTitle>
      {children && <DialogContent id={id + "-body"}>{children}</DialogContent>}
      <DialogActions>
        <Button autoFocus onClick={onCancel}>{msg("common.cancel")}</Button>
        <Button color="error" variant="contained" onClick={onConfirm}>{msg("common.delete")}</Button>
      </DialogActions>
    </Dialog>
  );
}
