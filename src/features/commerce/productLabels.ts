import type { Translate } from "@/contexts/Preferences";
import type { Product } from "@/data/products";

export function productName(product: Product, t: Translate) {
  const { id, name } = product;
  // Translate only unchanged sample names. Custom catalog entries are user content.
  if (id === "dress" && name === "Women’s Dress") return t(name, "Женское платье", "Ayollar ko‘ylagi");
  if (id === "camera" && name === "Camera") return t(name, "Фотоаппарат", "Fotoapparat");
  if (id === "chair" && name === "Minimal Chair Tool") return t(name, "Минималистичный стул", "Minimalist stul");
  if (id === "mouse" && name === "Gumbo Mouse") return t(name, "Мышь Gumbo", "Gumbo sichqonchasi");
  if (id === "tripod" && name === "Camera Tripod") return t(name, "Штатив для камеры", "Kamera shtativi");
  return name;
}

export function matchesProduct(product: Product, query: string, t: Translate) {
  const normalize = (value: string) => value.toLowerCase().replace(/[‘’ʻʼ]/g, "'");
  const term = normalize(query.trim());
  return normalize(product.name).includes(term) || normalize(productName(product, t)).includes(term);
}

export function categoryName(category: string, t: Translate) {
  switch (category) {
    case "Digital Product": return t(category, "Цифровой товар", "Raqamli mahsulot");
    case "Fashion": return t(category, "Одежда", "Kiyim");
    case "Mobile": return t(category, "Телефоны", "Telefonlar");
    case "Electronic": return t(category, "Электроника", "Elektronika");
    case "Furniture": return t(category, "Мебель", "Mebel");
    default: return category;
  }
}

export function paletteNames(t: Translate) {
  return {
    gray: t("Black, gray, pink", "Чёрный, серый, розовый", "Qora, kulrang, pushti"),
    yellow: t("Black, red, blue, yellow", "Чёрный, красный, синий, жёлтый", "Qora, qizil, ko‘k, sariq"),
    wine: t("Burgundy, sky blue, navy, blue", "Бордовый, голубой, тёмно-синий, синий", "Bordo, havorang, to‘q ko‘k, ko‘k"),
    blue: t("Blue, black, burgundy", "Синий, чёрный, бордовый", "Ko‘k, qora, bordo"),
  } satisfies Record<Product["colors"], string>;
}
