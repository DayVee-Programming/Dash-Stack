import { useContext } from "react";
import PageButton from "@/components/buttons/PageButton";
import { Link } from "react-router";
import MainHeading from "@/components/headings/MainHeading";
import type { Page } from "@/types/contexts.types";
import { AppContext } from "@/contexts/AppContext";
import logoImgSrc from "@/assets/images/icons/logo.svg";

const MainSidebar = () => {
  const { pages, isMainSidebarCollapsed } = useContext(AppContext);

  return (
    <div
      className="dashboard-sidebar"
      data-collapsed={isMainSidebarCollapsed}
    >
      <Link className="flex justify-center mb-[30px]" to="/">
        {/* Logo image */}
        <img className="w-[90px] h-[25px]" src={logoImgSrc} alt="Logo image" />
      </Link>
      <nav>
        <ul className="flex flex-col">
          {pages.map((page: Page) => (
            <li className="pages-item" key={page.name}>
              {page?.type === "section" ? (
                <MainHeading page={page} key={page.name} />
              ) : (
                <PageButton page={page} collapsed={isMainSidebarCollapsed} />
              )}
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
};

export default MainSidebar;
