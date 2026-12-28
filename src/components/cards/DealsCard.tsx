import { dateFormatter } from "@/utils/dates";
import { usePreferences } from "@/contexts/Preferences";
import { useState } from "react";
import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import ProductImage from "@/components/images/ProductImage";

function createData(
  name: string,
  location: string,
  date: string,
  piece: string,
  amount: string,
  status: string
) {
  return { name, location, date, piece, amount, status };
}

// Table data
const data = [
  createData(
    "Apple Watch",
    "6096 Marjolaine Landing",
    "12.09.2025 - 12.53 PM",
    "423",
    "$34,295",
    "Delivered"
  ),
  createData(
    "Lenovo Laptop",
    "1222 Washington River",
    "11.09.2025 - 11.53 PM",
    "323",
    "$14,295",
    "Pending"
  ),
  createData(
    "Apple iPhone",
    "3450 LA Heels",
    "12.10.2025 - 10.53 PM",
    "123",
    "$2,295",
    "Rejected"
  ),
];

const DealsCard = () => {
  const { t, locale } = usePreferences();
  const [month, setMonth] = useState("all");
  const title = t("Deals Details", "Детали сделок", "Bitim tafsilotlari");
  const statuses: Record<string, string> = {
    Delivered: t("Delivered", "Доставлено", "Yetkazildi"),
    Pending: t("Pending", "Ожидает", "Kutilmoqda"),
    Rejected: t("Rejected", "Отклонено", "Rad etildi"),
  };
  const headerLabels = [
    t("Product Name", "Товар", "Mahsulot"),
    t("Location", "Адрес", "Manzil"),
    t("Date - Time", "Дата и время", "Sana va vaqt"),
    t("Piece", "Количество", "Soni"),
    t("Amount", "Сумма", "Summa"),
    t("Status", "Статус", "Holat"),
  ];
  const months = [...new Set(data.map(row => row.date.slice(3, 10)))];
  const rows = data.filter(row => month === "all" || row.date.slice(3, 10) === month);
  const formatMonth = (key: string) => {
    const [number, year] = key.split(".");
    return dateFormatter(locale, { month: "long", year: "numeric" }).format(new Date(+year, +number - 1, 1));
  };
  return (
    <div className="deals-card">
      <div className="deals-card-heading">
        <h2 className="deals-card-heading-title">{title}</h2>
        <div className="select">
          <select aria-label={t("Month", "Месяц", "Oy")} value={month} onChange={e => setMonth(e.target.value)}>
            <option value="all">{t("All months", "Все месяцы", "Barcha oylar")}</option>
            {months.map(key => <option key={key} value={key}>{formatMonth(key)}</option>)}
          </select>
        </div>
      </div>
      <TableContainer className="table-container" component={Paper}>
        <Table className="table" sx={{ minWidth: 600 }} aria-label={title}>
          <TableHead>
            <TableRow>
              {headerLabels.map(label => <TableCell key={label}>{label}</TableCell>)}
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map(row => (
              <TableRow key={row.date} sx={{ "&:last-child td, &:last-child th": { border: 0 } }}>
                <TableCell component="th" scope="row">
                  <figure className="profile">
                    <ProductImage />
                  </figure>
                  <span className="profile-span">{row.name}</span>
                </TableCell>
                <TableCell data-label={headerLabels[1]}>{row.location}</TableCell>
                <TableCell data-label={headerLabels[2]}>{row.date}</TableCell>
                <TableCell data-label={headerLabels[3]}>{row.piece}</TableCell>
                <TableCell data-label={headerLabels[4]}>{row.amount}</TableCell>
                <TableCell data-label={headerLabels[5]}>
                  <span className={`status ${row.status}`}>{statuses[row.status]}</span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </div>
  );
};

export default DealsCard;
