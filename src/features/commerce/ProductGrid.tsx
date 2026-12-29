import EmptyState from "@/ui/EmptyState";
import { useMessages } from "@/locales";
import { Link } from "react-router";
import { useListParams } from "@/utils/useListParams";
import { usePreferences } from "@/contexts/Preferences";
import ProductCard from "@/components/cards/ProductCard";
import ProductEditor from "./ProductEditor";
import { useCatalog } from "./useCatalog";
import { matchesProduct } from "./productLabels";

function ProductGrid({ favorites = false }: { favorites?: boolean }) {
  const msg = useMessages();
  const { t } = usePreferences();
  const { products, save } = useCatalog();
  const { params, update } = useListParams();
  const editId = params.get("edit");
  const search = favorites ? "" : params.get("q")?.trim() ?? "";
  const visibleProducts = products
    .filter((product) => favorites
      ? product.favorite
      : matchesProduct(product, search, t))
    .sort((a, b) => Number(b.id.startsWith("watch-")) - Number(a.id.startsWith("watch-")));

  const editing = visibleProducts.find(product => product.id === editId);

  return (
    <section
      id="products"
      aria-label={favorites ? t("Favorites", "Избранное", "Sevimlilar") : t("Products", "Товары", "Mahsulotlar")}
      className="product-grid scroll-mt-24"
    >
      {search && (
        <div className="col-span-full flex flex-wrap justify-between gap-2">
          <p className="min-w-0 [overflow-wrap:anywhere]">
            {t("Search results for", "Результаты поиска", "Qidiruv natijalari")}: <b>{search}</b>
          </p>
          <Link className="text-[var(--accent-text)]" to="/products">
            {t("View all products", "Все товары", "Barcha mahsulotlar")}
          </Link>
        </div>
      )}
      {visibleProducts.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onEdit={() => update({ edit: product.id })}
          onFavorite={() => save({ ...product, favorite: !product.favorite })}
        />
      ))}
      {!visibleProducts.length && (
        <EmptyState className="panel col-span-full flex flex-col items-center gap-4 p-8 text-center">
          <p>
            {favorites
              ? t("No favorites yet", "В избранном пока пусто", "Hozircha sevimli mahsulot yo‘q")
              : msg("common.noProducts")}
          </p>
          {favorites && (
            <Link className="primary-btn" to="/products">
              {t("Browse products", "Перейти к товарам", "Mahsulotlarni ko‘rish")}
            </Link>
          )}
        </EmptyState>
      )}
      {editing && <ProductEditor key={editing.id} product={editing} onClose={() => update({ edit: null })} onSave={save} />}
    </section>
  );
}

export default ProductGrid;
