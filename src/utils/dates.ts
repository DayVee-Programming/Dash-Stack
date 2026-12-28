// Some Chromium builds expose numeric month tokens (M01, M02…) for Uzbek.
export const uzMonths = [
  "yanvar", "fevral", "mart", "aprel", "may", "iyun",
  "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr",
];

export function dateFormatter(locale: string, options: Intl.DateTimeFormatOptions) {
  const formatter = new Intl.DateTimeFormat(locale, options);
  if (!locale.startsWith("uz")) return formatter;

  function format(date: Date) {
    const month = uzMonths[date.getMonth()];
    const year = date.getFullYear();
    if (options.year && !options.day) return month + " " + year;
    const day = date.getDate() + " " + month;
    if (options.dateStyle === "full") {
      const weekdays = ["yakshanba", "dushanba", "seshanba", "chorshanba", "payshanba", "juma", "shanba"];
      return day + " " + year + ", " + weekdays[date.getDay()];
    }
    return options.year || options.dateStyle ? day + " " + year : day;
  }

  function formatRange(start: Date, end: Date) {
    const first = format(start);
    const last = format(end);
    return first === last ? first : first + " – " + last;
  }

  return { format, formatRange };
}
