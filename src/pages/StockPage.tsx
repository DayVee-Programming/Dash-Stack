import { useState } from "react";
import { useSearchParams } from "react-router";
import { Plus } from "lucide-react";
import PageContent from "@/components/contents/PageContent";
import { usePreferences } from "@/contexts/Preferences";
import Inventory from "@/features/commerce/Inventory";
import ProductEditor from "@/features/commerce/ProductEditor";
import { useCatalog } from "@/features/commerce/useCatalog";
import searchIcon from "@/features/commerce/assets/search.svg";

function StockPage() {
  const { t } = usePreferences();
  const { save } = useCatalog();
  const [adding, setAdding] = useState(false);
  const [params, setParams] = useSearchParams();
  const [page, setPage] = useState(0);
  const search = params.get("q") ?? "";
  const placeholder = t("Search product name", "Поиск по названию", "Mahsulot nomini qidiring");

  function searchProducts(value: string) {
    setParams(value ? { q: value } : {}, { replace: true });
    setPage(0);
  }

  return (
    <PageContent
      title={t("Product Stock", "Склад товаров", "Mahsulot zaxirasi")}
      actions={(
        <div className="flex max-w-full flex-[1_1_300px] items-center justify-end gap-2">
          <label className="inventory-search">
            <img src={searchIcon} alt="" />
            <input
              type="search"
              value={search}
              maxLength={100}
              placeholder={placeholder}
              aria-label={placeholder}
              onChange={(event) => searchProducts(event.target.value)}
            />
          </label>
          <button
            className="primary-btn !size-10 shrink-0 !rounded-full !p-0"
            aria-label={t("Add Product", "Добавить товар", "Mahsulot qo‘shish")}
            title={t("Add Product", "Добавить товар", "Mahsulot qo‘shish")}
            onClick={() => setAdding(true)}
          >
            <Plus />
          </button>
        </div>
      )}
    >
      <Inventory search={search} page={page} onPageChange={setPage} />
      {adding && (
        <ProductEditor
          onClose={() => setAdding(false)}
          onSave={(product) => {
            save(product);
            searchProducts("");
          }}
        />
      )}
    </PageContent>
  );
}

export default StockPage;
