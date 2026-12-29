import { usePreferences } from "@/contexts/Preferences";
import { useMessages } from "@/locales";
import PageContent from "@/components/contents/PageContent";
import OrderFilters from "@/features/commerce/OrderFilters";
import OrdersTable from "@/features/commerce/OrdersTable";
import OrderDetails from "@/features/commerce/OrderDetails";
import Pagination from "@/ui/Pagination";
import { orders, useOrderLabels, type Filters, type Order } from "@/features/commerce/orders";
import { pageIndex, pageParam, useListParams } from "@/utils/useListParams";

const pageSize = 9;
const dates = new Set(orders.map(order => order.date));
const columns = ["id", "name", "address", "date", "type", "status"] as const;

function OrdersPage() {
  const { locale } = usePreferences();
  const msg = useMessages();
  const labels = useOrderLabels();
  const { params, update } = useListParams();
  const query = params.get("q")?.trim() ?? "";
  const filters: Filters = {
    date: [...new Set(params.getAll("date").filter(date => dates.has(date)))],
    type: Object.keys(labels.type).filter(type => params.getAll("type").includes(type)),
    status: Object.keys(labels.status).filter(status => params.getAll("status").includes(status)),
  };
  const matching = orders.filter(order => {
    if (query && ![order.name, order.id, order.address].join(" ").toLowerCase().includes(query.toLowerCase())) {
      return false;
    }
    return (["type", "date", "status"] as const).every(key =>
      !filters[key].length || filters[key].includes(order[key]));
  });

  const sort = columns.find(column => column === params.get("sort"));
  const desc = params.get("dir") === "desc";
  if (sort) {
    const collator = new Intl.Collator(locale, { numeric: true });
    const value = (order: Order) => {
      if (sort === "type") return labels.type[order.type];
      if (sort === "status") return labels.status[order.status];
      return order[sort];
    };
    matching.sort((a, b) => collator.compare(value(a), value(b)) * (desc ? -1 : 1));
  }

  function changeSort(key: keyof Order) {
    const same = sort === key;
    update({
      sort: same && desc ? null : key,
      dir: same && !desc ? "desc" : null,
      page: null, order: null,
    });
  }

  const current = pageIndex(params, matching.length, pageSize);
  const rows = matching.slice(current * pageSize, (current + 1) * pageSize);
  const selected = rows.find(order => order.id === params.get("order"));

  return (
    <PageContent title={msg("orders.title")}>
      {query && (
        <button className="secondary-btn mb-4" onClick={() => update({ q: null, page: null, order: null })}>
          {msg("common.clearSearch")}: {query} ×
        </button>
      )}
      <OrderFilters value={filters} onChange={next => update({ ...next, page: null, order: null })} />
      <OrdersTable rows={rows} sort={sort} descending={desc} onSort={changeSort}
        onSelect={id => update({ order: id })} />
      <Pagination page={current} pageSize={pageSize} count={matching.length}
        onChange={page => update({ page: pageParam(page), order: null })} />
      {selected && <OrderDetails order={selected} onClose={() => update({ order: null })} />}
    </PageContent>
  );
}

export default OrdersPage;
