import { useMessages } from "@/locales";
import EmptyState from "@/ui/EmptyState";
import ScrollTable from "@/ui/ScrollTable";
import SortHeader from "@/ui/SortHeader";
import { usePreferences } from "@/contexts/Preferences";
import { orderDate, useOrderLabels, type Order } from "./orders";

type Props = {
  rows: Order[];
  sort?: keyof Order;
  descending?: boolean;
  onSort?: (key: keyof Order) => void;
  onSelect?: (id: string) => void;
};

function OrdersTable({ rows, sort, descending, onSort, onSelect }: Props) {
  const { language } = usePreferences();
  const msg = useMessages();
  const labels = useOrderLabels();
  const headings = ["id", "name", "address", "date", "type", "status"] as const;
  const shortTypes = {
    ...labels.type,
    electric: msg("orders.short.electric"),
    health: msg("orders.short.health"),
    watch: msg("orders.short.watch"),
    mobile: msg("orders.short.mobile"),
    book: msg("orders.short.book"),
  };

  return (
    <ScrollTable wrapperClass="commerce-table" className="orders-table" label={msg("orders.table")}>
      <thead>
        <tr>
          {headings.map(key => (
            <SortHeader key={key} label={msg(`orders.${key}`)}
              direction={sort === key ? (descending ? "descending" : "ascending") : undefined}
              onSort={onSort && (() => onSort(key))} />
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.id}>
            <td>
              {onSelect ? (
                <button className="underline underline-offset-2" onClick={() => onSelect(row.id)}>
                  {row.id}
                </button>
              ) : row.id}
            </td>
            <td>{row.name}</td>
            <td>{row.address}</td>
            <td><time dateTime={row.date}>{orderDate(row.date, language)}</time></td>
            <td>{shortTypes[row.type]}</td>
            <td>
              <span className="order-status" data-status={row.status}>
                {labels.status[row.status]}
              </span>
            </td>
          </tr>
        ))}
        {!rows.length && <EmptyState columns={6}>{msg("orders.empty")}</EmptyState>}
      </tbody>
    </ScrollTable>
  );
}

export default OrdersTable;
