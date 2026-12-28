import { useContext, useState, type MouseEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { Menu, MenuItem, Tooltip } from "@mui/material";
import {
  Bell, Check, ChevronDown, Languages, LogOut, Menu as MenuIcon,
  Moon, Search, Settings, Sun, X,
} from "lucide-react";
import { AppContext } from "@/contexts/AppContext";
import { languages, usePreferences, type Language } from "@/contexts/Preferences";
import { useStoredState } from "@/utils/useStoredState";
import { defaultSettings } from "@/data/settings";
import avatar from "@/assets/images/people/1.webp";

type MenuName = "notifications" | "language" | "profile";

export default function MainHeader() {
  const { setIsMainSidebarCollapsed, setIsMainDrawerOpen, pages, breakpoints } = useContext(AppContext);
  const { t, language, setLanguage, theme, setTheme } = usePreferences();
  const [settings] = useStoredState("dashstack.settings", defaultSettings);
  const [menu, setMenu] = useState<{ name: MenuName; anchor: HTMLElement } | null>(null);
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState("");
  const [read, setRead] = useStoredState("dashstack.notificationsRead", false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const themeLabel = theme === "dark"
    ? t("Light mode", "Светлая тема", "Yorug‘ rejim")
    : t("Dark mode", "Тёмная тема", "Tungi rejim");
  const search = t("Search", "Поиск", "Qidirish");
  const matches = pages.filter((page): page is typeof page & { route: string } =>
    !!page.route && page.route !== "/logout" &&
    page.name.toLowerCase().includes(query.trim().toLowerCase()));
  const notifications = [
    ["/orders", t("New order received", "Получен новый заказ", "Yangi buyurtma keldi")],
    ["/team", t("New team member", "Новый участник команды", "Jamoaga yangi a’zo qo‘shildi")],
    ["/inbox", t("New message", "Новое сообщение", "Yangi xabar")],
  ];
  function open(name: MenuName) {
    return (event: MouseEvent<HTMLButtonElement>) => setMenu({ name, anchor: event.currentTarget });
  }

  function closeSearch() {
    setSearching(false);
    setQuery("");
  }

  function visit(path: string) {
    closeSearch();
    setMenu(null);
    navigate(path);
  }

  function searchProducts() {
    const target = ["/orders", "/products/stock", "/favorites"].includes(pathname) ? pathname : "/products";
    visit(target + "?q=" + encodeURIComponent(query.trim()));
  }

  return (
    <header className="topbar">
      <button className="icon-btn" aria-label={t("Menu", "Меню", "Menyu")}
        onClick={() => breakpoints[768] ? setIsMainDrawerOpen(true) : setIsMainSidebarCollapsed(prev => !prev)}>
        <MenuIcon />
      </button>
      <button className="icon-btn small-search" aria-label={search} onClick={() => setSearching(true)}>
        <Search />
      </button>
      <form role="search" className={`top-search ${searching ? "expanded" : ""}`}
        onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) closeSearch(); }}
        onSubmit={e => {
          e.preventDefault();
          if (!query.trim()) return;
          if (matches[0]?.route) visit(matches[0].route);
          else searchProducts();
        }}
        onKeyDown={e => { if (e.key === "Escape") closeSearch(); }}>
        <Search />
        <input aria-label={search} placeholder={search} value={query}
          ref={input => { if (searching) input?.focus(); }}
          onChange={e => setQuery(e.target.value)} />
        {searching && <button type="button" onClick={closeSearch} aria-label={t("Close", "Закрыть", "Yopish")}><X /></button>}
        {query.trim() && (
          <div className="panel search-results">
            {matches.map(page => (
              <button type="button" key={page.route} onClick={() => visit(page.route)}>{page.name}</button>
            ))}
            <button type="button" onClick={searchProducts}>
              {t("Search catalog", "Искать в каталоге", "Katalogdan qidirish")} “{query}”
            </button>
          </div>
        )}
      </form>
      <div className="top-actions">
        <Tooltip title={themeLabel}>
          <button className="icon-btn" aria-label={themeLabel}
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
            {theme === "dark" ? <Sun /> : <Moon />}
          </button>
        </Tooltip>
        <button className="icon-btn bell" aria-label={t("Notifications", "Уведомления", "Bildirishnomalar")}
          onClick={open("notifications")}>
          <Bell />{!read && <span>{notifications.length}</span>}
        </button>
        <button className="language-picker" aria-label={t("Language", "Язык", "Til")} onClick={open("language")}>
          <Languages /><span>{languages[language]}</span><ChevronDown />
        </button>
        <button className="profile-picker" onClick={open("profile")} aria-label={settings.name}>
          <img alt="" src={settings.logo || avatar} />
          <span>{settings.name}<small>{t("Admin", "Администратор", "Administrator")}</small></span>
          <ChevronDown />
        </button>
      </div>
      <Menu open={!!menu} anchorEl={menu?.anchor ?? null} onClose={() => setMenu(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        slotProps={{ paper: { className: "topbar-menu" } }}>
        {menu?.name === "language" && (Object.keys(languages) as Language[]).map(code => (
          <MenuItem key={code} selected={code === language} onClick={() => { setLanguage(code); setMenu(null); }}>
            {languages[code]} {language === code && <Check />}
          </MenuItem>
        ))}
        {menu?.name === "profile" && [
          <MenuItem key="settings" component={Link} to="/settings" onClick={() => setMenu(null)}>
            <Settings />{t("Manage account", "Управление профилем", "Profilni boshqarish")}
          </MenuItem>,
          <MenuItem key="logout" component={Link} to="/logout" onClick={() => setMenu(null)}>
            <LogOut />{t("Logout", "Выйти", "Chiqish")}
          </MenuItem>,
        ]}
        {menu?.name === "notifications" && notifications.map(([path, label]) => (
          <MenuItem key={path} onClick={() => { setRead(true); visit(path); }}>{label}</MenuItem>
        ))}
        {menu?.name === "notifications" && !read && (
          <MenuItem onClick={() => { setRead(true); setMenu(null); }}>
            <Check />{t("Mark all as read", "Прочитать все", "Barchasini o‘qish")}
          </MenuItem>
        )}
      </Menu>
    </header>
  );
}
