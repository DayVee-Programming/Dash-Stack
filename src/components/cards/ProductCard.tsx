import { useState, type FormEvent } from "react";
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField } from "@mui/material";
import { watches } from "@/data/products";
import previous from "@/assets/images/products/prev.svg";
import next from "@/assets/images/products/next.svg";
import heart from "@/assets/images/products/favorite.svg";
import star from "@/assets/images/products/star.svg";
import emptyStar from "@/assets/images/products/star-empty.svg";

function ProductCard({ initialImage }: { initialImage: number }) {
  const [image, setImage] = useState(initialImage);
  const [favorite, setFavorite] = useState(false);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("Apple Watch Series 4");
  const [price, setPrice] = useState("120.00");

  function saveProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setName(String(data.get("name")).trim());
    setPrice(Number(data.get("price")).toFixed(2));
    setEditing(false);
  }

  return (
    <article className="product-card flex flex-col overflow-hidden rounded-[14px] bg-white text-clr-4">
      <div className="product-gallery relative aspect-[361/317] max-h-[360px] bg-[#f9f9f9]">
        <img
          className="absolute inset-0 object-contain"
          src={watches[image].src}
          alt={`${name} with a ${watches[image].color.toLowerCase()} band`}
        />
        <button
          className="absolute left-3.5 top-1/2 -translate-y-1/2 scale-x-[-1]"
          aria-label="Previous image"
          onClick={() => setImage((image + watches.length - 1) % watches.length)}
        >
          <img src={previous} alt="" />
        </button>
        <button
          className="absolute right-3.5 top-1/2 -translate-y-1/2"
          aria-label="Next image"
          onClick={() => setImage((image + 1) % watches.length)}
        >
          <img src={next} alt="" />
        </button>
      </div>
      <div className="flex flex-1 flex-col items-start py-6 pl-6 pr-4">
        <div className="flex w-full justify-between gap-2">
          <div className="min-w-0">
            <h2 className="break-words text-lg font-bold leading-5">{name}</h2>
            <p className="mt-2 break-words font-bold leading-5 text-[#4880ff]">${price}</p>
          </div>
          <button
            className="size-11 shrink-0 rounded-full aria-pressed:bg-rose-100"
            aria-label={`Favorite ${name}`}
            aria-pressed={favorite}
            onClick={() => setFavorite(!favorite)}
          >
            <img src={heart} alt="" className={favorite ? "mix-blend-multiply" : ""} />
          </button>
        </div>
        <div className="mb-[19px] mt-[7px] flex items-center gap-0.5" aria-label="4 out of 5 stars, 131 reviews">
          {[1, 2, 3, 4, 5].map((value) => (
            <img key={value} className="size-4" alt="" src={value <= 4 ? star : emptyStar} />
          ))}
          <span className="ml-0.5 text-sm leading-[19px] text-black/40">(131)</span>
        </div>
        <button
          className="mt-auto rounded-xl bg-[#e2eaf8]/70 px-[23px] py-[5px] text-sm font-bold leading-7 hover:bg-[#e2eaf8]"
          onClick={() => setEditing(true)}
        >
          Edit Product
        </button>
      </div>
      <Dialog open={editing} onClose={() => setEditing(false)} aria-label="Edit Product">
        <form onSubmit={saveProduct}>
          <DialogTitle>Edit Product</DialogTitle>
          <DialogContent>
            <TextField
              required
              fullWidth
              margin="normal"
              label="Product name"
              name="name"
              defaultValue={name}
              slotProps={{ htmlInput: { pattern: ".*\\S.*", maxLength: 100 } }}
            />
            <TextField
              required
              fullWidth
              margin="normal"
              label="Price ($)"
              name="price"
              type="number"
              defaultValue={price}
              slotProps={{ htmlInput: { min: 0, step: 0.01, max: 999999999.99 } }}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setEditing(false)}>Cancel</Button>
            <Button type="submit" variant="contained">Save</Button>
          </DialogActions>
        </form>
      </Dialog>
    </article>
  );
}

export default ProductCard;
