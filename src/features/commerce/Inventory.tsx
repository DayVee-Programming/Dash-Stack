import { useState } from "react";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button } from "@mui/material";
import { usePreferences } from "@/contexts/Preferences";
import { palettes, productImages, type Product } from "@/data/products";
import { useCatalog } from "./useCatalog";
import ProductEditor from "./ProductEditor";
import Pagination from "./Pagination";
import actions from "./assets/actions.svg";

type Props = {
  search?: string;
  preview?: boolean;
  onPageChange?: (page: number) => void;
  page?: number;
};

function Inventory({ search = "", preview = false, page = 0, onPageChange }: Props) {
  const { t, locale } = usePreferences();
  const { products, save, remove } = useCatalog();
  const [editing, setEditing] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState<Product | null>(null);
  const pageSize = 7;
  const filtered = products.filter((item) => item.name.toLowerCase().includes(search.toLowerCase().trim()));
  const current = Math.max(0, Math.min(page, Math.ceil(filtered.length / pageSize) - 1));
  const visible = filtered.slice(current * pageSize, (current + 1) * pageSize);
  const categories: Record<string, string> = {
    "Digital Product": t("Digital Product", "Цифровой товар", "Raqamli mahsulot"),
    Fashion: t("Fashion", "Одежда", "Kiyim"),
    Mobile: t("Mobile", "Телефоны", "Telefonlar"),
    Electronic: t("Electronic", "Электроника", "Elektronika"),
    Furniture: t("Furniture", "Мебель", "Mebel"),
  };
  const edit = t("Edit", "Изменить", "Tahrirlash");
  const deleteText = t("Delete", "Удалить", "O‘chirish");
  const headings = [
    t("Image", "Фото", "Rasm"),
    t("Product Name", "Название товара", "Mahsulot nomi"),
    t("Category", "Категория", "Turkum"),
    t("Price", "Цена", "Narx"),
    t("Piece", "Кол-во", "Dona"),
    t("Available Color", "Доступные цвета", "Mavjud ranglar"),
    t("Action", "Действия", "Amallar"),
  ];

  return (
    <>
      <div className="table-scroll commerce-table">
        <table className="data-table inventory" aria-label={t("Product Stock", "Запасы товаров", "Mahsulot zaxirasi")}>
          <thead>
            <tr>
              {headings.map((heading) => <th key={heading} scope="col">{heading}</th>)}
            </tr>
          </thead>
          <tbody>
            {visible.map((product) => (
              <tr key={product.id}>
                <td>
                  <img
                    src={productImages[product.images[0]]}
                    alt={product.name}
                    className="size-[60px] rounded-lg object-contain"
                  />
                </td>
                <td>{product.name}</td>
                <td data-label={headings[2]}>
                  {Object.hasOwn(categories, product.category) ? categories[product.category] : product.category}
                </td>
                <td data-label={headings[3]}>
                  {product.price.toLocaleString(locale, { style: "currency", currency: "USD" })}
                </td>
                <td data-label={headings[4]}>{product.stock}</td>
                <td data-label={headings[5]}>
                  <img className="!h-5 !w-auto" src={palettes[product.colors]} alt={product.colors} />
                </td>
                <td data-label={headings[6]}>
                  <div className="commerce-actions">
                    <img src={actions} alt="" />
                    <button
                      aria-label={`${edit} ${product.name}`}
                      title={edit}
                      onClick={() => setEditing(product)}
                    />
                    <button
                      aria-label={`${deleteText} ${product.name}`}
                      title={deleteText}
                      onClick={() => setDeleting(product)}
                    />
                  </div>
                </td>
              </tr>
            ))}
            {!visible.length && (
              <tr>
                <td colSpan={7} className="!text-center">
                  {t("No matching products", "Товары не найдены", "Mos mahsulot topilmadi")}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {!preview && onPageChange && (
        <Pagination page={current} pageSize={pageSize} count={filtered.length} onChange={onPageChange} />
      )}
      {editing && <ProductEditor product={editing} onSave={save} onClose={() => setEditing(null)} />}
      {deleting && (
        <Dialog open onClose={() => setDeleting(null)} aria-labelledby="delete-title">
          <DialogTitle id="delete-title">{t("Delete Product?", "Удалить товар?", "Mahsulot o‘chirilsinmi?")}</DialogTitle>
          <DialogContent>
            {t(
              `This will remove ${deleting.name} from your catalog and favorites.`,
              `Товар «${deleting.name}» исчезнет из каталога и избранного.`,
              `${deleting.name} katalog va sevimlilardan o‘chiriladi.`,
            )}
          </DialogContent>
          <DialogActions>
            <Button autoFocus onClick={() => setDeleting(null)}>{t("Cancel", "Отмена", "Bekor qilish")}</Button>
            <Button
              color="error"
              variant="contained"
              onClick={() => {
                remove(deleting.id);
                setDeleting(null);
              }}
            >
              {deleteText}
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </>
  );
}

export default Inventory;
