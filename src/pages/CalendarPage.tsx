import { dateFormatter } from "@/utils/dates";
import { useState } from "react";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import PageContent from "@/components/contents/PageContent";
import { usePreferences } from "@/contexts/Preferences";
import { useStoredState } from "@/utils/useStoredState";
import EventAgenda from "@/features/workspace/EventAgenda";
import EventEditor from "@/features/workspace/EventEditor";
import EventPreview from "@/features/workspace/EventPreview";
import CalendarGrid from "@/features/workspace/CalendarGrid";
import {
  changeDays,
  changeMonth,
  dateFromKey,
  dateKey,
  eventName,
  newEvent,
  sampleEvents,
  weekStart,
  type CalendarEvent,
  type View,
} from "@/features/workspace/events";
import "@/features/workspace/calendar.scss";

export default function CalendarPage() {
  const { t, locale } = usePreferences();
  const [events, setEvents] = useStoredState("dashstack.events", sampleEvents);
  const [view, setView] = useState<View>("month");
  const [selected, setSelected] = useState(() => new Date());
  const [editing, setEditing] = useState<CalendarEvent | null>(null);
  const [preview, setPreview] = useState<{ event: CalendarEvent; anchor: HTMLButtonElement } | null>(null);

  const month = view === "month";
  const week = view === "week";
  const start = month
    ? new Date(selected.getFullYear(), selected.getMonth(), 1)
    : week ? weekStart(selected) : selected;
  const end = month ? changeDays(changeMonth(start, 1), -1) : week ? changeDays(start, 6) : start;
  const firstCell = weekStart(start);
  const lastCell = changeDays(weekStart(end), 6);
  const days = [firstCell];
  while (days[days.length - 1] < lastCell) {
    days.push(changeDays(days[days.length - 1], 1));
  }

  const visible = events
    .filter((event) => event.start <= dateKey(end) && event.end >= dateKey(start))
    .sort((a, b) => a.start.localeCompare(b.start) || a.time.localeCompare(b.time));

  const formatter = dateFormatter(locale, {
    year: "numeric", month: "long", day: month ? undefined : "numeric",
  });
  const title = week ? formatter.formatRange(start, end) : formatter.format(selected);
  const views: Record<View, string> = {
    day: t("Day", "День", "Kun"),
    week: t("Week", "Неделя", "Hafta"),
    month: t("Month", "Месяц", "Oy"),
  };

  function step(direction: number) {
    setSelected(month
      ? changeMonth(selected, direction)
      : changeDays(selected, direction * (week ? 7 : 1)));
  }

  function add(day: Date) {
    setEditing(newEvent(dateKey(day)));
  }

  function save(entry: CalendarEvent) {
    setEvents((list) => editing?.id
      ? list.map((event) => event.id === entry.id ? entry : event)
      : [...list, entry]);
    setSelected(dateFromKey(entry.start));
    setEditing(null);
  }

  function remove() {
    setEvents((list) => list.filter((event) => event.id !== editing?.id));
    setEditing(null);
  }

  return (
    <PageContent title={t("Calendar", "Календарь", "Taqvim")}>
      <div className="workspace-calendar">
        <EventAgenda events={visible} onAdd={() => add(selected)} onEdit={setEditing} />
        <section className="panel calendar-board">
          <div className="calendar-toolbar">
            <button className="go-today" onClick={() => setSelected(new Date())}>
              {t("Today", "Сегодня", "Bugun")}
            </button>
            <div className="calendar-period">
              <button className="icon-btn" onClick={() => step(-1)} aria-label={t("Previous", "Назад", "Oldingi")}>
                <ChevronLeft />
              </button>
              <h2 aria-live="polite">{title}</h2>
              <button className="icon-btn" onClick={() => step(1)} aria-label={t("Next", "Вперёд", "Keyingi")}>
                <ChevronRight />
              </button>
            </div>
            <div className="calendar-tabs">
              {(["day", "week", "month"] as const).map((mode) => (
                <button key={mode} aria-pressed={view === mode} onClick={() => setView(mode)}>
                  {views[mode]}
                </button>
              ))}
            </div>
          </div>
          {view === "day" ? (
            <div className="daily-schedule">
              {visible.map((event) => (
                <button key={event.id} onClick={() => setEditing(event)} className={`tone-${event.color}`}>
                  <time>{event.time}</time>
                  <span>
                    <strong>{eventName(event, t)}</strong>
                    {event.address && <span>{event.address}</span>}
                    {event.phone && <span>{event.phone}</span>}
                  </span>
                </button>
              ))}
              {!visible.length && <p>{t("No events for this day", "В этот день нет событий", "Bu kun uchun tadbirlar yo‘q")}</p>}
              <button className="secondary-btn" onClick={() => add(selected)}>
                <Plus size={18} />
                {t("Add New Event", "Добавить событие", "Yangi tadbir qo‘shish")}
              </button>
            </div>
          ) : (
            <CalendarGrid
              days={days}
              events={visible}
              selected={selected}
              onAdd={add}
              onPreview={(event, anchor) => setPreview({ event, anchor })}
            />
          )}
        </section>
      </div>
      {preview && (
        <EventPreview
          event={preview.event}
          anchor={preview.anchor}
          onClose={() => setPreview(null)}
          onEdit={() => {
            setEditing(preview.event);
            setPreview(null);
          }}
        />
      )}
      {editing && (
        <EventEditor
          event={editing}
          onClose={() => setEditing(null)}
          onDelete={remove}
          onSave={save}
        />
      )}
    </PageContent>
  );
}
