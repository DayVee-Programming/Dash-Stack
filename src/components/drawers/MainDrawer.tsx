import { useContext } from "react";
import { Link } from "react-router";
import { X } from "lucide-react";
import LogoImage from "@/components/images/LogoImage";
import MainHeading from "@/components/headings/MainHeading";
import PageButton from "@/components/buttons/PageButton";
import { AppContext } from "@/contexts/AppContext";
import { usePreferences } from "@/contexts/Preferences";

export default function MainDrawer() {
  const { pages, setIsMainDrawerOpen } = useContext(AppContext);
  const { t } = usePreferences();
  const close = () => setIsMainDrawerOpen(false);

  return (
    <div className="main-drawer">
      <div className="flex justify-between items-center mb-5 pr-3">
        <Link className="logo !mb-0" to="/" onClick={close} aria-label="DashStack">
          <LogoImage />
        </Link>
        <button className="icon-btn" onClick={close} aria-label={t("Close", "Закрыть", "Yopish")}>
          <X />
        </button>
      </div>
      <nav>
        <ul className="pages">
          {pages.map(page => (
            <li className="pages-item" key={page.name} onClick={page.route ? close : undefined}>
              {page.type === "section" ? (
                <MainHeading page={page} />
              ) : (
                <PageButton page={page} styles="justify-start [&_.page-button-span]:block" />
              )}
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
