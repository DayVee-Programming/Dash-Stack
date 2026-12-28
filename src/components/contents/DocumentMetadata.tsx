import { useEffect } from "react";
import { useLocation } from "react-router";
import { useStoredState } from "@/utils/useStoredState";
import { defaultSettings } from "@/data/settings";
import { usePreferences } from "@/contexts/Preferences";
import { navigation } from "@/data/navigation";

export default function DocumentMetadata() {
  const [settings] = useStoredState("dashstack.settings", defaultSettings);
  const { t } = usePreferences();
  const { pathname } = useLocation();
  const title = navigation[pathname]?.(t);

  useEffect(() => {
    document.title = title ? title + " | " + settings.seoTitle : settings.seoTitle;
    document.querySelector<HTMLMetaElement>('meta[name="description"]')!.content = settings.seoDescription;
    document.querySelector<HTMLMetaElement>('meta[name="keywords"]')!.content = settings.keywords;
  }, [settings.seoDescription, settings.keywords, settings.seoTitle, title]);
  return null;
}
