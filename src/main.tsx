import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@/assets/scss/main.scss";
import "@/assets/scss/main.css";
import { createBrowserRouter, RouterProvider } from "react-router";
import { ToastContainer } from "react-toastify";
import NotFoundPage from "@/pages/NotFoundPage.tsx";
import DefaultPage from "@/pages/DefaultPage";
import ProductsPage from "@/pages/ProductsPage";
import HomeContent from "./components/contents/HomeContent";
import { Analytics } from "@vercel/analytics/react";
import { AppContextProvider } from "@/contexts/AppContextProvider";
import { DropdownContextProvider } from "@/contexts/DropdownContextProvider";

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
    ],
  },
  {
    path: "*",
    element: <NotFoundPage />,
  },
]);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AppContextProvider>
      <DropdownContextProvider>
        <RouterProvider router={router} />

        <ToastContainer />
        <Analytics />
      </DropdownContextProvider>
    </AppContextProvider>
  </StrictMode>
);
