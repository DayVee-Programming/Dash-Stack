import ChatImage from "@/components/images/ChatImage";
import GridImage from "@/components/images/GridImage";
import Grid2Image from "@/components/images/Grid2Image";
import HeartImage from "@/components/images/HeartImage";
import ListImage from "@/components/images/ListImage";
import SpeedImage from "@/components/images/SpeedImage";
import { useEffect, useState } from "react";
import GiftImage from "@/components/images/GiftImage";
import CalendarImage from "@/components/images/CalendarImage";
import TaskImage from "@/components/images/TaskImage";
import PeopleImage from "@/components/images/PeopleImage";
import CashImage from "@/components/images/CashImage";
import GraphImage from "@/components/images/GraphImage";
import PersonImage from "@/components/images/PersonImage";
import Grid3Image from "@/components/images/Grid3Image";
import SettingsImage from "@/components/images/SettingsImage";
import LogoutImage from "@/components/images/LogoutImage";
import People2Image from "@/components/images/People2Image";
import BoxImage from "@/components/images/BoxImage";
import Graph2Image from "@/components/images/Graph2Image";
import TimeImage from "@/components/images/TimeImage";
import type {
  AppContextProviderProps,
  Breakpoints,
  DashboardCard,
  IsMainDrawerOpen,
  IsMainSidebarCollapsed,
  IsMainSidebarOpen,
  Page,
} from "@/types/contexts.types";
import { usePreferences } from "@/contexts/Preferences";
import { AppContext } from "@/contexts/AppContext";

import { navigation } from "@/data/navigation";

const cardLabels: typeof navigation = {
  "Total User": t => t("Total User", "Пользователи", "Foydalanuvchilar"),
  "Total Order": t => t("Total Order", "Заказы", "Buyurtmalar"),
  "Total Sales": t => t("Total Sales", "Продажи", "Savdo hajmi"),
  "Total Pending": t => t("Total Pending", "В ожидании", "Kutilmoqda"),
  "Up from yesterday": t => t("Up from yesterday", "Рост за день", "Kecha bilan solishtirganda"),
  "Down from yesterday": t => t("Down from yesterday", "Спад за день", "Kechadan past"),
  "Up from past week": t => t("Up from past week", "Рост за неделю", "O‘tgan haftadan yuqori"),
};

export function AppContextProvider({ children }: AppContextProviderProps) {
  // Variables
  const { t } = usePreferences();
  const [pages, setPages] = useState<Page[]>([
    {
      name: "Dashboard",
      image: <SpeedImage />,
      route: "/",
    },
    {
      name: "Products",
      image: <GridImage />,
      route: "/products",
    },
    {
      name: "Favorites",
      image: <HeartImage />,
      route: "/favorites",
    },
    {
      name: "Inbox",
      image: <ChatImage />,
      route: "/inbox",
    },
    {
      name: "Order Lists",
      image: <ListImage />,
      route: "/orders",
    },
    {
      name: "Product Stock",
      image: <Grid2Image />,
      route: "/products/stock",
    },
    {
      name: "PAGES",
      type: "section",
    },
    {
      name: "Pricing",
      image: <GiftImage />,
      route: "/pricing",
    },
    {
      name: "Calendar",
      image: <CalendarImage />,
      route: "/calendar",
    },
    {
      name: "To-Do",
      image: <TaskImage />,
      route: "/todo",
    },
    {
      name: "Contact",
      image: <PeopleImage />,
      route: "/contact",
    },
    {
      name: "Invoice",
      image: <CashImage />,
      route: "/invoice",
    },
    {
      name: "UI Elements",
      image: <GraphImage />,
      route: "/ui",
    },
    {
      name: "Team",
      image: <PersonImage />,
      route: "/team",
    },
    {
      name: "Table",
      image: <Grid3Image />,
      route: "/table",
    },
    {
      name: "",
      type: "section",
    },
    {
      name: "Settings",
      image: <SettingsImage />,
      route: "/settings",
    },
    {
      name: "Logout",
      image: <LogoutImage />,
      route: "/logout",
    },
  ]);
  const [isMainSidebarOpen, setIsMainSidebarOpen] = useState<IsMainSidebarOpen>(true);
  const [isMainSidebarCollapsed, setIsMainSidebarCollapsed] =
    useState<IsMainSidebarCollapsed>(false);
  const [breakpoints, setBreakpoints] = useState<Breakpoints>({
    480: false,
    576: false,
    768: false,
    992: false,
    1200: false,
    1400: false,
  });
  const [isMainDrawerOpen, setIsMainDrawerOpen] = useState<IsMainDrawerOpen>(false);
  const [dashboardCards, setDashboardCards] = useState<DashboardCard[]>([
    {
      title: "Total User",
      number: "40,689",
      image: <People2Image />,
      trend: "up",
      percentage: "8.5%",
      description: "Up from yesterday",
    },
    {
      title: "Total Order",
      number: "10293",
      image: <BoxImage />,
      trend: "up",
      percentage: "1.3%",
      description: "Up from past week",
    },
    {
      title: "Total Sales",
      number: "$89,000",
      image: <Graph2Image />,
      trend: "down",
      percentage: "4.3%",
      description: "Down from yesterday",
    },
    {
      title: "Total Pending",
      number: "2040",
      image: <TimeImage />,
      trend: "up",
      percentage: "1.8%",
      description: "Up from yesterday",
    },
  ]);

  // Hooks
  useEffect(() => {
    if (typeof window === "undefined") return;
    const updateBreakpoints = () => {
      setBreakpoints({
        480: window.innerWidth <= 480,
        576: window.innerWidth <= 576,
        768: window.innerWidth <= 768,
        992: window.innerWidth <= 992,
        1200: window.innerWidth <= 1200,
        1400: window.innerWidth <= 1400,
      });
      setIsMainSidebarCollapsed(window.innerWidth <= 992);
    };
    updateBreakpoints();
    let timer = 0;
    const onResize = () => {
      // Debounce
      window.clearTimeout(timer);
      timer = window.setTimeout(updateBreakpoints, 100);
    };
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <AppContext.Provider
      value={{
        pages: pages.map(page => ({
          ...page,
          name: navigation[page.route ?? page.name]?.(t) ?? page.name,
        })),
        setPages,
        isMainSidebarOpen,
        setIsMainSidebarOpen,
        isMainSidebarCollapsed,
        setIsMainSidebarCollapsed,
        breakpoints,
        setBreakpoints,
        isMainDrawerOpen,
        setIsMainDrawerOpen,
        dashboardCards: dashboardCards.map(card => ({
          ...card,
          title: cardLabels[card.title]?.(t) ?? card.title,
          description: cardLabels[card.description]?.(t) ?? card.description,
        })),
        setDashboardCards,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}
