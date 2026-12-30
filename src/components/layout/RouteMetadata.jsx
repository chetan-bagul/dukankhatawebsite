import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useLocale } from "../../i18n/locale";
import { policyMessages, policyRoutes } from "../../i18n/policyMessages";

const titles = { "/": "Smart Shop Management", "/about": "About Us", "/contact": "Contact", "/sign-in": "Sign In", "/sign-up": "Create Account", "/dashboard": "Overview", "/day-entry": "Day Entry", "/credit-customers": "Credit Customers", "/items": "Items", "/inventory": "Inventory", "/recipes": "Recipes", "/expenses": "Expenses", "/profile": "Profile" };
export default function RouteMetadata() {
  const { pathname } = useLocation();
  const { language } = useLocale();
  useEffect(() => {
    const path = pathname.replace(/\/$/, "") || "/";
    const policy = policyRoutes.find(([slug]) => "/" + slug === path);
    const text = policyMessages[language] ?? policyMessages.en;
    document.title = "Dukan Khata | " + (policy ? text[policy[1]][0] : titles[path] || "Page not found");
    // Keep staging, accounts, shop pages and policy drafts out of search indexes.
    const publicPage = ["/", "/about", "/contact"].includes(path);
    const indexable = publicPage && import.meta.env.VITE_INDEX_PUBLIC === "true";
    document.querySelector('meta[name="robots"]').content = indexable ? "index,follow" : "noindex,nofollow";
    let canonical = document.querySelector('link[rel="canonical"]');
    if (indexable) {
      if (!canonical) {
        canonical = document.createElement("link");
        canonical.rel = "canonical";
        document.head.appendChild(canonical);
      }
      canonical.href = "https://dukankhata.in" + path;
    } else canonical?.remove();
  }, [pathname, language]);
  return null;
}
