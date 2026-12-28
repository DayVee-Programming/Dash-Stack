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

function readBreakpoints(): Breakpoints {
  const width = typeof window === "undefined" ? Infinity : window.innerWidth;
  return {
    480: width <= 480,
    576: width <= 576,
    768: width <= 768,
    992: width <= 992,
    1200: width <= 1200,
    1400: width <= 1400,
  };
}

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
  const [breakpoints, setBreakpoints] = useState(readBreakpoints);
  const [isMainSidebarCollapsed, setIsMainSidebarCollapsed] =
    useState<IsMainSidebarCollapsed>(breakpoints[992]);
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
    let current = readBreakpoints();
    const queries = Object.keys(current).map(size => window.matchMedia(`(max-width: ${size}px)`));
    const updateBreakpoints = () => {
      const next = readBreakpoints();
      if (next[992] !== current[992]) setIsMainSidebarCollapsed(next[992]);
      if (!next[768]) setIsMainDrawerOpen(false);
      current = next;
      setBreakpoints(next);
    };

    queries.forEach(query => query.addEventListener("change", updateBreakpoints));
    return () => {
      queries.forEach(query => query.removeEventListener("change", updateBreakpoints));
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
