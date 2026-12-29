import { usePreferences } from "@/contexts/Preferences";
import { useMessages } from "@/locales";
import pager from "./assets/pager.svg";
import mailPager from "./assets/mail-pages.svg";

type Props = {
  count: number;
  pageSize: number;
  page: number;
  onChange: (page: number) => void;
  variant?: "commerce" | "mail";
};

export default function Pagination({ count, pageSize, page, onChange, variant = "commerce" }: Props) {
  const msg = useMessages();
  const { locale } = usePreferences();
  const number = new Intl.NumberFormat(locale);
  const first = number.format(page * pageSize + 1);
  const end = Math.min(count, (page + 1) * pageSize);
  const last = number.format(end);
  if (!count) return null;

  return (
    <nav className={variant === "mail" ? "mail-pagination" : "commerce-pager"} aria-label={msg("pagination.label")}>
      <span aria-live="polite">
        {variant === "mail"
          ? msg("inbox.showing", { range: first + "–" + last, count: number.format(count) })
          : msg("pagination.showing", { first, last, count: number.format(count) })}
      </span>
      <div className={variant + "-actions"}>
        <img src={variant === "mail" ? mailPager : pager} alt="" />
        <button disabled={page === 0} aria-label={msg("pagination.previous")} onClick={() => onChange(page - 1)} />
        <button disabled={end === count} aria-label={msg("pagination.next")} onClick={() => onChange(page + 1)} />
      </div>
    </nav>
  );
}
