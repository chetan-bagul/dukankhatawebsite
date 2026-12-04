import { useLocale } from "../../i18n/locale";
import { Link } from "react-router-dom";
import { signInPath } from "../../lib/workspaceRoutes";
import SiteBrand from "./SiteBrand";

function FooterLinks({ title, links }) {
  const { t } = useLocale();
  return (
    <nav aria-label={t("{title} links", { title: t(title) })}>
      <p className="mb-2 text-sm font-semibold text-white">{t(title)}</p>
      <ul className="space-y-1">
        {links.map(([label, to]) => (
          <li key={to}>
            <Link to={to} className="inline-flex min-h-9 items-center rounded-sm text-sm text-brand-200 hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-200">{t(label)}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default function SiteFooter({ signedIn }) {
  const { t, formatYear } = useLocale();
  const product = [
    ["Dashboard", "/dashboard"],
    ["Add Day Entry", "/day-entry"],
    ["Credit Customers", "/credit-customers"],
    ["Expenses", "/expenses"],
    ["Items List", "/items"],
  ].map(([label, to]) => [label, signedIn ? to : signInPath(to)]);

  return (
    <footer className="bg-brand-950 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
        <div className="grid grid-cols-2 gap-x-5 gap-y-8 py-10 sm:grid-cols-3 lg:grid-cols-[minmax(0,1.45fr)_repeat(3,minmax(0,1fr))] lg:gap-8 lg:py-14">
          <div className="col-span-full lg:col-span-1">
            <SiteBrand />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-brand-200">{t("A daily ledger for shops that sell in cash, accept UPI, and give customers credit.")}</p>
          </div>
          <FooterLinks title={t("Workspace")} links={product} />
          <FooterLinks title={t("Dukankhata")} links={[["About Us", "/about"], ["Contact Us", "/contact"], ["Help & FAQs", "/contact#questions"]]} />
          <FooterLinks title={t("Account")} links={signedIn ? [["Profile", "/profile"]] : [["Sign in", "/sign-in"], ["Create an account", "/sign-up"]]} />
        </div>
        <div className="border-t border-brand-700 py-5 text-sm text-brand-200">
          <small>© {formatYear(new Date().getFullYear())} {t("Dukankhata")}</small>
        </div>
      </div>
    </footer>
  );
}
