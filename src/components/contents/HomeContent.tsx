import AnalyticsContent from "./AnalyticsContent";
import { useSearchParams } from "react-router";
import { usePreferences } from "@/contexts/Preferences";
import ContentHeading from "@/components/headings/ContentHeading";
import { useContext } from "react";
import DashboardCard from "@/components/cards/DashboardCard";
import SalesChart from "@/components/charts/SalesChart";
import DealsCard from "@/components/cards/DealsCard";
import { AppContext } from "@/contexts/AppContext";
import { useEntrance } from "./useEntrance";

const HomeContent = () => {
  const { t } = usePreferences();
  const [params, setParams] = useSearchParams();
  const analytics = params.get("view") === "analytics";
  const { dashboardCards } = useContext(AppContext);
  const headingRef = useEntrance(".content-heading");
  const cardsRef = useEntrance(".dashboard-card", 0.055);

  return (
    <div className="home-content">
      <div className="content">
        <div ref={headingRef} className="flex items-center justify-between gap-3 flex-wrap mb-6">
          <ContentHeading label={t("Dashboard", "Обзор", "Boshqaruv paneli")} />
          <button className="panel dashboard-switch" onClick={() => setParams(analytics ? {} : { view: "analytics" })}>
            {analytics
              ? t("Overview", "Обзор", "Umumiy ko‘rinish")
              : t("Analytics", "Аналитика", "Tahlil")}
          </button>
        </div>
        {analytics ? <AnalyticsContent /> : (
          <>
            <div ref={cardsRef} className="cards">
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
