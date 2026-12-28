import { useState } from "react";
import { usePreferences } from "@/contexts/Preferences";
import { eventName, type CalendarEvent } from "./events";
import WorkspaceDialog from "./WorkspaceDialog";
import PhotoInput from "./PhotoInput";

type EventEditorProps = {
  event: CalendarEvent;
  onClose: () => void;
  onDelete: () => void;
  onSave: (event: CalendarEvent) => void;
};

export default function EventEditor({ event, onClose, onDelete, onSave }: EventEditorProps) {
  const { t } = usePreferences();
  const [start, setStart] = useState(event.start);
  const [end, setEnd] = useState(event.end);
  const [busy, setBusy] = useState(false);

  function save(data: FormData) {
    const name = String(data.get("name")).trim();
    onSave({
      ...event,
      id: event.id || crypto.randomUUID(),
      title: name === eventName(event, t) ? event.title : name,
      start,
      end,
      time: String(data.get("time")),
      phone: String(data.get("phone")).trim(),
      address: String(data.get("address")).trim(),
      photo: String(data.get("photo")),
      color: Number(data.get("color")),
    });
  }

  return (
    <WorkspaceDialog
      title={event.id ? t("Edit Event", "Изменить событие", "Tadbirni tahrirlash") : t("Add New Event", "Новое событие", "Yangi tadbir qo‘shish")}
      onClose={onClose}
      onSave={save}
      onDelete={event.id ? onDelete : undefined}
      busy={busy}
    >
      <PhotoInput cover initial={event.photo} onBusy={setBusy} />
      <label className="wide">
        {t("Event name", "Название события", "Tadbir nomi")}
        <input
          name="name"
          className="field"
          required
          pattern=".*\S.*"
          maxLength={100}
          defaultValue={eventName(event, t)}
        />
      </label>
      <label>
        {t("Start date", "Дата начала", "Boshlanish sanasi")}
        <input
          type="date"
          name="start"
          className="field"
          min="0001-01-01"
          max="9999-12-31"
          required
          value={start}
          onChange={(change) => {
            const date = change.target.value;
            setStart(date);
            if (end === start || end < date) setEnd(date);
          }}
        />
      </label>
      <label>
        {t("End date", "Дата окончания", "Tugash sanasi")}
        <input
          type="date"
          name="end"
          className="field"
          min={start}
          max="9999-12-31"
          required
          value={end}
          onChange={(change) => setEnd(change.target.value)}
        />
      </label>
      <label>
        {t("Time", "Время", "Vaqt")}
        <input type="time" name="time" className="field" required defaultValue={event.time} />
      </label>
      <label>
        {t("Color", "Цвет", "Rang")}
        <select name="color" className="field" defaultValue={event.color}>
          <option value="0">{t("Purple", "Фиолетовый", "Binafsha")}</option>
          <option value="1">{t("Pink", "Розовый", "Pushti")}</option>
          <option value="2">{t("Orange", "Оранжевый", "To‘q sariq")}</option>
          <option value="3">{t("Blue", "Синий", "Ko‘k")}</option>
        </select>
      </label>
      <label className="wide">
        {t("Address", "Адрес", "Manzil")}
        <input className="field" name="address" maxLength={180} defaultValue={event.address} />
      </label>
      <label className="wide">
        {t("Contact number", "Контактный телефон", "Aloqa raqami")}
        <input type="tel" className="field" name="phone" maxLength={32} defaultValue={event.phone} />
      </label>
    </WorkspaceDialog>
  );
}
