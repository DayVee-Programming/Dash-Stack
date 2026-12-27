import { AppContext } from "@/contexts/AppContext";
import type { Page } from "@/types/contexts.types";
import { useContext, type FC } from "react";

export type MainHeadingProps = {
  page: Page;
};

const MainHeading: FC<MainHeadingProps> = ({ page }) => {
  const { isMainSidebarCollapsed, breakpoints } = useContext(AppContext);

  return (
    <div
      className={`main-heading ${page.name === "" ? "no-text" : ""} ${
        isMainSidebarCollapsed || breakpoints[992]
          ? "left-[-15px] w-[calc(100%+30px)] text-center"
          : ""
      }`}
    >
      <span className="main-heading-span">{page.name}</span>
    </div>
  );
};

export default MainHeading;
