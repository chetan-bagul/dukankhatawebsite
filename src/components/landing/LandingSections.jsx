// Group the supporting homepage content so the page controls the section order.

import { financialReportsEnabled } from "../../featureFlags";
import { ArrowUpRight } from "lucide-react";
import { policyMessages, policyRoutes } from "../../i18n/policyMessages";
import { Link, useLocation } from "react-router-dom";
import {
  ArrowRight,
  Receipt,
  Users,
  Package,
  Wallet,
  Coffee,
  BarChart3,
  ChevronDown,
  Store,
} from "lucide-react";
import { useLocale } from "../../i18n/locale";
import { landingMessages } from "../../i18n/landingMessages";

const features = [
  ["daily-sales", Receipt],
  ["customer-credit", Users],
  ["inventory", Package],
  ["expenses", Wallet],
  ["recipes", Coffee],
  ["reports", BarChart3],
];
const sectionClass = "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8";
const titleClass =
  "text-3xl font-bold tracking-tight text-brand-950 sm:text-4xl devanagari:tracking-normal";
const ctaClass =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-[10px] bg-[#F5B82E] px-6 py-3 font-semibold text-slate-950 hover:bg-[#E5A517] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600";

// These examples use fictional figures. They never fetch or write a visitor's shop data.
function ShopExample({ t }) {
  const { hash } = useLocation();
  const selected = features.findIndex(([id]) => hash === "#" + id);
  const index = selected >= 0 && selected < 5 ? selected : 1;
  const [id, Icon] = features[index];
  const examples = [
    [
      t.today,
      [
        [t.cash, "₹1,250"],
        [t.upi, "₹950"],
        [t.credit, "₹250"],
        [t.sales, "₹2,450"],
      ],
    ],
    [
      "Aarav",
      [
        [t.given, "₹1,200"],
        [t.received, "₹750"],
        [t.due, "₹450"],
      ],
    ],
    [
      t.milk,
      [
        [t.added, "12 L"],
        [t.used, "4 L"],
        [t.available, "8 L"],
      ],
    ],
    [
      t.milk,
      [
        [t.added, "12 L"],
        ["1 L", "₹60"],
        [t.expenses, "₹720"],
      ],
    ],
    [
      t.tea,
      [
        [t.batches, "2"],
        [t.servings, "36"],
        [t.totalCups, "72"],
      ],
    ],
  ];
  const [name, rows] = examples[index];
  return (
    <section className="relative bg-slate-50 py-12 sm:py-16">
      {features.slice(0, 5).map(([anchor]) => (
        <span key={anchor} id={anchor} aria-hidden="true" className="absolute top-0 scroll-mt-24" />
      ))}
      <div className={sectionClass + " grid items-center gap-8 md:grid-cols-2 lg:gap-16"}>
        <div>
          <div className="mb-6 flex flex-wrap gap-2">
            {[1, 2].map((i) => (
              <Link
                key={i}
                to={"/#" + features[i][0]}
                aria-current={index === i ? "location" : undefined}
                className="inline-flex min-h-11 items-center rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold hover:border-brand-400 aria-[current=location]:bg-brand-600 aria-[current=location]:text-white"
              >
                {t.features[i][0]}
              </Link>
            ))}
          </div>
          <h2 className={titleClass}>{t.features[index][0]}</h2>
          <p className="mt-4 text-slate-600">{t.features[index][1]}</p>
        </div>
        <article
          key={id}
          aria-live="polite"
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-lg shadow-slate-200/60 motion-safe:animate-page-enter sm:p-6"
        >
          <div className="mb-4 flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 font-semibold">
              <Icon size={19} className="text-brand-600" />
              {name}
            </h3>
            <small className="text-slate-500">{t.sample}</small>
          </div>
          <dl>
            {rows.map(([label, value], i) => (
              <div
                key={label}
                className="flex justify-between gap-3 border-t border-slate-100 py-3 last:pb-0"
              >
                <dt>{label}</dt>
                <dd
                  className={
                    "font-semibold tabular-nums " +
                    (i === rows.length - 1
                      ? index === 1
                        ? "text-amber-700"
                        : index === 3
                          ? "text-red-700"
                          : "text-emerald-700"
                      : "")
                  }
                >
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </article>
      </div>
    </section>
  );
}
export default function LandingSections({ registered = false }) {
  const { language } = useLocale();
  const t = landingMessages[language] ?? landingMessages.en;
  const destination = registered ? "/dashboard" : "/sign-up";
  return (
    <>
      <section id="features" className="scroll-mt-24 bg-white py-12 sm:py-16">
        <div className={sectionClass}>
          <h2 className={titleClass}>{t.featureHeading}</h2>
          <p className="mt-3 text-slate-600">{t.featureIntro}</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {features.slice(0, 4).map(([id, Icon], i) => (
              <Link
                key={id}
                to={"/#" + id}
                className="group rounded-2xl border border-slate-200 p-5 transition hover:border-brand-400 hover:shadow-md focus-visible:outline-brand-600 sm:p-6"
              >
                <div className="flex items-center justify-between">
                  <Icon
                    className={
                      ["text-brand-600", "text-teal-700", "text-amber-600", "text-rose-600"][i]
                    }
                  />
                  <ArrowUpRight size={18} className="text-slate-400 group-hover:text-brand-600" />
                </div>
                <h3 className="mt-5 text-lg font-semibold">{t.features[i][0]}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{t.features[i][1]}</p>
              </Link>
            ))}
          </div>
          <Link
            to="/#recipes"
            className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-brand-700 hover:underline"
          >
            <Coffee size={18} />
            {t.features[4][0]}
            <ArrowRight size={16} />
          </Link>
          {financialReportsEnabled && (
            <article id="reports" className="mt-4 scroll-mt-24">
              <h3 className="font-semibold">{t.features[5][0]}</h3>
              <p>{t.features[5][1]}</p>
            </article>
          )}
        </div>
      </section>
      <ShopExample t={t} />
      <section id="how" className="scroll-mt-24 bg-white py-12 sm:py-16">
        <div className={sectionClass}>
          <h2 className={titleClass}>{t.how}</h2>
          <ol className="mt-9 grid gap-7 md:grid-cols-3">
            {t.steps.map(([heading, description], i) => (
              <li key={heading}>
                <span className="text-sm font-bold text-brand-600">0{i + 1}</span>
                <h3 className="mt-4 text-lg font-semibold">{heading}</h3>
                <p className="mt-2 leading-relaxed text-slate-600">{description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section id="mobile" className="scroll-mt-24 bg-slate-50 py-12 sm:py-16">
        <div className={sectionClass + " grid items-center gap-8 md:grid-cols-2"}>
          <div>
            <h2 className={titleClass}>{t.mobileHeading}</h2>
            <p className="mt-4 max-w-lg text-lg leading-relaxed text-slate-600">{t.mobileIntro}</p>
            <Link to={destination} className={ctaClass + " mt-6"}>
              {registered ? t.dashboard : t.start}
              <ArrowRight size={18} />
            </Link>
          </div>
          <div className="flex justify-center rounded-2xl border border-brand-100 bg-brand-50 p-5 sm:p-8">
            <div
              className="w-full max-w-[285px] overflow-hidden rounded-[28px] border-[7px] border-slate-900 bg-white shadow-xl"
              aria-label={t.dashboard}
            >
              <div className="bg-brand-700 p-5 text-white">
                <div className="flex items-center gap-2 font-semibold">
                  <Store size={20} />
                  Dukankhata
                </div>
                <p className="mt-5 text-xs text-brand-100">{t.today}</p>
                <p className="mt-1 text-3xl font-bold">₹2,450</p>
                <span className="text-xs text-brand-100">{t.sample}</span>
              </div>
              <div className="p-3">
                <a
                  href="#dashboard-preview"
                  className="flex min-h-11 items-center justify-center rounded-lg bg-brand-600 px-2 text-center text-sm font-semibold text-white"
                >
                  {t.demo}
                </a>
                {[
                  [t.cash, "₹1,250"],
                  [t.upi, "₹950"],
                  [t.credit, "₹250"],
                  [t.expenses, "₹450"],
                ].map(([label, amount]) => (
                  <div
                    key={label}
                    className="flex items-center justify-between gap-2 border-b border-slate-100 py-3 text-sm last:border-0"
                  >
                    <span className="text-slate-600">{label}</span>
                    <b>{amount}</b>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
      <section id="faq" className="scroll-mt-24 bg-white py-12 sm:py-16">
        <div className={sectionClass + " grid items-start gap-6 md:grid-cols-2"}>
          <h2 className={titleClass}>{t.faq}</h2>
          <div className="divide-y divide-slate-200 border-b border-slate-200">
            {t.questions.map(([question, answer]) => (
              <details key={question} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-semibold focus-visible:outline-2 focus-visible:outline-brand-600 [&::-webkit-details-marker]:hidden">
                  {question}
                  <ChevronDown
                    size={18}
                    className="shrink-0 text-brand-600 motion-safe:transition-transform group-open:rotate-180"
                  />
                </summary>
                <p className="mt-3 leading-relaxed text-slate-600">{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <section className="bg-brand-800 py-12 text-white">
        <div className={sectionClass + " flex flex-wrap items-center justify-between gap-5"}>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl devanagari:tracking-normal">
            {t.cta}
          </h2>
          <Link to={destination} className={ctaClass}>
            {registered ? t.openDashboard : t.start}
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </>
  );
}

export function LandingFooter() {
  const { language } = useLocale();
  const t = landingMessages[language] ?? landingMessages.en;
  return (
    <footer className="border-t border-slate-200 bg-white py-8">
      <div className={sectionClass}>
        <div className="grid gap-6 sm:grid-cols-[2fr_1fr_1fr]">
          <div>
            <Link to="/" className="inline-flex items-center gap-2.5 font-bold">
              <span className="grid size-10 place-items-center rounded-xl bg-brand-600 text-white">
                <Store size={22} />
              </span>
              <span className="text-xl text-slate-900">
                Dukan<span className="text-brand-500">khata</span>
              </span>
            </Link>
            <p className="mt-3 max-w-sm text-sm text-slate-600">{t.ctaText}</p>
          </div>
          <div className="grid content-start gap-2 text-sm text-slate-600">
            <h3 className="font-semibold text-slate-900">{t.product}</h3>
            <Link to="/#features">{t.featureHeading}</Link>
            <Link to="/#dashboard-preview">{t.demo}</Link>
            <Link to="/#mobile">{t.mobile}</Link>
          </div>
          <div className="grid content-start gap-2 text-sm text-slate-600">
            <h3 className="font-semibold text-slate-900">{t.resources}</h3>
            <Link to="/#faq">{t.faq}</Link>
            <Link to="/about">{t.about}</Link>
            <Link to="/contact">{t.contact}</Link>
            {policyRoutes.map(([path, key]) => <Link key={key} to={"/" + path}>{(policyMessages[language] ?? policyMessages.en)[key][0]}</Link>)}
          </div>
        </div>
        <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5 text-xs text-slate-500">
          <span>© {new Date().getFullYear()} Dukankhata</span>
          <Link to="/#home">{t.back}</Link>
        </div>
      </div>
    </footer>
  );
}
