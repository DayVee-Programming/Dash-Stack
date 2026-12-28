import { usePreferences } from "@/contexts/Preferences";
import { orderDate, useOrderLabels, type Order } from "./orders";

function OrdersTable({ rows }: { rows: Order[] }) {
  const { t, language } = usePreferences();
  const labels = useOrderLabels();
  const headings = [
    "ID",
    t("Name", "Имя", "Ism"),
    t("Address", "Адрес", "Manzil"),
    t("Date", "Дата", "Sana"),
    t("Type", "Тип", "Tur"),
    t("Status", "Статус", "Holat"),
  ];
  const shortTypes = {
    ...labels.type,
    electric: t("Electric", "Электроника", "Elektronika"),
    health: t("Medicine", "Медицина", "Tibbiyot"),
    watch: t("Watch", "Часы", "Soat"),
    mobile: t("Mobile", "Телефон", "Telefon"),
    book: t("Book", "Книга", "Kitob"),
  };

  return (
    <div className="table-scroll commerce-table">
      <table className="data-table orders-table" aria-label={t("Order Lists", "Заказы", "Buyurtmalar")}>
        <thead>
          <tr>
            {headings.map((heading) => <th key={heading} scope="col">{heading}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td data-label={headings[0]}>{row.id}</td>
              <td data-label={headings[1]}>{row.name}</td>
              <td data-label={headings[2]}>{row.address}</td>
              <td data-label={headings[3]}><time dateTime={row.date}>{orderDate(row.date, language)}</time></td>
              <td data-label={headings[4]}>{shortTypes[row.type]}</td>
              <td data-label={headings[5]}>
                <span className="order-status" data-status={row.status}>
                  {labels.status[row.status]}
                </span>
              </td>
            </tr>
          ))}
          {!rows.length && (
            <tr>
              <td colSpan={6} className="!text-center">
                {t("No matching orders", "Заказы не найдены", "Buyurtmalar topilmadi")}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default OrdersTable;
