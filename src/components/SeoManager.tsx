import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";

// Мапа маршрут → ключ у seo.* (de.json / en.json)
const ROUTE_KEYS: Record<string, string> = {
  "/": "home",
  "/apartment-166": "apartment166",
  "/apartment-172": "apartment172",
  "/angebote": "angebote",
  "/service": "service",
  "/freizeit": "freizeit",
  "/umgebung": "umgebung",
  "/contact": "contact",
  "/stornobedingungen": "legal",
  "/hausordnung": "legal",
  "/impressum": "legal",
  "/datenschutz": "legal",
  "/cookies": "legal",
};

function setMeta(selector: string, attr: "name" | "property", key: string, value: string) {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", value);
}

// Додайте <SeoManager /> один раз усередині <HashRouter> (поруч із <Routes>)
export default function SeoManager() {
  const { pathname } = useLocation();
  const { t, i18n } = useTranslation();

  useEffect(() => {
    const key = ROUTE_KEYS[pathname] ?? "home";
    const title = t(`seo.${key}.title`);
    const description = t(`seo.${key}.description`);

    document.documentElement.lang = i18n.resolvedLanguage?.startsWith("en") ? "en" : "de";
    document.title = title;
    setMeta('meta[name="description"]', "name", "description", description);
    setMeta('meta[property="og:title"]', "property", "og:title", title);
    setMeta('meta[property="og:description"]', "property", "og:description", description);
    setMeta(
      'meta[property="og:locale"]',
      "property",
      "og:locale",
      i18n.resolvedLanguage?.startsWith("en") ? "en_GB" : "de_AT"
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, i18n.language, t]);

  return null;
}
