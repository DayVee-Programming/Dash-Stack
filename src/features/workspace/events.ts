import type { Translate } from "@/contexts/Preferences";

export type CalendarEvent = {
  id: string;
  title: string | [string, string, string];
  start: string;
  end: string;
  time: string;
  address: string;
  phone: string;
  photo: string;
  attendees: number[];
  color: number;
};

export type View = "day" | "week" | "month";

export function dateKey(date: Date) {
  const year = String(date.getFullYear()).padStart(4, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}-${String(date.getDate()).padStart(2, "0")}`;
}

export function dateFromKey(key: string) {
  return new Date(`${key}T12:00:00`);
}

export function changeDays(date: Date, step: number) {
  const result = new Date(date);
  result.setDate(result.getDate() + step);
  return result;
}

export function changeMonth(date: Date, step: number) {
  const result = new Date(date);
  result.setMonth(result.getMonth() + step, 1);
  const last = new Date(result.getFullYear(), result.getMonth() + 1, 0);
  result.setDate(Math.min(date.getDate(), last.getDate()));
  return result;
}

export function weekStart(date: Date) {
  return changeDays(date, -((date.getDay() + 6) % 7));
}

export function eventName(event: CalendarEvent, t: Translate) {
  return typeof event.title === "string" ? event.title : t(...event.title);
}

export function newEvent(day: string): CalendarEvent {
  return {
    id: "",
    title: "",
    start: day,
    end: day,
    time: "09:00",
    address: "",
    phone: "",
    photo: "",
    attendees: [],
    color: 0,
  };
}

export function sampleEvents(): CalendarEvent[] {
  const today = new Date();
  const first = new Date(today.getFullYear(), today.getMonth(), 1);
  function sample(
    day: number, title: CalendarEvent["title"], time: string, address: string,
    attendees: number[], color: number, duration = 1,
  ): CalendarEvent {
    const start = changeDays(first, day - 1);
    return {
      ...newEvent(dateKey(start)),
      id: String(day),
      title,
      end: dateKey(changeDays(start, duration - 1)),
      time,
      address,
      attendees,
      color,
    };
  }

  return [
    sample(3, ["Design Conference", "Конференция дизайнеров", "Dizayn konferensiyasi"], "07:19", "56 Davion Mission Suite 157, Meaghanberg", [1, 6, 3, 4], 0),
    sample(16, ["Weekend Festival", "Фестиваль выходного дня", "Dam olish festivali"], "17:00", "853 Moore Flats Suite 158, Sweden", [5, 2, 7, 6], 1),
    sample(20, ["Glastonbury Festival", "Фестиваль Гластонбери", "Glastonberi festivali"], "20:00", "646 Walter Road Apt. 571, Turks and Caicos Islands", [4, 11, 8, 15], 2, 3),
    sample(25, "Ultra Europe", "22:00", "506 Satterfield Tunnel Apt. 963, San Marino", [9, 14, 13, 2], 3),
    sample(27, ["Client Workshop", "Семинар с клиентами", "Mijozlar bilan seminar"], "16:30", "24 Navoiy Street, Tashkent", [8, 7, 12], 0),
  ];
}
