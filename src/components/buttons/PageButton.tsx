import { AppContext } from "@/contexts/AppContext";
import type { Page } from "@/types/contexts.types";
import { Tooltip } from "@mui/material";
import { useContext, type FC } from "react";
import { NavLink } from "react-router";

export type PageButtonProps = {
  page: Page;
  styles?: string;
};

const PageButton: FC<PageButtonProps> = ({ page, styles = "" }) => {
  const { isMainSidebarCollapsed, breakpoints } = useContext(AppContext);

  return (
    <Tooltip
      title={isMainSidebarCollapsed && !breakpoints[768] ? page?.name : null}
      placement="right"
      slotProps={{
        tooltip: {
          sx: { fontSize: "15px", p: "14px 18px", backgroundColor: "#4880ff" },
        },
      }}
    >
      <div>
        <NavLink
          end
          aria-label={page.name}
          className={({ isActive }) =>
            `page-button ${isActive ? "active" : ""} ${
              isMainSidebarCollapsed || breakpoints[992]
                ? "justify-center pt-[13px] px-[10px] pb-[12px]"
                : ""
            } ${styles}`
          }
          to={page.route ?? "#"}
        >
          <figure className="page-button-figure">{page?.image}</figure>
          <span
            className={`page-button-span ${
              isMainSidebarCollapsed || breakpoints[992] ? "hidden" : ""
            }`}
          >
            {page.name}
          </span>
        </NavLink>
      </div>
    </Tooltip>
  );
};

export default PageButton;
