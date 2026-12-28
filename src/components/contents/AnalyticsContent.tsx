import { useEffect, useRef, useState } from "react";
import {
  Chart, ArcElement, BarElement, BarController, DoughnutController, Filler,
  CategoryScale, LinearScale, LineController, LineElement, PointElement, Tooltip,
  type ChartConfiguration,
} from "chart.js";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router";
import { usePreferences } from "@/contexts/Preferences";
import { useCatalog } from "@/features/commerce/useCatalog";
import { productName } from "@/features/commerce/productLabels";
import { productImages } from "@/data/products";
import { uzMonths } from "@/utils/dates";

Chart.register(ArcElement, BarElement, BarController, DoughnutController, Filler,
  CategoryScale, LinearScale, LineController, LineElement, PointElement, Tooltip);

function Graph({ config, label }: { config: ChartConfiguration; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    const chart = new Chart(ref.current, config);
    return () => chart.destroy();
  }, [config]);

  return <div className="graph-frame"><canvas ref={ref} role="img" aria-label={label} /></div>;
}

function FeaturedProduct() {
  const { t, locale } = usePreferences();
  const { products } = useCatalog();
  const [position, setPosition] = useState(0);
  const featured = products.filter(product => product.stock > 0);
  const current = featured[position % featured.length];
  const title = t("Featured Product", "Популярный товар", "Tanlangan mahsulot");

  return (
    <section className="panel featured-product">
      <h2>{title}</h2>
      {current ? (
        <>
          <div className="featured-preview">
            <button className="icon-btn" disabled={featured.length === 1}
              aria-label={t("Previous product", "Предыдущий товар", "Oldingi mahsulot")}
              onClick={() => setPosition((position + featured.length - 1) % featured.length)}>
              <ChevronLeft />
            </button>
            <img alt="" src={productImages[current.images[0]]} />
            <button className="icon-btn" disabled={featured.length === 1}
              aria-label={t("Next product", "Следующий товар", "Keyingi mahsulot")}
              onClick={() => setPosition((position + 1) % featured.length)}>
              <ChevronRight />
            </button>
          </div>
          <Link to={"/products?q=" + encodeURIComponent(productName(current, t))} aria-live="polite">
            {productName(current, t)}
            <strong>{current.price.toLocaleString(locale, { style: "currency", currency: "USD" })}</strong>
          </Link>
        </>
      ) : <Link to="/products/stock">{t("Update inventory", "Обновить склад", "Zaxirani yangilash")}</Link>}
    </section>
  );
}

const monthlySales = [
  [25, 45, 36, 42, 62, 39, 48, 72, 53, 61, 49, 73],
  [21, 27, 36, 29, 47, 22, 58, 36, 39, 46, 48, 59],
  [16, 26, 22, 34, 32, 14, 39, 22, 33, 27, 29, 44],
];

export default function AnalyticsContent() {
  const { t, locale, theme } = usePreferences();
  const [month, setMonth] = useState(9);
  const endYear = 2025;
  const months = Array.from({ length: 12 }, (_, i) => new Date(endYear, month - 11 + i, 1));
  const revenue = t("Revenue", "Выручка", "Daromad");
  const sales = t("Sales", "Продажи", "Savdo");
  const profit = t("Profit", "Прибыль", "Foyda");
  const customers = t("Customers", "Клиенты", "Mijozlar");
  const analysis = t("Sales Analytics", "Анализ продаж", "Savdo tahlili");
  const tickColor = theme === "dark" ? "#bfcbdf" : "#646669";
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false }, title: { display: false } },
  };
  const ringOptions = { ...options, cutout: "75%" } satisfies ChartConfiguration<"doughnut">["options"];
  const monthName = (index: number) => locale.startsWith("uz")
    ? uzMonths[index]
    : new Date(endYear, index, 1).toLocaleString(locale, { month: "long" });

  const labels = months.map(date => monthName(date.getMonth()).slice(0, 3));
  const series = monthlySales.map(values => months.map(date => values[date.getMonth()]));
  const comparison = months.slice(-6);
  function period(offset: number) {
    const first = comparison[0].getFullYear() - offset;
    const last = endYear - offset;
    return first === last ? String(last) : `${first}–${last}`;
  }
  const returning = 1420 + (month - 9) * 43;
  const fresh = 34249 + (month - 9) * 239;

  return (
    <div className="analytics-content">
      <section className="panel revenue-chart">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2>{revenue}</h2>
          <select className="secondary-btn" aria-label={t("Month", "Месяц", "Oy")}
            value={month} onChange={event => setMonth(Number(event.target.value))}>
            {monthlySales[0].map((_, i) => <option value={i} key={i}>{monthName(i)}</option>)}
          </select>
        </div>
        <Graph label={revenue} config={{
          type: "line",
          data: { labels, datasets: [sales, profit].map((label, index) => ({
            label, data: series[index], tension: 0.42, pointRadius: 3, borderWidth: 2, fill: true,
            borderColor: index ? "#a15cff" : "#ff9066",
            backgroundColor: index ? "#a15cff77" : "#ff90665e",
          })) },
          options: {
            ...options,
            interaction: { intersect: false, mode: "index" },
            scales: {
              x: { ticks: { color: tickColor }, grid: { display: false } },
              y: { beginAtZero: true, ticks: { color: tickColor, callback: amount => "$" + amount + "k" },
                grid: { color: "#95a4ba30" } },
            },
          },
        }} />
        <div className="chart-key"><span>{sales}</span><span>{profit}</span></div>
      </section>
      <div className="analytics-grid">
        <section className="panel">
          <h2>{customers}</h2>
          <Graph label={customers} config={{
            type: "doughnut",
            data: {
              labels: [t("New", "Новые", "Yangi"), t("Repeated", "Повторные", "Takroriy")],
              datasets: [{ data: [fresh, returning], backgroundColor: ["#4880ff","#00b69b"], borderWidth: 0 }],
            },
            options: ringOptions,
          }} />
          <div className="chart-key customers-key">
            <span><strong>{fresh.toLocaleString(locale)}</strong>{t("New", "Новые", "Yangi")}</span>
            <span><strong>{returning.toLocaleString(locale)}</strong>{t("Repeated", "Повторные", "Takroriy")}</span>
          </div>
        </section>
        <FeaturedProduct />
        <section className="panel">
          <h2>{analysis}</h2>
          <Graph label={analysis} config={{
            type: "bar",
            data: { labels: labels.slice(-6), datasets: [1,2].map(index => ({
              label: period(index - 1), data: series[index].slice(-6),
              backgroundColor: index === 1 ? "#4880ff" : "#00b69b", borderRadius: 7, maxBarThickness: 10,
            })) },
            options: { ...options, scales: {
              x: { ticks: { color: tickColor }, grid: { display: false } },
              y: { beginAtZero: true, ticks: { color: tickColor }, grid: { color: "#95a4ba30" } },
            } },
          }} />
          <div className="chart-key customers-key"><span>{period(0)}</span><span>{period(1)}</span></div>
        </section>
      </div>
    </div>
  );
}
