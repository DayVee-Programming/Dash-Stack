import { dateFormatter } from "@/utils/dates";
import { usePreferences } from "@/contexts/Preferences";
import { dateKey, eventName, type CalendarEvent } from "./events";

type Props = {
  days: Date[];
  events: CalendarEvent[];
  selected: Date;
  onAdd: (day: Date) => void;
  onPreview: (event: CalendarEvent, anchor: HTMLButtonElement) => void;
};

// Reserve one lane per overlapping event, splitting long events at week boundaries.
function weekBars(days: Date[], events: CalendarEvent[]) {
  const occupied: number[] = [];
  const keys = days.map(dateKey);
  const bars = [];
  for (const event of events) {
    const first = keys.findIndex((date) => date >= event.start && date <= event.end);
    if (first === -1) continue;
    const last = keys.filter((date) => date <= event.end).length - 1;
    let lane = occupied.findIndex((end) => end < first);
    if (lane < 0) lane = occupied.length;
    occupied[lane] = last;
    bars.push({ event, first, last, lane });
  }
  return { bars, lanes: occupied.length };
}

export default function CalendarGrid({ days, events, selected, onAdd, onPreview }: Props) {
  const { locale, t } = usePreferences();
  const today = dateKey(new Date());
  const format = dateFormatter(locale, { dateStyle: "full" });
  const weeks = Array.from({ length: days.length / 7 }, (_, i) => days.slice(i * 7, i * 7 + 7));

  return (
    <div className="dates-grid">
      <div className="calendar-weekdays">
        {days.slice(0, 7).map((day) => (
          <span key={day.getDay()}>{locale.startsWith("uz") ? ["Ya", "Du", "Se", "Cho", "Pa", "Ju", "Sha"][day.getDay()] : day.toLocaleDateString(locale, { weekday: "short" })}</span>
        ))}
      </div>
      {weeks.map((week) => {
        const { bars, lanes } = weekBars(week, events);
        return (
          <div className="calendar-week" key={dateKey(week[0])}>
            {week.map((day, index) => (
              <button
                key={dateKey(day)}
                className={day.getMonth() !== selected.getMonth() ? "other-month" : ""}
                style={{ gridColumn: index + 1, gridRow: `1 / span ${lanes + 1}` }}
                aria-label={`${t("Add event", "Добавить событие", "Tadbir qo‘shish")}: ${format.format(day)}`}
                aria-current={dateKey(day) === today ? "date" : undefined}
                onClick={() => onAdd(day)}
              >
                <span>{day.getDate()}</span>
              </button>
            ))}
            {bars.map(({ event, first, last, lane }) => (
              <button
                key={event.id}
                className={`calendar-chip tone-${event.color}`}
                style={{ gridColumn: `${first + 1} / ${last + 2}`, gridRow: lane + 2 }}
                title={eventName(event, t)}
                aria-haspopup="dialog"
                onClick={e => onPreview(event, e.currentTarget)}
              >
                {eventName(event, t)}
              </button>
            ))}
          </div>
        );
      })}
    </div>
  );
}
