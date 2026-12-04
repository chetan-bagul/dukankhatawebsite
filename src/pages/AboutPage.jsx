import { useLocale } from "../i18n/locale";
import { BookOpen, Package, BarChart3 } from "lucide-react";
import { Link, useOutletContext } from "react-router-dom";
import { primaryButton, secondaryButton } from "../components/formStyles";
import PublicPageHeader from "../features/landing/PublicPageHeader";

const steps = [
  { title: "Set up your items", description: "Add product names and unit prices so you can reuse them in daily entries and credit sales.", icon: Package },
  { title: "Record the day", description: "Enter what you sold, what came in through cash or UPI, and what went out in expenses.", icon: BookOpen },
  { title: "Review your books", description: "See how much you collected over a date range and check which customer balances are due.", icon: BarChart3 },
];

export default function AboutPage() {
  const { t } = useLocale();
  const { signedIn } = useOutletContext();

  return (
    <>
      <PublicPageHeader title={t("About Us")}>{t("Dukankhata is a daily ledger for shopkeepers who need to track sales, expenses, and customer credit together.")}</PublicPageHeader>
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-11 sm:px-8 sm:py-16 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-12 lg:px-12">
        <section aria-labelledby="about-purpose">
          <h2 id="about-purpose" className="max-w-lg text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">{t("Built for the way shops sell")}</h2>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-slate-700">{t("A sale might be paid in cash, by UPI, or added to a customer’s balance. Dukankhata keeps those details with your shop expenses so you can see what sold, what you collected, and what’s still due.")}</p>
          <p className="mt-3 max-w-xl leading-relaxed text-slate-600">{t("Your account and records are stored in the browser you use for the workspace. You can export filtered records as CSV from Dashboard, Credit Customers, and Expenses.")}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to={signedIn ? "/dashboard" : "/sign-up"} className={`${primaryButton} min-h-11`}>{signedIn ? t("Open dashboard") : t("Create an account")}</Link>
            <Link to="/contact" className={`${secondaryButton} min-h-11`}>{t("Contact Us")}</Link>
          </div>
        </section>
        <section aria-labelledby="about-workflow" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <h2 id="about-workflow" className="text-xl font-semibold tracking-tight sm:text-2xl">{t("How the ledger works")}</h2>
          <ol className="mt-3 divide-y divide-slate-200">
            {steps.map(({ title, description, icon: Icon }) => (
              <li key={title} className="flex gap-3 py-4 last:pb-0 sm:gap-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-100 text-brand-700"><Icon size={19} aria-hidden="true" /></span>
                <div>
                  <h3 className="font-semibold">{t(title)}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">{t(description)}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </>
  );
}
