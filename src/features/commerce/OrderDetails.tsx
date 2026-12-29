import { Button, Dialog, DialogActions, DialogContent, DialogTitle } from "@mui/material";
import { usePreferences } from "@/contexts/Preferences";
import { useMessages } from "@/locales";
import { orderDate, useOrderLabels, type Order } from "./orders";

export default function OrderDetails({ order, onClose }: { order: Order; onClose: () => void }) {
  const msg = useMessages();
  const labels = useOrderLabels();
  const { language } = usePreferences();
  const fields = [
    [msg("orders.name"), order.name],
    [msg("orders.address"), order.address],
    [msg("orders.date"), orderDate(order.date, language)],
    [msg("orders.type"), labels.type[order.type]],
    [msg("orders.status"), labels.status[order.status]],
  ];

  return (
    <Dialog open onClose={onClose} aria-labelledby="order-details-title" fullWidth maxWidth="xs">
      <DialogTitle id="order-details-title">{msg("orders.id")} #{order.id}</DialogTitle>
      <DialogContent>
        <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-3">
          {fields.map(([name, value]) => (
            <div key={name} className="contents">
              <dt className="text-[var(--muted)]">{name}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </DialogContent>
      <DialogActions><Button onClick={onClose}>{msg("common.close")}</Button></DialogActions>
    </Dialog>
  );
}
