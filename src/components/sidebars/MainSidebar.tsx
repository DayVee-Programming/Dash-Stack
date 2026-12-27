import { useContext } from "react";
import PageButton from "@/components/buttons/PageButton";
import { Link } from "react-router";
import MainHeading from "@/components/headings/MainHeading";
import type { Page } from "@/types/contexts.types";
import { AppContext } from "@/contexts/AppContext";
import logoImgSrc from "@/assets/images/icons/logo.svg";

const MainSidebar = () => {
  const { pages, isMainSidebarCollapsed, breakpoints } = useContext(AppContext);

  return (
    <div
      className={`max-w-[240px] w-full min-[769px]:flex hidden flex-col pt-[24px] pb-[24px] shrink-0 duration-200 ${
        isMainSidebarCollapsed || breakpoints[992] ? "max-w-[110px]" : ""
      }`}
    >
      <Link className="flex justify-center mb-[30px]" to="/">
        {/* Logo image */}
        <img className="w-[90px] h-[25px]" src={logoImgSrc} alt="Logo image" />
      </Link>
      <nav>
        <ul
          className={`flex flex-col pl-[24px] pr-[24px] ${
            isMainSidebarCollapsed || breakpoints[992] ? "pl-[15px] pr-[15px]" : ""
          }`}
        >
          {pages.map((page: Page) => (
            <li className="pages-item" key={page.name}>
              {page?.type === "section" ? (
                <MainHeading page={page} key={page.name} />
              ) : (
                <PageButton
                  styles={
                    page.route === "/" || page.route === "/products" ? "" : "cursor-not-allowed"
                  }
                  page={page}
                  key={page.name}
                />
              )}
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
};

export default MainSidebar;
