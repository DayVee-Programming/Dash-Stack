import { useState } from "react";
import { useSearchParams } from "react-router";
import PageContent from "@/components/contents/PageContent";
import { usePreferences } from "@/contexts/Preferences";
import OrderFilters from "@/features/commerce/OrderFilters";
import OrdersTable from "@/features/commerce/OrdersTable";
import Pagination from "@/features/commerce/Pagination";
import { emptyFilters, orders, type Filters } from "@/features/commerce/orders";

const pageSize = 9;

function OrdersPage() {
  const { t } = usePreferences();
  const [params, setParams] = useSearchParams();
  const [page, setPage] = useState(0);
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const query = params.get("q")?.trim() ?? "";
  const matching = orders.filter((order) => {
    if (query && ![order.name, order.id, order.address].join(" ").toLowerCase().includes(query.toLowerCase())) {
      return false;
    }
    return (["type", "date", "status"] as const).every((key) => (
      !filters[key].length || filters[key].includes(order[key])
    ));
  });
  const current = Math.max(0, Math.min(page, Math.ceil(matching.length / pageSize) - 1));

  return (
    <PageContent title={t("Order Lists", "Список заказов", "Buyurtmalar ro‘yxati")}>
      {query && (
        <button className="secondary-btn mb-4" onClick={() => setParams({})}>
          {t("Clear search", "Очистить поиск", "Qidiruvni tozalash")}: {query} ×
        </button>
      )}
      <OrderFilters
        value={filters}
        onChange={(next) => {
          setPage(0);
          setFilters(next);
        }}
      />
      <OrdersTable rows={matching.slice(current * pageSize, (current + 1) * pageSize)} />
      <Pagination page={current} pageSize={pageSize} count={matching.length} onChange={setPage} />
    </PageContent>
  );
}

export default OrdersPage;
