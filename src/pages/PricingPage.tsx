import { dateFormatter } from "@/utils/dates";
import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@mui/material";
import PageContent from "@/components/contents/PageContent";
import { usePreferences } from "@/contexts/Preferences";
import { useStoredState } from "@/utils/useStoredState";
import "@/features/pricing/pricing.css";

const plans = [
  { id: "basic", price: 14.99, included: 3 },
  { id: "standard", price: 49.99, included: 5 },
  { id: "premium", price: 89.99, included: 7 },
] as const;

type Plan = (typeof plans)[number]["id"];
type Trial = { plan: Plan; expires: number };
const trialDuration = 30 * 24 * 60 * 60 * 1000;

export default function PricingPage() {
  const { t, locale } = usePreferences();
  const [trial, setTrial] = useStoredState<Trial | null>("pricing.trial", null);
  const [choice, setChoice] = useState<Plan | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const active = trial && trial.expires > now ? trial : null;
  const expires = active?.expires;
  const canceling = active && choice === active.plan;

  // Long-lived tabs can cross the end of the trial without a navigation.
  useEffect(() => {
    if (!expires) return;
    // A 30-day timeout exceeds the browser's maximum delay. Split it into daily checks.
    const timer = window.setTimeout(() => setNow(Date.now()), Math.min(expires - now, 86400000));
    return () => window.clearTimeout(timer);
  }, [expires, now]);

  const names = {
    basic: t("Basic", "Базовый", "Oddiy"),
    standard: t("Standard", "Стандартный", "Standart"),
    premium: t("Premium", "Премиум", "Premium"),
  };
  const features = [
    t("Free Setup", "Бесплатная настройка", "Bepul sozlash"),
    t("20 User Connection", "Подключение 20 пользователей", "20 ta foydalanuvchini ulash"),
    t("Bandwidth Limit 10 GB", "Лимит трафика 10 ГБ", "Trafik chegarasi 10 GB"),
    t("Analytics Report", "Аналитический отчёт", "Tahliliy hisobot"),
    t("Public API Access", "Доступ к публичному API", "Ochiq API dan foydalanish"),
    t("Custom Content Management", "Управление контентом", "Kontentni boshqarish"),
    t("Plugin Integration", "Интеграция плагинов", "Plaginlarni ulash"),
  ];
  const price = new Intl.NumberFormat(locale, {
    currency: "USD", style: "currency", currencyDisplay: "narrowSymbol",
  });
  const trialEnds = active && dateFormatter(locale, { dateStyle: "medium" }).format(new Date(active.expires));
  const start = t("Start Your 30 Day Free Trial", "Попробовать бесплатно на 30 дней", "30 kun bepul sinab ko‘rish");
  const switchPlan = t("Switch plan", "Сменить тариф", "Tarifni almashtirish");
  const end = t("End trial", "Завершить пробный период", "Sinov muddatini tugatish");

  function confirm() {
    if (!choice) return;
    const timestamp = Date.now();
    setTrial(canceling ? null : { plan: choice, expires: active?.expires ?? timestamp + trialDuration });
    setNow(timestamp);
    setChoice(null);
  }

  return (
    <PageContent title={t("Pricing", "Тарифы", "Tariflar")}>
      <div className="pricing-plans">
        {plans.map(({ id, price: amount, included }) => {
          const selected = active?.plan === id;
          const action = selected ? end : active ? switchPlan : start;
          return (
            <article key={id} className="pricing-card panel" data-featured={id === "standard"} data-selected={selected}>
              <header>
                <h2>{names[id]}</h2>
                <p>{t("Monthly Charge", "В месяц", "Oylik to‘lov")}</p>
                <strong>{price.format(amount)}</strong>
              </header>
              <ul>
                {features.map((feature, index) => (
                  <li key={feature} data-available={index < included}>
                    {feature}
                    {index >= included && (
                      <span className="sr-only">{t(" (not included)", " (не входит)", " (kiritilmagan)")}</span>
                    )}
                  </li>
                ))}
              </ul>
              <footer>
                <button className="pricing-cta" onClick={() => setChoice(id)}>
                  {selected ? t("Manage trial", "Управление", "Sinovni boshqarish")
                    : t("Get Started", "Начать", "Boshlash")}
                  <span className="sr-only"> {names[id]}</span>
                </button>
                <button className="pricing-trial" onClick={() => setChoice(id)}>
                  {selected
                    ? t(`Trial ends ${trialEnds}`, `Пробный период до ${trialEnds}`, `Sinov muddati ${trialEnds} gacha`)
                    : action}
                  <span className="sr-only"> {names[id]}</span>
                </button>
              </footer>
            </article>
          );
        })}
      </div>
      <Dialog open={!!choice} onClose={() => setChoice(null)} fullWidth maxWidth="xs" aria-labelledby="pricing-heading">
        <DialogTitle id="pricing-heading">{choice && names[choice]}</DialogTitle>
        <DialogContent>
          <p className="pricing-description">
            {canceling
              ? t("End this trial on this device today?", "Завершить пробный период на этом устройстве сегодня?", "Bu qurilmada sinov muddatini bugun tugatasizmi?")
              : active
                ? t(`Switch plans and keep the trial through ${trialEnds}?`, `Сменить тариф и сохранить пробный период до ${trialEnds}?`, `Tarifni almashtirib, sinovni ${trialEnds} gacha davom ettirasizmi?`)
                : t("Try this plan for 30 days on this device. No payment is required.", "Попробуйте тариф на этом устройстве бесплатно в течение 30 дней.", "Ushbu qurilmada tarifni 30 kun bepul sinab ko‘ring.")}
          </p>
          <div className="pricing-controls">
            <button className="secondary-btn" onClick={() => setChoice(null)}>
              {t("Cancel", "Отмена", "Bekor qilish")}
            </button>
            <button className="primary-btn" onClick={confirm}>
              {canceling ? end : active ? switchPlan : t("Start trial", "Попробовать", "Sinovni boshlash")}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </PageContent>
  );
}
