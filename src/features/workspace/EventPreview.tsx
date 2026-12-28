import { useId } from "react";
import Popover from "@mui/material/Popover";
import { CalendarDays, MapPin, Pencil, Phone, X } from "lucide-react";
import { usePreferences } from "@/contexts/Preferences";
import { dateFormatter } from "@/utils/dates";
import { dateFromKey, eventName, type CalendarEvent } from "./events";
import { portrait } from "./people";

type Props = {
  event: CalendarEvent;
  anchor: HTMLButtonElement;
  onClose: () => void;
  onEdit: () => void;
};

export default function EventPreview({ event, anchor, onClose, onEdit }: Props) {
  const { t, locale } = usePreferences();
  const title = useId();
  const dates = dateFormatter(locale, { day: "numeric", month: "short", year: "numeric" });
  const time = new Date(`${event.start}T${event.time}`).toLocaleTimeString(locale, {
    hour: "numeric", minute: "2-digit",
  });

  return (
    <Popover open anchorEl={anchor} onClose={onClose}
      anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      transformOrigin={{ vertical: "top", horizontal: "center" }}
      slotProps={{ paper: { className: "event-preview", role: "dialog", "aria-labelledby": title } }}>
      <div className="flex items-start justify-between gap-2">
        <h2 id={title}>{eventName(event, t)}</h2>
        <button className="icon-btn" onClick={onClose} aria-label={t("Close", "Закрыть", "Yopish")}>
          <X />
        </button>
      </div>
      {event.photo && <img className="event-preview-photo" src={event.photo} alt="" />}
      <p>
        <CalendarDays />
        <span>{dates.formatRange(dateFromKey(event.start), dateFromKey(event.end))} · {time}</span>
      </p>
      {event.address && <p><MapPin />{event.address}</p>}
      {event.phone && <p><Phone />{event.phone}</p>}
      {event.attendees.length > 0 && (
        <div className="event-guests">
          {event.attendees.map(id => <img key={id} src={portrait(id)} alt="" />)}
          <span>{t("Guests", "Гости", "Mehmonlar")} · {event.attendees.length}</span>
        </div>
      )}
      <button className="secondary-btn" onClick={onEdit}>
        <Pencil size={16} />{t("Edit Event", "Изменить событие", "Tadbirni tahrirlash")}
      </button>
    </Popover>
  );
}
