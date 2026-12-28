import MainHeader from "@/components/headers/MainHeader";
import DocumentMetadata from "@/components/contents/DocumentMetadata";
import { Navigate } from "react-router";
import { useStoredState } from "@/utils/useStoredState";
import { Suspense, useEffect } from "react";
import { LinearProgress } from "@mui/material";
import { useLocation } from "react-router";
import MainDrawer from "@/components/drawers/MainDrawer";
import MainSidebar from "@/components/sidebars/MainSidebar";
import { AppContext } from "@/contexts/AppContext";
import { Drawer } from "@mui/material";
import { useContext } from "react";
import { Outlet } from "react-router";

const DefaultPage = () => {
  const { isMainSidebarOpen, isMainDrawerOpen, setIsMainDrawerOpen } = useContext(AppContext);

  const { pathname } = useLocation();
  const [signedOut] = useStoredState("dashstack.signedOut", false);
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    setIsMainDrawerOpen(false);
  }, [pathname, setIsMainDrawerOpen]);

  if (signedOut) return <Navigate to="/login" replace />;
  return (
    <div className="default-page">
      <DocumentMetadata />
      <div className="page-container flex !pl-0 !pr-0">
        {isMainSidebarOpen ? <MainSidebar /> : null}
        <Drawer
          className="main-drawer-container"
          open={isMainDrawerOpen}
          onClose={() => setIsMainDrawerOpen(false)}
          slotProps={{
            paper: {
              sx: {
                width: "250px",
              },
            },
          }}
        >
          <MainDrawer />
        </Drawer>

        {/* Main content */}
        <main className="min-w-0">
          <MainHeader />
          <Suspense fallback={<LinearProgress />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
};

export default DefaultPage;
