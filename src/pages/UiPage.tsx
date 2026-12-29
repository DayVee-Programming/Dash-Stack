import { useListParams } from "@/utils/useListParams";
import { useEffect, useRef } from "react";
import { Chart as ChartJS, ArcElement, BarElement, BarController, CategoryScale, LinearScale, PieController, DoughnutController, Tooltip } from "chart.js";
import { ListFilter, RotateCcw } from "lucide-react";
import PageContent from "@/components/contents/PageContent";
import { usePreferences } from "@/contexts/Preferences";

ChartJS.register(ArcElement, BarElement, BarController, PieController, DoughnutController, CategoryScale, LinearScale, Tooltip);

type Kind = "bar" | "pie" | "doughnut";
const palettes = [
  ["#4880ff", "#dce6ff", "#f9a8d4", "#7dd3fc"],
  ["#00b69b", "#7bd9c8", "#ffab72", "#ffe8c4"],
  ["#ff9066", "#ffdabd", "#8280ff", "#dad8ff"],
  ["#8280ff", "#bfbbff", "#f93c65", "#ffb9c9"],
  ["#f93c65", "#ffd1d7", "#ffb84a", "#ffecc2"],
  ["#fec53d", "#fae5ae", "#4ad991", "#adf3da"],
];
const bars = [18, 42, 82, 48, 65, 50, 94, 64, 37, 70, 52, 38];
const rings = [[70,30], [55,35,10], [38,22,25,15], [48,52], [70,20,10], [20,15,30,35]];

function ChartSample({ type, index }: { type: Kind; index: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { t, locale } = usePreferences();
  const value = t("Value", "Значение", "Qiymat");

  useEffect(() => {
    if (!canvas.current) return;
    const bar = type === "bar";
    const data = bar ? bars.map((_, i) => bars[(i + index * 3) % bars.length]) : rings[index];
    const chart = new ChartJS(canvas.current, {
      type,
      data: {
        labels: data.map((_, i) => value + " " + (i + 1)),
        datasets: [{
          data,
          backgroundColor: bar ? palettes[index][0] : palettes[index],
          borderWidth: 0,
          borderRadius: bar ? 3 : 0,
          barPercentage: .7,
        }],
      },
      options: {
        locale,
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        cutout: type === "doughnut" ? "72%" : 0,
        plugins: { legend: { display: false }, title: { display: false } },
        scales: bar ? { x: { display: false }, y: { display: false, beginAtZero: true } } : {},
      },
    });
    return () => chart.destroy();
  }, [index, locale, type, value]);

  return (
    <div className="chart-sample">
      <canvas ref={canvas} role="img" aria-label={value + " " + (index + 1)} />
    </div>
  );
}

export default function UiPage() {
  const { t } = usePreferences();
  const { params, update } = useListParams();
  const groups = [
    { type: "bar", title: t("Bar Chart", "Столбчатые диаграммы", "Ustunli diagrammalar") },
    { type: "pie", title: t("Pie Chart", "Круговые диаграммы", "Doiraviy diagrammalar") },
    { type: "doughnut", title: t("Donut Chart", "Кольцевые диаграммы", "Halqali diagrammalar") },
  ] as const;
  const filter = groups.find(group => group.type === params.get("filter"))?.type ?? "all";
  function setFilter(value: string) {
    update({ filter: value === "all" ? null : value });
  }
  const label = t("Filter by", "Фильтр", "Saralash");
  return (
    <PageContent title={t("UI Elements", "Элементы UI", "UI elementlari")} actions={
      <div className="chart-filter panel">
        <ListFilter />
        <span>{label}</span>
        <select aria-label={label} value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="all">{t("Charts", "Диаграммы", "Diagrammalar")}</option>
          {groups.map(group => <option key={group.type} value={group.type}>{group.title}</option>)}
        </select>
        <button className="icon-btn" aria-label={t("Reset", "Сбросить", "Tiklash")} onClick={() => setFilter("all")}>
          <RotateCcw />
        </button>
      </div>
    }>
      {groups.filter(group => filter === "all" || filter === group.type).map(group => (
        <section key={group.type} className="panel chart-group">
          <h2>{group.title}</h2>
          <div className="chart-gallery">
            {palettes.map(([color], index) => (
              <ChartSample key={color} type={group.type} index={index} />
            ))}
          </div>
        </section>
      ))}
    </PageContent>
  );
}
