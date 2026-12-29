import { useMessages } from "@/locales";
import { useListParams } from "@/utils/useListParams";
import { Plus } from "lucide-react";
import PageContent from "@/components/contents/PageContent";
import Inventory from "@/features/commerce/Inventory";
import ProductEditor from "@/features/commerce/ProductEditor";
import { useCatalog } from "@/features/commerce/useCatalog";
import searchIcon from "@/features/commerce/assets/search.svg";

function StockPage() {
  const msg = useMessages();
  const { save } = useCatalog();
  const { params, update } = useListParams();
  const adding = params.get("new") === "1";
  const search = params.get("q") ?? "";
  const placeholder = msg("inventory.search");

  function searchProducts(value: string) {
    update({ q: value || null, page: null }, true);
  }

  return (
    <PageContent
      title={msg("inventory.productStock")}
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
            aria-label={msg("product.addProduct")}
            title={msg("product.addProduct")}
            onClick={() => update({ new: "1", edit: null })}
          >
            <Plus />
          </button>
        </div>
      )}
    >
      <Inventory search={search} />
      {adding && (
        <ProductEditor
          onClose={() => update({ new: null })}
          onSave={(product) => {
            save(product);
            update({ new: null, q: null, page: null });
          }}
        />
      )}
    </PageContent>
  );
}

export default StockPage;
