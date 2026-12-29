import { useMessages } from "@/locales";
import Pagination from "@/ui/Pagination";
import ConfirmDialog from "@/ui/ConfirmDialog";
import EmptyState from "@/ui/EmptyState";
import ScrollTable from "@/ui/ScrollTable";
import { useState } from "react";
import { usePreferences } from "@/contexts/Preferences";
import { palettes, productImages, type Product } from "@/data/products";
import SortHeader from "@/ui/SortHeader";
import { pageIndex, pageParam, useListParams } from "@/utils/useListParams";
import { useCatalog } from "./useCatalog";
import { categoryName, matchesProduct, paletteNames, productName } from "./productLabels";
import ProductEditor from "./ProductEditor";
import actions from "./assets/actions.svg";

type Props = {
  search?: string;
  preview?: boolean;
};

type Column = {
  label: string;
  key?: string;
  compare?: (a: Product, b: Product) => number;
};

function Inventory({ search = "", preview = false }: Props) {
  const msg = useMessages();
  const { t, locale } = usePreferences();
  const { products, save, remove } = useCatalog();
  const { params, update } = useListParams();
  const editId = params.get("edit");
  const [deleting, setDeleting] = useState<Product | null>(null);
  const pageSize = 7;
  const colors = paletteNames(t);
  const edit = msg("common.edit");
  const deleteText = msg("common.delete");
  const collator = new Intl.Collator(locale, { numeric: true, sensitivity: "base" });
  const headings: Column[] = [
    { label: msg("inventory.image") },
    {
      label: msg("inventory.productName"),
      key: "name",
      compare: (a, b) => collator.compare(productName(a, t), productName(b, t)),
    },
    {
      label: msg("inventory.category"),
      key: "category",
      compare: (a, b) => collator.compare(categoryName(a.category, t), categoryName(b.category, t)),
    },
    { label: msg("inventory.price"), key: "price", compare: (a, b) => a.price - b.price },
    { label: msg("inventory.piece"), key: "stock", compare: (a, b) => a.stock - b.stock },
    { label: msg("inventory.availableColor") },
    { label: msg("inventory.action") },
  ];
  const sorted = preview ? undefined : headings.find(column => column.key === params.get("sort"));
  const descending = params.get("dir") === "desc";
  const filtered = products.filter(item => matchesProduct(item, search, t));
  const compare = sorted?.compare;
  if (compare) filtered.sort((a, b) => descending ? compare(b, a) : compare(a, b));
  const editing = params.get("new") !== "1" && filtered.find(product => product.id === editId);
  const current = preview ? 0 : pageIndex(params, filtered.length, pageSize);
  const visible = filtered.slice(current * pageSize, (current + 1) * pageSize);

  return (
    <>
      <ScrollTable wrapperClass="commerce-table" className="inventory" label={msg("inventory.productStock")}>
        <thead>
          <tr>
            {headings.map(column => {
              const { label, key } = column;
              if (preview || !key) return <th key={label} scope="col">{label}</th>;
              const active = sorted === column;
              return (
                <SortHeader
                  key={key}
                  label={label}
                  direction={active ? (descending ? "descending" : "ascending") : undefined}
                  onSort={() => update({
                    sort: active && descending ? null : key,
                    dir: active && !descending ? "desc" : null,
                    page: null,
                  })}
                />
              );
            })}
          </tr>
        </thead>
        <tbody>
          {visible.map((product) => (
            <tr key={product.id}>
              <td>
                <img
                  src={productImages[product.images[0]]}
                  alt=""
                  className="size-[60px] rounded-lg object-contain"
                />
              </td>
              <td>{productName(product, t)}</td>
              <td>{categoryName(product.category, t)}</td>
              <td>
                {product.price.toLocaleString(locale, { style: "currency", currency: "USD" })}
              </td>
              <td>{product.stock}</td>
              <td>
                <img className="inventory-colors !h-5 !w-auto max-w-none" src={palettes[product.colors]} alt={colors[product.colors]} />
              </td>
              <td>
                <div className="commerce-actions">
                  <img src={actions} alt="" />
                  <button
                    aria-label={`${edit} ${productName(product, t)}`}
                    title={edit}
                    onClick={() => update({ edit: product.id })}
                  />
                  <button
                    aria-label={`${deleteText} ${productName(product, t)}`}
                    title={deleteText}
                    onClick={() => setDeleting(product)}
                  />
                </div>
              </td>
            </tr>
          ))}
          {!visible.length && <EmptyState columns={7}>{msg("common.noProducts")}</EmptyState>}
        </tbody>
      </ScrollTable>
      {!preview && (
        <Pagination page={current} pageSize={pageSize} count={filtered.length} onChange={page => update({ page: pageParam(page) })} />
      )}
      {editing && <ProductEditor key={editing.id} product={editing} onSave={save} onClose={() => update({ edit: null })} />}
      {deleting && (
        <ConfirmDialog
          title={msg("inventory.deleteProduct")}
          onCancel={() => setDeleting(null)}
          onConfirm={() => {
            remove(deleting.id);
            setDeleting(null);
          }}
        >
          {msg("inventory.deleteBody", { name: productName(deleting, t) })}
        </ConfirmDialog>
      )}
    </>
  );
}

export default Inventory;
