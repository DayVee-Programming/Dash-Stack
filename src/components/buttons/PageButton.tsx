import type { Page } from "@/types/contexts.types";
import { Tooltip } from "@mui/material";
import type { FC } from "react";
import { NavLink } from "react-router";

export type PageButtonProps = {
  page: Page;
  collapsed?: boolean;
  styles?: string;
};

const PageButton: FC<PageButtonProps> = ({ page, collapsed = false, styles = "" }) => {
  return (
    <Tooltip
      title={collapsed ? page.name : null}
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
            `page-button ${isActive ? "active" : ""} ${styles}`
          }
          to={page.route ?? "#"}
        >
          <figure className="page-button-figure">{page?.image}</figure>
          {!collapsed && <span className="page-button-span">{page.name}</span>}
        </NavLink>
      </div>
    </Tooltip>
  );
};

export default PageButton;
