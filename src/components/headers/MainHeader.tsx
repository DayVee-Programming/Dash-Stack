import { useContext, useEffect, useRef, useState, type MouseEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { Menu, MenuItem, ListSubheader, Tooltip } from "@mui/material";
import {
  Bell, Check, ChevronDown, KeyRound, Languages, LogOut, Menu as MenuIcon,
  Mail, Moon, Search, Settings, ShoppingBag, Sun, UserPlus, X,
} from "lucide-react";
import { AppContext } from "@/contexts/AppContext";
import { languages, usePreferences, type Language } from "@/contexts/Preferences";
import { useStoredState } from "@/utils/useStoredState";
import { defaultSettings } from "@/data/settings";
import ChangePasswordDialog from "@/features/account/ChangePasswordDialog";
import avatar from "@/assets/images/people/1.webp";

type MenuName = "notifications" | "language" | "profile";

export default function MainHeader() {
  const {
    isMainSidebarCollapsed, setIsMainSidebarCollapsed,
    isMainDrawerOpen, setIsMainDrawerOpen, pages, breakpoints,
  } = useContext(AppContext);
  const { t, language, setLanguage, theme, setTheme } = usePreferences();
  const [settings] = useStoredState("dashstack.settings", defaultSettings);
  const [menu, setMenu] = useState<{ name: MenuName; anchor: HTMLElement } | null>(null);
  const [changingPassword, setChangingPassword] = useState(false);
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState("");
  const searchButton = useRef<HTMLButtonElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const [read, setRead] = useStoredState<boolean | string[]>("dashstack.notificationsRead", false);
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
    { path: "/orders", icon: ShoppingBag, title: t("Orders", "Заказы", "Buyurtmalar"),
      detail: t("New order received", "Получен новый заказ", "Yangi buyurtma keldi") },
    { path: "/team", icon: UserPlus, title: t("Team", "Команда", "Jamoa"),
      detail: t("New team member", "Новый участник команды", "Jamoaga yangi a’zo qo‘shildi") },
    { path: "/inbox", icon: Mail, title: t("Inbox", "Входящие", "Kiruvchi"),
      detail: t("New message", "Новое сообщение", "Yangi xabar") },
  ];
  // Older demos stored one boolean for the whole menu.
  const readPaths = new Set(Array.isArray(read) ? read : []);
  const unread = notifications.filter(({ path }) => read !== true && !readPaths.has(path));
  const notificationTitle = t("Notifications", "Уведомления", "Bildirishnomalar");

  useEffect(() => {
    if (searching) searchInput.current?.focus();
  }, [searching]);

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

  function dismissSearch() {
    closeSearch();
    searchButton.current?.focus();
  }

  const suffix = "?q=" + encodeURIComponent(query.trim());
  const orderSearch = pathname === "/orders";
  return (
    <header className="topbar">
      <button className="icon-btn" aria-label={t("Menu", "Меню", "Menyu")}
        aria-expanded={breakpoints[768] ? isMainDrawerOpen : !isMainSidebarCollapsed}
        onClick={() => breakpoints[768] ? setIsMainDrawerOpen(true) : setIsMainSidebarCollapsed(prev => !prev)}>
        <MenuIcon />
      </button>
      <button ref={searchButton} className="icon-btn small-search" aria-label={search} onClick={() => setSearching(true)}>
        <Search />
      </button>
      <form role="search" className={`top-search ${searching ? "expanded" : ""}`}
        onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) closeSearch(); }}
        onSubmit={e => {
          e.preventDefault();
          if (!query.trim()) return;
          if (matches[0]?.route) visit(matches[0].route);
          else visit((orderSearch ? "/orders" : "/products") + suffix);
        }}
        onKeyDown={e => { if (e.key === "Escape") dismissSearch(); }}>
        <Search />
        <input aria-label={search} placeholder={search} value={query}
          ref={searchInput}
          onChange={e => setQuery(e.target.value)} />
        {searching && <button type="button" onClick={dismissSearch} aria-label={t("Close", "Закрыть", "Yopish")}><X /></button>}
        {query.trim() && (
          <div className="panel search-results">
            {matches.map(page => (
              <button type="button" key={page.route} onClick={() => visit(page.route)}>{page.name}</button>
            ))}
            <button type="button" onClick={() => visit("/products" + suffix)}>
              {t("Search catalog", "Искать в каталоге", "Katalogdan qidirish")} “{query}”
            </button>
            {orderSearch && <button type="button" onClick={() => visit("/orders" + suffix)}>
              {t("Search orders", "Искать в заказах", "Buyurtmalardan qidirish")} “{query}”
            </button>}
          </div>
        )}
      </form>
      <div className="top-actions">
        <div className="top-icons">
          <Tooltip title={themeLabel}>
            <button className="icon-btn" aria-label={themeLabel}
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
              {theme === "dark" ? <Sun /> : <Moon />}
            </button>
          </Tooltip>
          <button className="icon-btn bell" aria-label={unread.length ? `${notificationTitle} (${unread.length})` : notificationTitle}
            aria-haspopup="menu"
            aria-expanded={menu?.name === "notifications"}
            onClick={open("notifications")}>
            <Bell />{unread.length > 0 && <span>{unread.length}</span>}
          </button>
        </div>
        <button className="language-picker" aria-label={t("Language", "Язык", "Til")} onClick={open("language")}>
          <Languages /><span>{languages[language]}</span><ChevronDown />
        </button>
        <button className="profile-picker" onClick={open("profile")} aria-label={settings.name}
          aria-haspopup="menu" aria-expanded={menu?.name === "profile"}>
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
          <MenuItem key="password" aria-haspopup="dialog" onClick={() => {
            setMenu(null);
            setChangingPassword(true);
          }}>
            <KeyRound />{t("Change Password", "Изменить пароль", "Parolni o‘zgartirish")}
          </MenuItem>,
          <MenuItem key="logout" component={Link} to="/logout" onClick={() => setMenu(null)}>
            <LogOut />{t("Logout", "Выйти", "Chiqish")}
          </MenuItem>,
        ]}
        {menu?.name === "notifications" && (
          <ListSubheader className="notification-title">{notificationTitle}</ListSubheader>
        )}
        {menu?.name === "notifications" && notifications.map(({ path, icon: Icon, title, detail }) => (
          <MenuItem key={path} className="notification-item" onClick={() => {
            if (read !== true && !readPaths.has(path)) setRead([...readPaths, path]);
            visit(path);
          }}>
            <span className="notification-icon"><Icon /></span>
            <span>{title}<small>{detail}</small></span>
            {unread.some(item => item.path === path) && (
              <span className="unread-dot"><span className="sr-only">{t("Unread", "Не прочитано", "O‘qilmagan")}</span></span>
            )}
          </MenuItem>
        ))}
        {menu?.name === "notifications" && unread.length > 0 && (
          <MenuItem onClick={() => { setRead(true); setMenu(null); }}>
            <Check />{t("Mark all as read", "Прочитать все", "Barchasini o‘qish")}
          </MenuItem>
        )}
      </Menu>
      {changingPassword && <ChangePasswordDialog onClose={() => setChangingPassword(false)} />}
    </header>
  );
}
