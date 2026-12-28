import { uzMonths } from "@/utils/dates";
import { useState } from "react";
import { Popover } from "@mui/material";
import { usePreferences } from "@/contexts/Preferences";
import { emptyFilters, orderDate, useOrderLabels, type Filters } from "./orders";
import funnel from "./assets/filter.svg";
import reset from "./assets/reset.svg";
import down from "./assets/down.svg";
import monthArrows from "./assets/month.svg";

type Props = {
  value: Filters;
  onChange: (value: Filters) => void;
};

function OrderFilters({ value, onChange }: Props) {
  const { t, language } = usePreferences();
  const labels = useOrderLabels();
  const [active, setActive] = useState<{ key: keyof Filters; anchor: HTMLButtonElement } | null>(null);
  const [draft, setDraft] = useState<string[]>([]);
  const [month, setMonth] = useState(new Date(2019, 1, 1));

  const fields = {
    date: t("Date", "Дата", "Sana"),
    type: t("Order Type", "Тип заказа", "Buyurtma turi"),
    status: t("Order Status", "Статус заказа", "Buyurtma holati"),
  };
  const options = active && active.key !== "date" ? labels[active.key] : null;

  function openFilter(key: keyof Filters, anchor: HTMLButtonElement) {
    setDraft(value[key]);
    setActive({ key, anchor });
  }

  function toggle(option: string) {
    setDraft((current) => current.includes(option)
      ? current.filter((item) => item !== option)
      : [...current, option]);
  }

  function summary(key: keyof Filters) {
    const selected = value[key];
    if (!selected.length) return fields[key];
    if (selected.length > 1) return `${fields[key]} (${selected.length})`;
    if (key === "date") return orderDate(selected[0], language);
    const names: Record<string, string> = labels[key];
    return names[selected[0]];
  }

  function apply() {
    if (!active) return;
    onChange({ ...value, [active.key]: draft });
    setActive(null);
  }

  return (
    <div className="order-filters">
      <div className="order-filter-title">
        <img src={funnel} alt="" />
        {t("Filter By", "Фильтры", "Filtr")}
      </div>
      {(["date", "type", "status"] as const).map((key) => (
        <button
          key={key}
          className={value[key].length ? "selected" : ""}
          aria-label={value[key].length ? fields[key] + ": " + summary(key) : fields[key]}
          aria-haspopup="dialog"
          aria-expanded={active?.key === key}
          onClick={(event) => openFilter(key, event.currentTarget)}
        >
          {summary(key)}
          <img src={down} alt="" />
        </button>
      ))}
      <button
        className="order-filter-reset"
        onClick={() => {
          onChange(emptyFilters);
          setMonth(new Date(2019, 1, 1));
        }}
      >
        <img src={reset} alt="" />
        {t("Reset Filter", "Сбросить", "Filtrni tozalash")}
      </button>
      <Popover
        open={!!active}
        anchorEl={active?.anchor}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        transformOrigin={{ vertical: "top", horizontal: "center" }}
        onClose={() => setActive(null)}
        slotProps={{ paper: {
          className: "order-filter-panel",
          role: "dialog",
          "aria-label": active ? fields[active.key] : undefined,
        } }}
      >
        {options ? (
          <div className="order-options">
            <h2>
              {active?.key === "type"
                ? t("Select Order Type", "Выберите тип заказа", "Buyurtma turini tanlang")
                : t("Select Order Status", "Выберите статус заказа", "Buyurtma holatini tanlang")}
            </h2>
            <div>
              {Object.entries(options).map(([key, label]) => (
                <button
                  key={key}
                  aria-pressed={draft.includes(key)}
                  onClick={() => toggle(key)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <OrderCalendar month={month} onChange={setMonth} selection={draft} onSelect={toggle} />
        )}
        <div className="order-filter-footer">
          <p>
            {t(
              "You can choose multiple options.",
              "Можно выбрать несколько вариантов.",
              "Bir nechta variantni tanlashingiz mumkin.",
            )}
          </p>
          <button className="primary-btn" onClick={apply}>
            {t("Apply Now", "Применить", "Qo‘llash")}
          </button>
        </div>
      </Popover>
    </div>
  );
}

type CalendarProps = {
  month: Date;
  onChange: (month: Date) => void;
  selection: string[];
  onSelect: (date: string) => void;
};

function OrderCalendar({ month, onChange, selection, onSelect }: CalendarProps) {
  const { t, language } = usePreferences();
  const year = month.getFullYear();
  const index = month.getMonth();
  const first = month.getDay();
  const total = new Date(year, index + 1, 0).getDate();
  const cells = Math.ceil((total + first) / 7) * 7;
  const dateLabel = new Intl.DateTimeFormat(language, { dateStyle: "long" });
  const weekday = new Intl.DateTimeFormat(language, { weekday: "short" });

  return (
    <div className="order-calendar">
      <div className="flex items-center justify-between gap-2">
        <h2 aria-live="polite">
          {language === "uz"
            ? `${uzMonths[index]} ${year}`
            : month.toLocaleDateString(language, { month: "long", year: "numeric" })}
        </h2>
        <div className="commerce-actions">
          <img src={monthArrows} alt="" />
          <button
            aria-label={t("Previous month", "Предыдущий месяц", "Oldingi oy")}
            onClick={() => onChange(new Date(year, index - 1, 1))}
          />
          <button
            aria-label={t("Next month", "Следующий месяц", "Keyingi oy")}
            onClick={() => onChange(new Date(year, index + 1, 1))}
          />
        </div>
      </div>
      <div className="order-days">
        {Array.from({ length: 7 }, (_, day) => (
          <span key={day}>
            {language === "uz"
              ? ["Yak", "Du", "Se", "Cho", "Pay", "Ju", "Sha"][day]
              : weekday.format(new Date(2023, 0, day + 1))}
          </span>
        ))}
        {Array.from({ length: cells }, (_, cell) => {
          const number = cell - first + 1;
          const day = new Date(year, index, number);
          const key = new Date(Date.UTC(year, index, number)).toISOString().slice(0, 10);
          return (
            <button
              key={key}
              disabled={number < 1 || number > total}
              aria-label={language === "uz" ? orderDate(key, language) : dateLabel.format(day)}
              aria-pressed={selection.includes(key)}
              onClick={() => onSelect(key)}
            >
              {day.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default OrderFilters;
