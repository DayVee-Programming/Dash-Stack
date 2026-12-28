import { usePreferences } from "@/contexts/Preferences";
import { Link } from "react-router";
import notFoundImgSrc from "@/assets/images/icons/not-found.svg";

const NotFoundPage = () => {
  const { t } = usePreferences();
  return (
    <div className="not-found-page flex justify-center items-center min-h-[100svh] bg-clr-3 p-[15px] before:absolute before:inset-0 before:bg-[url(../../assets/images/icons/shapes.svg)] before:bg-center before:bg-cover before:bg-no-repeat">
      <div className="page-container flex flex-col !max-w-[630px] border-[0.3px] border-clr-26 rounded-[24px] bg-[var(--panel)] sm:!px-[106px] xsm:!px-[70px] !px-[50px] sm:py-[102px] xsm:py-[70px] py-[50px] z-[10]">
        {/* Not found image */}
        <img
          className="max-w-[390px] w-full sm:mb-[98px] xsm:mb-[50px] mb-[30px]"
          src={notFoundImgSrc}
          alt="404"
        />

        <span className="not-found-page-span">{t("Looks like you’ve got lost…", "Страница не найдена", "Sahifa topilmadi")}</span>
        <Link className="not-found-page-link" to="/">
          {t("Back to Dashboard", "Вернуться на главную", "Bosh sahifaga qaytish")}
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;
