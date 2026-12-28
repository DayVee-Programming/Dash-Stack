import { dateFormatter } from "@/utils/dates";
import { useState } from "react";
import { usePreferences } from "@/contexts/Preferences";
import { dateFromKey, eventName, type CalendarEvent } from "./events";
import { portrait } from "./people";

type AgendaProps = {
  events: CalendarEvent[];
  onAdd: () => void;
  onEdit: (event: CalendarEvent) => void;
};

export default function EventAgenda({ events, onAdd, onEdit }: AgendaProps) {
  const { t, locale } = usePreferences();
  const [expanded, setExpanded] = useState(false);
  const dates = dateFormatter(locale, { month: "short", day: "numeric" });
  const times = new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" });
  const visible = expanded ? events : events.slice(0, 4);
  const all = events.length > 4;

  return (
    <aside className="panel calendar-agenda">
      <button className="primary-btn" onClick={onAdd}>
        + {t("Add New Event", "Добавить событие", "Yangi tadbir qo‘shish")}
      </button>
      <h2>{t("You are going to", "Ваши события", "Tadbirlaringiz")}</h2>
      <div className="agenda-list">
        {visible.map((event) => (
          <button key={event.id} className="agenda-entry" onClick={() => onEdit(event)}>
            {event.photo ? (
              <img className="event-cover" src={event.photo} alt="" />
            ) : (
              <span className={`event-cover tone-${event.color}`}>{eventName(event, t)[0]}</span>
            )}
            <span className="agenda-details">
              <strong>{eventName(event, t)}</strong>
              <span>
                {dates.formatRange(dateFromKey(event.start), dateFromKey(event.end))} ·{" "}
                {times.format(new Date(`${event.start}T${event.time}`))}
              </span>
              {event.address && <span>{event.address}</span>}
              {event.attendees.length > 0 && (
                <span className="event-guests">
                  {event.attendees.map((id) => <img key={id} src={portrait(id)} alt="" />)}
                </span>
              )}
            </span>
          </button>
        ))}
        {!events.length && <p>{t("No events", "Нет событий", "Tadbirlar yo‘q")}</p>}
      </div>
      {all && (
        <button className="secondary-btn" onClick={() => setExpanded(!expanded)}>
          {expanded ? t("Show less", "Свернуть", "Kamroq") : t("See more", "Показать ещё", "Ko‘proq ko‘rish")}
        </button>
      )}
    </aside>
  );
}
