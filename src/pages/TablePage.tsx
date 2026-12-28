import PageContent from "@/components/contents/PageContent";
import { usePreferences } from "@/contexts/Preferences";
import { orders } from "@/features/commerce/orders";
import Inventory from "@/features/commerce/Inventory";
import OrdersTable from "@/features/commerce/OrdersTable";

function TablePage() {
  const { t } = usePreferences();
  return (
    <PageContent title={t("Table", "Таблицы", "Jadvallar")}>
      <div className="commerce-stacked">
        <OrdersTable rows={orders.slice(0, 6)} />
        <Inventory preview />
      </div>
    </PageContent>
  );
}

export default TablePage;
