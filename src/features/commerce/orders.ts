import { usePreferences } from "@/contexts/Preferences";

export type Filters = {
  date: string[];
  type: string[];
  status: string[];
};

export const emptyFilters: Filters = { date: [], type: [], status: [] };

export function useOrderLabels() {
  const { t } = usePreferences();
  return {
    type: {
      health: t("Health & Medicine", "Здоровье и медицина", "Salomatlik va tibbiyot"),
      book: t("Books & Stationery", "Книги и канцтовары", "Kitob va kanselyariya"),
      services: t("Services & Industry", "Услуги и производство", "Xizmatlar va sanoat"),
      fashion: t("Fashion & Beauty", "Мода и красота", "Moda va go‘zallik"),
      home: t("Home & Living", "Дом и быт", "Uy va ro‘zg‘or"),
      electric: t("Electronics", "Электроника", "Elektronika"),
      mobile: t("Mobile & Phone", "Телефоны", "Telefonlar"),
      watch: t("Accessories", "Аксессуары", "Aksessuarlar"),
    },
    status: {
      completed: t("Completed", "Выполнен", "Bajarildi"),
      processing: t("Processing", "В обработке", "Jarayonda"),
      rejected: t("Rejected", "Отклонён", "Rad etildi"),
      hold: t("On Hold", "Приостановлен", "Kutilmoqda"),
      transit: t("In Transit", "В пути", "Yo‘lda"),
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

// Some browsers ship only the numeric month tokens for Uzbek (e.g. "M02").
export const uzMonths = [
  "yanvar", "fevral", "mart", "aprel", "may", "iyun",
  "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr",
];

export function orderDate(date: string, language: string) {
  if (language === "uz") {
    const [year, month, day] = date.split("-");
    return `${day} ${uzMonths[Number(month) - 1]} ${year}`;
  }
  return new Date(date + "T00:00:00Z").toLocaleDateString(language === "en" ? "en-GB" : language, {
    day: "2-digit", month: "short", year: "numeric", timeZone: "UTC",
  });
}
