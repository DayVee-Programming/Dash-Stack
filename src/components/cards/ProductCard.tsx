import Carousel from "@/components/Carousel";
import { usePreferences } from "@/contexts/Preferences";
import { productName } from "@/features/commerce/productLabels";
import { productImages, type Product } from "@/data/products";
import previous from "@/assets/images/products/prev.svg";
import next from "@/assets/images/products/next.svg";
import heart from "@/assets/images/products/favorite.svg";
import saved from "@/features/commerce/assets/saved.svg";
import outline from "@/features/commerce/assets/red-outline.svg";
import star from "@/assets/images/products/star.svg";
import emptyStar from "@/assets/images/products/star-empty.svg";

type Props = {
  product: Product;
  onEdit: () => void;
  onFavorite: () => void;
};

function ProductCard({ product, onEdit, onFavorite }: Props) {
  const { t, locale } = usePreferences();
  const { price, images, rating, reviews, favorite } = product;
  const name = productName(product, t);

  return (
    <article className="product-card panel flex min-w-0 flex-col overflow-hidden">
      <div className="product-gallery relative aspect-[361/317] max-h-[360px]" data-watch={product.id.startsWith("watch-")}>
        {images.length > 1 ? (
          <Carousel
            className="absolute inset-0"
            previousLabel={t("Previous image", "Предыдущее изображение", "Oldingi rasm")}
            nextLabel={t("Next image", "Следующее изображение", "Keyingi rasm")}
            previousIcon={<img src={previous} alt="" className="-scale-x-100" />}
            nextIcon={<img src={next} alt="" />}
          >
            {images.map((image, index) => (
              <img
                key={image}
                className="object-contain"
                src={productImages[image]}
                alt={`${name} (${index + 1}/${images.length})`}
              />
            ))}
          </Carousel>
        ) : (
          <img className="absolute inset-0 object-contain" src={productImages[images[0]]} alt={name} />
        )}
      </div>
      <div className="flex flex-1 flex-col items-start py-6 pl-6 pr-4">
        <div className="flex w-full justify-between gap-2">
          <div className="min-w-0">
            <h2 className="break-words text-lg font-bold leading-5">{name}</h2>
            <p className="mt-2 break-words font-bold leading-5 text-[var(--accent-text)]">
              {price.toLocaleString(locale, { style: "currency", currency: "USD" })}
            </p>
          </div>
          <button
            className="product-favorite size-11 shrink-0 rounded-full"
            aria-label={t(`Favorite ${name}`, `${name} в избранном`, `Sevimli: ${name}`)}
            aria-pressed={favorite}
            onClick={onFavorite}
          >
            <img src={favorite ? saved : heart} alt="" />
            {favorite && <img src={outline} alt="" />}
          </button>
        </div>
        <div
          className="mb-[19px] mt-[7px] flex items-center gap-0.5"
          role="img"
          aria-label={t(
            `${rating} out of 5 stars, ${reviews} reviews`,
            `${rating} из 5 звёзд, отзывов: ${reviews}`,
            `5 yulduzdan ${rating}, ${reviews} ta sharh`,
          )}
        >
          {[1, 2, 3, 4, 5].map((value) => (
            <img key={value} className="size-4" alt="" src={value <= rating ? star : emptyStar} />
          ))}
          <span className="ml-0.5 text-sm leading-[19px] text-[var(--muted)]">({reviews})</span>
        </div>
        <button className="product-edit mt-auto" onClick={onEdit}>
          {t("Edit Product", "Изменить товар", "Mahsulotni tahrirlash")}
        </button>
      </div>
    </article>
  );
}

export default ProductCard;
