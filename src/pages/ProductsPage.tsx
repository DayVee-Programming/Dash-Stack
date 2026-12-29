import PageContent from "@/components/contents/PageContent";
import ProductGrid from "@/features/commerce/ProductGrid";
import { usePreferences } from "@/contexts/Preferences";
import Carousel from "@/components/Carousel";
import bannerPrev from "@/assets/images/products/banner-prev.svg";
import bannerNext from "@/assets/images/products/banner-next.svg";

function ProductsPage() {
  const { t } = usePreferences();
  const promotions = [
    {
      title: t("Enjoy free home", "Бесплатная доставка", "Yozda uyingizga"),
      subtitle: t("delivery in this summer", "на дом этим летом", "bepul yetkazamiz"),
      description: t(
        "Designer Dresses - Pick from trendy Designer Dress.",
        "Выберите платье из новой дизайнерской коллекции.",
        "Dizaynerlar kolleksiyasidan zamonaviy ko‘ylak tanlang.",
      ),
    },
    {
      title: "Apple Watch",
      subtitle: "Series 4",
      description: t(
        "Explore the collection in black, pink and white.",
        "Смотрите модели в чёрном, розовом и белом цветах.",
        "Qora, pushti va oq modellardan birini tanlang.",
      ),
    },
  ];

  return (
    <PageContent title={t("Products", "Товары", "Mahsulotlar")}>
      <div className="products-page">
        <section aria-label={t("Promotions", "Акции", "Aksiyalar")}>
          <Carousel
            className="promotion"
            previousLabel={t("Previous promotion", "Предыдущая акция", "Oldingi aksiya")}
            nextLabel={t("Next promotion", "Следующая акция", "Keyingi aksiya")}
            previousIcon={<img src={bannerPrev} alt="" className="-scale-x-100" />}
            nextIcon={<img src={bannerNext} alt="" />}
          >
            {promotions.map(promotion => (
              <div key={promotion.title}>
                <p>{t("September 12–22", "12–22 сентября", "12–22 sentabr")}</p>
                <h2>{promotion.title}<br />{promotion.subtitle}</h2>
                <p>{promotion.description}</p>
                <a
                  href="#products"
                  className="inline-block rounded-[11px] bg-[#ff8743] px-8 py-2 font-bold text-sm leading-7 tracking-[1px] hover:brightness-95"
                >
                  {t("Get Started", "Начать", "Boshlash")}
                </a>
              </div>
            ))}
          </Carousel>
        </section>
        <ProductGrid />
      </div>
    </PageContent>
  );
}

export default ProductsPage;
