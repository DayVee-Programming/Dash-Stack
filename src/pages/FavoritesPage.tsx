import PageContent from "@/components/contents/PageContent";
import { usePreferences } from "@/contexts/Preferences";
import ProductGrid from "@/features/commerce/ProductGrid";

function FavoritesPage() {
  const { t } = usePreferences();
  return (
    <PageContent title={t("Favorites", "Избранное", "Sevimlilar")}>
      <ProductGrid favorites />
    </PageContent>
  );
}

export default FavoritesPage;
