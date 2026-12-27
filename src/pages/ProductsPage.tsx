import MainHeader from "@/components/headers/MainHeader";
import ContentHeading from "@/components/headings/ContentHeading";
import ProductCard from "@/components/cards/ProductCard";
import { watches } from "@/data/products";
import { useState } from "react";
import bannerPrev from "@/assets/images/products/banner-prev.svg";
import bannerNext from "@/assets/images/products/banner-next.svg";

const promotions = [
  {
    title: (
      <>
        Enjoy free home
        <br />
        delivery in this summer
      </>
    ),
    description: "Designer Dresses - Pick from trendy Designer Dress.",
  },
  {
    title: "Apple Watch Series 4",
    description: "Explore the collection in black, pink and white.",
  },
];

function ProductsPage() {
  const [slide, setSlide] = useState(0);
  const promotion = promotions[slide];

  function changeSlide(step: number) {
    setSlide((current) => (current + step + promotions.length) % promotions.length);
  }

  return (
    <div className="products-page">
      <MainHeader />
      <div className="px-5 py-[25px] min-[577px]:p-[30px]">
        <ContentHeading label="Products" />
        <section className="promotion" aria-label="Promotions">
          <button aria-label="Previous promotion" onClick={() => changeSlide(-1)}>
            <img src={bannerPrev} alt="" className="-scale-x-100" />
          </button>
          <div>
            <div aria-live="polite">
              <p>September 12-22</p>
              <h2>{promotion.title}</h2>
              <p className="opacity-80">{promotion.description}</p>
            </div>
            <a
              href="#products"
              className="inline-block rounded-[11px] bg-[#ff8743] px-8 py-2 font-bold text-sm leading-7 tracking-[1px] hover:brightness-95"
            >
              Get Started
            </a>
          </div>
          <button aria-label="Next promotion" onClick={() => changeSlide(1)}>
            <img src={bannerNext} alt="" />
          </button>
        </section>
        <section
          id="products"
          aria-label="Products"
          className="grid grid-cols-1 gap-[clamp(16px,2vw,30px)] scroll-mt-24 sm:grid-cols-2 min-[1150px]:grid-cols-3"
        >
          {watches.map((watch, index) => (
            <ProductCard key={watch.color} initialImage={index} />
          ))}
        </section>
      </div>
    </div>
  );
}

export default ProductsPage;
