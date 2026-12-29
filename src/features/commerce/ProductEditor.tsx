import { useMessages } from "@/locales";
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
  const msg = useMessages();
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
    black: msg("product.blackWatch"),
    pink: msg("product.pinkWatch"),
    white: msg("product.whiteWatch"),
    sneaker: msg("product.sneaker"),
    chair: msg("product.chair"),
    watch: msg("product.smartwatch"),
    mouse: msg("product.mouse"),
    tripod: msg("product.tripod"),
    headset: msg("product.headset"),
    dress: msg("product.dress"),
    phone: msg("product.phone"),
    camera: msg("product.camera"),
  } satisfies Record<keyof typeof productImages, string>;

  return (
    <Dialog open onClose={onClose} aria-labelledby="product-editor-title" maxWidth="xs" fullWidth>
      <form onSubmit={saveProduct}>
        <DialogTitle id="product-editor-title">
          {product
            ? msg("product.editProduct")
            : msg("product.addProduct")}
        </DialogTitle>
        <DialogContent>
          <TextField
            required fullWidth margin="normal" name="name" defaultValue={name}
            label={msg("product.productName")}
            slotProps={{ htmlInput: { pattern: ".*\\S.*", maxLength: 100 } }}
          />
          <div className="flex flex-col min-[420px]:flex-row min-[420px]:gap-3">
            <TextField
              required fullWidth margin="normal" name="price" type="number" defaultValue={product?.price}
              label={msg("product.price")}
              slotProps={{ htmlInput: { min: 0, step: 0.01, max: 999999999.99 } }}
            />
            <TextField
              required fullWidth margin="normal" name="stock" type="number" defaultValue={product?.stock}
              label={msg("product.quantity")}
              slotProps={{ htmlInput: { min: 0, step: 1, max: 999999999 } }}
            />
          </div>
          <TextField
            required fullWidth margin="normal" name="category" defaultValue={category}
            label={msg("inventory.category")}
            slotProps={{ htmlInput: { pattern: ".*\\S.*", maxLength: 60 } }}
          />
          <TextField
            select fullWidth margin="normal" name="image" defaultValue={product?.images[0] ?? "black"}
            label={msg("product.image")}
            slotProps={{ select: { native: true } }}
          >
            {Object.entries(images).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </TextField>
          <fieldset className="mt-3">
            <legend className="mb-2 text-sm">{msg("product.availableColors")}</legend>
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
          <Button color="inherit" onClick={onClose}>{msg("common.cancel")}</Button>
          <Button type="submit" variant="contained" sx={{ bgcolor: "#245cca", color: "white" }}>
            {msg("common.save")}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

export default ProductEditor;
