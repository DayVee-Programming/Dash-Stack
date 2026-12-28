import { usePreferences } from "@/contexts/Preferences";
import pager from "./assets/pager.svg";

type Props = {
  count: number;
  pageSize: number;
  page: number;
  onChange: (page: number) => void;
};

function Pagination({ count, pageSize, page, onChange }: Props) {
  const { t } = usePreferences();
  const first = page * pageSize + 1;
  const last = Math.min(count, first + pageSize - 1);
  if (!count) return null;

  return (
    <nav className="commerce-pager" aria-label={t("Pagination", "Страницы", "Sahifalar")}>
      <p aria-live="polite">
        {t(
          `Showing ${first}–${last} of ${count}`,
          `Показано ${first}–${last} из ${count}`,
          `${count} tadan ${first}–${last} ko‘rsatilgan`,
        )}
      </p>
      <div className="commerce-actions">
        <img src={pager} alt="" />
        <button
          disabled={page === 0}
          aria-label={t("Previous page", "Предыдущая страница", "Oldingi sahifa")}
          onClick={() => onChange(page - 1)}
        />
        <button
          disabled={last === count}
          aria-label={t("Next page", "Следующая страница", "Keyingi sahifa")}
          onClick={() => onChange(page + 1)}
        />
      </div>
    </nav>
  );
}

export default Pagination;
