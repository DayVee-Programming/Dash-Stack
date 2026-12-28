import AnalyticsContent from "./AnalyticsContent";
import { useSearchParams } from "react-router";
import { usePreferences } from "@/contexts/Preferences";
import ContentHeading from "@/components/headings/ContentHeading";
import { useContext } from "react";
import DashboardCard from "@/components/cards/DashboardCard";
import SalesChart from "@/components/charts/SalesChart";
import DealsCard from "@/components/cards/DealsCard";
import { AppContext } from "@/contexts/AppContext";

const HomeContent = () => {
  const { t } = usePreferences();
  const [params, setParams] = useSearchParams();
  const analytics = params.get("view") === "analytics";
  const { dashboardCards } = useContext(AppContext);

  return (
    <div className="home-content">
      <div className="content">
        <div className="flex items-center justify-between gap-3 flex-wrap mb-6">
          <ContentHeading label={t("Dashboard", "Обзор", "Boshqaruv paneli")} />
          <button className="panel dashboard-switch" onClick={() => setParams(analytics ? {} : { view: "analytics" })}>
            {analytics
              ? t("Overview", "Обзор", "Umumiy ko‘rinish")
              : t("Analytics", "Аналитика", "Tahlil")}
          </button>
        </div>
        {analytics ? <AnalyticsContent /> : (
          <>
            <div className="cards">
              {dashboardCards.map((dashboardCard) => (
                <DashboardCard dashboardCard={dashboardCard} key={dashboardCard.title} />
              ))}
            </div>
            <SalesChart />
            <DealsCard />
          </>
        )}
      </div>
    </div>
  );
};

export default HomeContent;
