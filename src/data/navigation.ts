import type { Translate } from "@/contexts/Preferences";

export const navigation: Record<string, (t: Translate) => string> = {
  "/": t => t("Dashboard", "Обзор", "Boshqaruv paneli"),
  "/products": t => t("Products", "Товары", "Mahsulotlar"),
  "/favorites": t => t("Favorites", "Избранное", "Saralanganlar"),
  "/inbox": t => t("Inbox", "Входящие", "Xatlar"),
  "/orders": t => t("Order Lists", "Заказы", "Buyurtmalar"),
  "/products/stock": t => t("Product Stock", "Остатки", "Mahsulot zaxirasi"),
  PAGES: t => t("PAGES", "СТРАНИЦЫ", "SAHIFALAR"),
  "/pricing": t => t("Pricing", "Тарифы", "Tariflar"),
  "/calendar": t => t("Calendar", "Календарь", "Taqvim"),
  "/todo": t => t("To-Do", "Задачи", "Vazifalar"),
  "/contact": t => t("Contact", "Контакты", "Kontaktlar"),
  "/invoice": t => t("Invoice", "Счёт", "Hisob-faktura"),
  "/ui": t => t("UI Elements", "Элементы UI", "UI elementlari"),
  "/team": t => t("Team", "Команда", "Jamoa"),
  "/table": t => t("Table", "Таблица", "Jadval"),
  "/settings": t => t("Settings", "Настройки", "Sozlamalar"),
  "/logout": t => t("Logout", "Выйти", "Chiqish"),
};
