import { type FormEvent } from "react";
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField } from "@mui/material";
import { usePreferences } from "@/contexts/Preferences";
import { palettes, productImages, type Product } from "@/data/products";
import { categoryName, paletteNames, productName } from "./productLabels";

type Props = {
  product?: Product;
  onClose: () => void;
  onSave: (product: Product) => void;
};

function ProductEditor({ product, onClose, onSave }: Props) {
  const { t } = usePreferences();
  const name = product && productName(product, t);
  const category = product && categoryName(product.category, t);
  const colors = paletteNames(t);

  function saveProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const image = data.get("image") as Product["images"][number];
    const images = product?.images ?? [];
    const enteredName = String(data.get("name")).trim();
    const enteredCategory = String(data.get("category")).trim();
    onSave({
      id: product?.id ?? crypto.randomUUID(),
      name: product && enteredName === name ? product.name : enteredName,
      price: Number(data.get("price")),
      stock: Number(data.get("stock")),
      category: product && enteredCategory === category ? product.category : enteredCategory,
      colors: data.get("colors") as Product["colors"],
      images: [image, ...images.filter((item) => item !== image)],
      favorite: product?.favorite ?? false,
      rating: product?.rating ?? 0,
      reviews: product?.reviews ?? 0,
    });
    onClose();
  }

  const images = {
    black: t("Black watch", "Чёрные часы", "Qora soat"),
    pink: t("Pink watch", "Розовые часы", "Pushti soat"),
    white: t("White watch", "Белые часы", "Oq soat"),
    sneaker: t("Sneaker", "Кроссовок", "Krossovka"),
    chair: t("Chair", "Стул", "Stul"),
    watch: t("Smartwatch", "Смарт-часы", "Aqlli soat"),
    mouse: t("Mouse", "Мышь", "Sichqoncha"),
    tripod: t("Tripod", "Штатив", "Shtativ"),
    headset: t("Headset", "Гарнитура", "Quloqchin"),
    dress: t("Dress", "Платье", "Ko‘ylak"),
    phone: t("Phone", "Телефон", "Telefon"),
    camera: t("Camera", "Камера", "Kamera"),
  } satisfies Record<keyof typeof productImages, string>;

  return (
    <Dialog open onClose={onClose} aria-labelledby="product-editor-title" maxWidth="xs" fullWidth>
      <form onSubmit={saveProduct}>
        <DialogTitle id="product-editor-title">
          {product
            ? t("Edit Product", "Изменить товар", "Mahsulotni tahrirlash")
            : t("Add Product", "Добавить товар", "Mahsulot qo‘shish")}
        </DialogTitle>
        <DialogContent>
          <TextField
            required fullWidth margin="normal" name="name" defaultValue={name}
            label={t("Product name", "Название товара", "Mahsulot nomi")}
            slotProps={{ htmlInput: { pattern: ".*\\S.*", maxLength: 100 } }}
          />
          <div className="flex flex-col min-[420px]:flex-row min-[420px]:gap-3">
            <TextField
              required fullWidth margin="normal" name="price" type="number" defaultValue={product?.price}
              label={t("Price ($)", "Цена ($)", "Narx ($)")}
              slotProps={{ htmlInput: { min: 0, step: 0.01, max: 999999999.99 } }}
            />
            <TextField
              required fullWidth margin="normal" name="stock" type="number" defaultValue={product?.stock}
              label={t("Quantity", "Количество", "Miqdor")}
              slotProps={{ htmlInput: { min: 0, step: 1, max: 999999999 } }}
            />
          </div>
          <TextField
            required fullWidth margin="normal" name="category" defaultValue={category}
            label={t("Category", "Категория", "Turkum")}
            slotProps={{ htmlInput: { pattern: ".*\\S.*", maxLength: 60 } }}
          />
          <TextField
            select fullWidth margin="normal" name="image" defaultValue={product?.images[0] ?? "black"}
            label={t("Image", "Изображение", "Rasm")}
            slotProps={{ select: { native: true } }}
          >
            {Object.entries(images).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </TextField>
          <fieldset className="mt-3">
            <legend className="mb-2 text-sm">{t("Available colors", "Доступные цвета", "Mavjud ranglar")}</legend>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(palettes) as Product["colors"][]).map(key => (
                <label key={key} className="relative flex h-10 items-center">
                  <input
                    type="radio" name="colors" value={key}
                    className="peer absolute opacity-0"
                    defaultChecked={(product?.colors ?? "gray") === key}
                  />
                  <span className="cursor-pointer rounded-lg border-2 border-transparent bg-white p-2 peer-checked:border-[var(--accent-text)] peer-focus-visible:outline peer-focus-visible:outline-offset-2">
                    <img className="!h-5 !w-auto" src={palettes[key]} alt={colors[key]} />
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        </DialogContent>
        <DialogActions>
          <Button color="inherit" onClick={onClose}>{t("Cancel", "Отмена", "Bekor qilish")}</Button>
          <Button type="submit" variant="contained" sx={{ bgcolor: "#245cca", color: "white" }}>
            {t("Save", "Сохранить", "Saqlash")}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

export default ProductEditor;
