import { useLocale } from "../i18n/locale";
import { Link, useOutletContext } from "react-router-dom";
import { BarChart3, ClipboardList, Users } from "lucide-react";
import { focusRing, primaryButton } from "../components/formStyles";
import DashboardPreview from "../features/landing/DashboardPreview";
import { signInPath } from "../lib/workspaceRoutes";

const workflows = [
  {
    title: "Close out the day",
    description: "Enter the items you sold and settle the day’s cash, UPI, credit sales, and expenses in one entry.",
    action: "Add Day Entry",
    path: "/day-entry",
    icon: ClipboardList,
  },
  {
    title: "Keep track of credit",
    description: "See what each customer bought, which payments they’ve made, and how much is still due.",
    action: "Credit Customers",
    path: "/credit-customers",
    icon: Users,
  },
  {
    title: "See where money goes",
    description: "Review sales, payment methods, and shop costs by date. Export your report as a CSV when you need it.",
    action: "Dashboard reports",
    path: "/dashboard",
    icon: BarChart3,
  },
];

export default function LandingPage() {
  const { t } = useLocale();
  const { signedIn } = useOutletContext();

  return (
    <>
      <section aria-labelledby="landing-title" className="relative isolate bg-slate-50">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[calc(100%-5rem)] bg-brand-950 bg-[radial-gradient(ellipse_at_90%_0%,var(--color-brand-700),transparent_62%)] sm:h-[calc(100%-7rem)]">
          <div className="h-full bg-[linear-gradient(to_right,#ffffff12_1px,transparent_1px),linear-gradient(to_bottom,#ffffff12_1px,transparent_1px)] bg-size-[3rem_3rem] mask-b-from-10% mask-b-to-75%" />
        </div>
        <div className="mx-auto max-w-7xl px-4 pt-12 sm:px-8 sm:pt-17 lg:px-12 lg:pt-20">
          <div className="mb-8 grid items-end gap-5 text-white md:mb-11 md:grid-cols-[minmax(0,1.35fr)_minmax(0,0.65fr)] md:gap-8 lg:gap-14">
            <h1 id="landing-title" className="text-[clamp(2.45rem,5.65vw,5.05rem)] leading-[1.02] font-semibold tracking-[-0.06em] devanagari:leading-tight devanagari:tracking-normal">
              {t("Know what came in.")}<br className="hidden sm:block" /> <span className="text-brand-200">{t("Know what’s still due.")}</span>
            </h1>
            <div className="md:pb-1">
              <p className="max-w-md text-base leading-relaxed text-brand-100 lg:text-lg">{t("Keep daily sales, shop expenses, and customer credit in one ledger. See where your shop stands before you close for the day.")}</p>
              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
                <Link to={signedIn ? "/dashboard" : "/sign-up"} className="inline-flex min-h-11 items-center rounded-xl bg-brand-200 px-4 text-sm font-semibold text-brand-950 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-brand-200">
                  {signedIn ? t("Open dashboard") : t("Create an account")}
                </Link>
                <a href="#dashboard-preview" className="inline-flex min-h-11 items-center rounded-md px-1 text-sm font-semibold text-white underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-brand-200">{t("Try the preview")}</a>
              </div>
            </div>
          </div>
          <DashboardPreview />
        </div>
      </section>

      <section aria-labelledby="workflow-title" className="mx-auto max-w-7xl px-4 py-13 sm:px-8 sm:py-20 lg:px-12">
        <h2 id="workflow-title" className="max-w-2xl text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">{t("From the counter to your books")}</h2>
        <div className="mt-7 grid overflow-hidden rounded-2xl border border-slate-200 bg-slate-200 sm:mt-9 md:grid-cols-3 md:gap-px">
          {workflows.map(({ title, description, action, path, icon: Icon }) => (
            <article key={path} className="flex min-w-0 flex-col items-start border-b border-slate-200 bg-white p-5 last:border-b-0 sm:p-7 md:border-0">
              <span className="grid size-11 place-items-center rounded-xl bg-brand-100 text-brand-700"><Icon size={22} aria-hidden="true" /></span>
              <h3 className="mt-5 text-xl font-semibold tracking-tight">{t(title)}</h3>
              <p className="mt-2 flex-1 leading-relaxed text-slate-600">{t(description)}</p>
              <Link to={signedIn ? path : signInPath(path)} className={`mt-4 inline-flex min-h-10 items-center rounded-sm text-sm font-semibold text-brand-700 underline decoration-brand-300 underline-offset-4 hover:decoration-brand-700 ${focusRing}`}>{t(action)}</Link>
            </article>
          ))}
        </div>
        <div className="mt-9 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-brand-200 bg-brand-50 px-5 py-6 sm:mt-12 sm:px-8">
          <p className="text-xl font-semibold tracking-tight sm:text-2xl">{t("Ready to set up your shop’s ledger?")}</p>
          <Link to={signedIn ? "/dashboard" : "/sign-up"} className={`${primaryButton} min-h-11 rounded-xl`}>{signedIn ? t("Open dashboard") : t("Create an account")}</Link>
        </div>
      </section>
    </>
  );
}
