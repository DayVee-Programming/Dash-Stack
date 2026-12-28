import { dateFormatter } from "@/utils/dates";
import { useState, type FormEvent } from "react";
import { Dialog, DialogTitle, DialogContent, DialogActions } from "@mui/material";
import { Printer, Send } from "lucide-react";
import PageContent from "@/components/contents/PageContent";
import { usePreferences } from "@/contexts/Preferences";
import { useStoredState } from "@/utils/useStoredState";

export default function InvoicePage() {
  const { t, locale } = usePreferences();
  const [open, setOpen] = useState(false);
  const [recipient, setRecipient] = useStoredState("dashstack.invoiceRecipient", "");
  const rows = [
    { title: t("Children Toy", "Детская игрушка", "Bolalar o‘yinchog‘i"), price: 20, count: 4 },
    { title: t("Makeup", "Косметика", "Pardoz vositalari"), price: 50, count: 4 },
    { title: t("Asus Laptop", "Ноутбук Asus", "Asus noutbuki"), price: 100, count: 5 },
    { title: "iPhone X", price: 1000, count: 4 },
  ];
  const total = rows.reduce((sum, row) => sum + row.count * row.price, 0);
  const money = new Intl.NumberFormat(locale, {
    style: "currency", currency: "USD", maximumFractionDigits: 0,
  });
  const headings = [
    t("Serial No.", "Номер", "Tartib raqami"), t("Description", "Описание", "Tavsif"),
    t("Quantity", "Количество", "Miqdor"), t("Base Cost", "Цена", "Narxi"),
    t("Total Cost", "Стоимость", "Qiymati"),
  ];
  const grandTotal = t("Total", "Итого", "Jami") + " = " + money.format(total);
  const title = t("Invoice", "Счёт", "Hisob-faktura");
  const items = rows.map(row => row.title + " × " + row.count + " — " + money.format(row.price * row.count));
  const date = (day: number, month: number) =>
    dateFormatter(locale, { dateStyle: "medium" }).format(new Date(2018, month - 1, day));

  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const address = String(new FormData(event.currentTarget).get("email")).trim();
    setRecipient(address);
    const params = new URLSearchParams({
      subject: title + " · Anthony James",
      body: ["Anthony James", "", ...items, "", grandTotal, "Alaina Admin"].join("\n"),
    });
    setOpen(false);
    window.location.href = "mailto:" + encodeURIComponent(address) + "?" + params.toString().replaceAll("+", "%20");
  }

  return (
    <PageContent title={title}>
      <section className="panel invoice-panel">
        <div className="invoice-addresses">
          <div>
            <p>{t("Invoice From", "Отправитель", "Yuboruvchi")}</p>
            <h2>Alaina Admin</h2>
            <p>Eastleigh, Cyprus</p>
          </div>
          <div>
            <p>{t("Invoice To", "Получатель", "Qabul qiluvchi")}</p>
            <h2>Anthony James</h2>
            <p>Lake Orionborough, Nepal</p>
          </div>
          <div>
            <p>{t("Invoice date", "Дата счёта", "Hisob sanasi")} · {date(12, 11)}</p>
            <p className="mt-3">{t("Due date", "Срок оплаты", "To‘lov muddati")} · {date(25, 11)}</p>
          </div>
        </div>
        <div className="table-scroll">
          <table className="data-table">
            <thead><tr>{headings.map(heading => <th key={heading}>{heading}</th>)}</tr></thead>
            <tbody>
              {rows.map((item, index) => (
                <tr key={item.title}>
                  <td>{index + 1}</td><td>{item.title}</td><td>{item.count}</td>
                  <td>{money.format(item.price)}</td><td>{money.format(item.price * item.count)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="invoice-footer">
          <strong>{grandTotal}</strong>
          <div className="invoice-buttons flex gap-3">
            <button className="secondary-btn" aria-label={t("Print", "Печать", "Chop etish")} onClick={() => window.print()}><Printer /></button>
            <button className="primary-btn" onClick={() => setOpen(true)}>
              {t("Send", "Отправить", "Yuborish")} <Send />
            </button>
          </div>
        </div>
      </section>
      <Dialog open={open} onClose={() => setOpen(false)} aria-label={title} fullWidth maxWidth="xs">
        <form onSubmit={send}>
          <DialogTitle>{title}</DialogTitle>
          <DialogContent>
            <label>{t("Recipient email", "Почта получателя", "Qabul qiluvchining pochtasi")}
              <input className="field mt-2" type="email" name="email" required defaultValue={recipient} />
            </label>
          </DialogContent>
          <DialogActions>
            <button className="secondary-btn" type="button" onClick={() => setOpen(false)}>{t("Cancel", "Отмена", "Bekor qilish")}</button>
            <button className="primary-btn" type="submit">{t("Open mail app", "Открыть почту", "Pochtani ochish")}</button>
          </DialogActions>
        </form>
      </Dialog>
    </PageContent>
  );
}
