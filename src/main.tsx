import { StrictMode, lazy } from "react";
import { createRoot } from "react-dom/client";
import "@/assets/scss/main.scss";
import "@/assets/scss/main.css";
import "@fontsource-variable/nunito-sans";
import "@/assets/scss/dashboard.css";
import "@/assets/scss/shell.css";
import "@/assets/scss/preferences.css";
import "@/assets/scss/reports.css";
import AccountPage from "@/pages/AccountPage";
import PreferencesProvider from "@/contexts/PreferencesProvider";
import { createBrowserRouter, RouterProvider } from "react-router";
import { ToastContainer } from "react-toastify";
import NotFoundPage from "@/pages/NotFoundPage.tsx";
import DefaultPage from "@/pages/DefaultPage";
import { Analytics } from "@vercel/analytics/react";
import { AppContextProvider } from "@/contexts/AppContextProvider";

const HomeContent = lazy(() => import("@/components/contents/HomeContent"));
const ProductsPage = lazy(() => import("@/pages/ProductsPage"));
const FavoritesPage = lazy(() => import("@/pages/FavoritesPage"));
const InboxPage = lazy(() => import("@/pages/InboxPage"));
const OrdersPage = lazy(() => import("@/pages/OrdersPage"));
const StockPage = lazy(() => import("@/pages/StockPage"));
const TodoPage = lazy(() => import("@/pages/TodoPage"));
const ContactPage = lazy(() => import("@/pages/ContactPage"));
const TeamPage = lazy(() => import("@/pages/TeamPage"));
const TablePage = lazy(() => import("@/pages/TablePage"));
const CalendarPage = lazy(() => import("@/pages/CalendarPage"));
const SettingsPage = lazy(() => import("@/pages/SettingsPage"));
const PricingPage = lazy(() => import("@/pages/PricingPage"));
const UiPage = lazy(() => import("@/pages/UiPage"));
const InvoicePage = lazy(() => import("@/pages/InvoicePage"));

const localPreview = ["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname);
const router = createBrowserRouter([
  {
    path: "/",
    element: <DefaultPage />,
    children: [
      {
        index: true,
        element: <HomeContent />,
      },
      {
        path: "products",
        element: <ProductsPage />,
      },
      { path: "favorites", element: <FavoritesPage /> },
      { path: "inbox", element: <InboxPage /> },
      { path: "orders", element: <OrdersPage /> },
      { path: "products/stock", element: <StockPage /> },
      { path: "todo", element: <TodoPage /> },
      { path: "contact", element: <ContactPage /> },
      { path: "team", element: <TeamPage /> },
      { path: "table", element: <TablePage /> },
      { path: "calendar", element: <CalendarPage /> },
      { path: "settings", element: <SettingsPage /> },
      { path: "pricing", element: <PricingPage /> },
      { path: "ui", element: <UiPage /> },
      { path: "invoice", element: <InvoicePage /> },
    ],
  },
  {
    path: "login",
    element: <AccountPage mode="login" />,
  },
  { path: "register", element: <AccountPage mode="register" /> },
  { path: "logout", element: <AccountPage mode="logout" /> },
  {
    path: "*",
    element: <NotFoundPage />,
  },
]);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <PreferencesProvider>
      <AppContextProvider>
        <RouterProvider router={router} />
        <ToastContainer />
        {!localPreview && <Analytics />}
      </AppContextProvider>
    </PreferencesProvider>
  </StrictMode>
);
