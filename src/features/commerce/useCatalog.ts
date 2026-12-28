import { initialProducts, type Product } from "@/data/products";
import { useStoredState } from "@/utils/useStoredState";

export function useCatalog() {
  const [products, setProducts] = useStoredState<Product[]>("dashstack.catalog", initialProducts);

  function save(product: Product) {
    setProducts((current) => current.some((item) => item.id === product.id)
      ? current.map((item) => item.id === product.id ? product : item)
      : [product, ...current]);
  }

  function remove(id: string) {
    setProducts((current) => current.filter((item) => item.id !== id));
  }

  return { products, save, remove };
}
