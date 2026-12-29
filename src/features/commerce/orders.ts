import { uzMonths } from "@/utils/dates";
import { useMessages } from "@/locales";

export type Filters = {
  date: string[];
  type: string[];
  status: string[];
};

export const emptyFilters: Filters = { date: [], type: [], status: [] };

export function useOrderLabels() {
  const msg = useMessages();
  return {
    type: {
      health: msg("orders.type.health"),
      book: msg("orders.type.book"),
      services: msg("orders.type.services"),
      fashion: msg("orders.type.fashion"),
      home: msg("orders.type.home"),
      electric: msg("orders.type.electric"),
      mobile: msg("orders.type.mobile"),
      watch: msg("orders.type.watch"),
    },
    status: {
      completed: msg("orders.status.completed"),
      processing: msg("orders.status.processing"),
      rejected: msg("orders.status.rejected"),
      hold: msg("orders.status.hold"),
      transit: msg("orders.status.transit"),
    },
  };
}

type Labels = ReturnType<typeof useOrderLabels>;
export type OrderStatus = keyof Labels["status"];
export type OrderType = keyof Labels["type"];
export type Order = {
  id: string;
  name: string;
  address: string;
  date: string;
  type: OrderType;
  status: OrderStatus;
};

const sample: [string, string, string, OrderType, OrderStatus][] = [
  ["Christine Brooks", "089 Kutch Green Apt. 448", "2019-09-04", "electric", "completed"],
  ["Rosie Pearson", "979 Immanuel Ferry Suite 526", "2019-05-28", "book", "processing"],
  ["Darrell Caldwell", "8587 Frida Ports", "2019-11-23", "health", "rejected"],
  ["Gilbert Johnston", "768 Destiny Lake Suite 600", "2019-02-05", "mobile", "completed"],
  ["Alan Cain", "042 Mylene Throughway", "2019-07-29", "watch", "processing"],
  ["Alfred Murray", "543 Weimann Mountain", "2019-08-15", "health", "completed"],
  ["Maggie Sullivan", "New Scottieberg", "2019-12-21", "watch", "processing"],
  ["Rosie Todd", "New Jon", "2019-04-30", "health", "hold"],
  ["Dollie Hines", "124 Lyla Forge Suite 975", "2019-01-09", "book", "transit"],
];

const categories: OrderType[] = ["home", "watch", "fashion", "mobile", "electric", "book", "health", "services"];
const statuses: OrderStatus[] = ["completed", "processing", "rejected", "hold", "transit"];

// Preserve the nine reference rows and generate a stable, filterable demo history.
export const orders: Order[] = Array.from({ length: 78 }, (_, index) => {
  const [name, address, date, type, status] = sample[index % sample.length];
  const id = String(index + 1).padStart(5, "0");
  if (index < sample.length) return { id, name, address, date, type, status };
  return {
    id,
    name,
    address,
    date: new Date(Date.UTC(2019, 1, 14 + (index - sample.length) * 4)).toISOString().slice(0, 10),
    type: categories[index % categories.length],
    status: statuses[index % statuses.length],
  };
});

export function orderDate(date: string, language: string) {
  if (language === "uz") {
    const [year, month, day] = date.split("-");
    return `${day} ${uzMonths[Number(month) - 1]} ${year}`;
  }
  return new Date(date + "T00:00:00Z").toLocaleDateString(language === "en" ? "en-GB" : language, {
    day: "2-digit", month: "short", year: "numeric", timeZone: "UTC",
  });
}
