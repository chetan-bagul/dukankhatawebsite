// Explain who Dukankhata serves on the public site.

import { Link } from "react-router-dom";
import {
  ArrowRight,
  Smartphone,
  BookOpen,
  Languages,
  ChartNoAxesColumn,
  Coffee,
  Store,
  Utensils,
} from "lucide-react";
import { useLocale } from "../../i18n/locale";
import { publicMessages } from "../../i18n/publicMessages";
import { LandingFooter } from "../../components/landing/LandingSections";

const valueIcons = [Smartphone, BookOpen, Languages, ChartNoAxesColumn];
const shopIcons = [Coffee, Store, Utensils];
const wrap = "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8";
const heading =
  "text-3xl font-bold tracking-tight text-brand-950 sm:text-4xl devanagari:tracking-normal";
const action =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-[10px] bg-[#F5B82E] px-6 py-3 font-semibold text-slate-950 hover:bg-[#E5A517] focus-visible:outline-2 focus-visible:outline-brand-600";

export default function AboutPage() {
  const { language } = useLocale();
  const t = publicMessages[language] ?? publicMessages.en;
  return (
    <div className="bg-white text-slate-900 motion-safe:animate-page-enter">
      <section className="bg-linear-to-b from-brand-50 to-white py-12 text-center sm:py-20">
        <div className={wrap}>
          <p className="mb-4 text-sm font-semibold text-brand-600">{t.about}</p>
          <h1 className="mx-auto max-w-4xl text-4xl font-bold leading-tight tracking-tight text-brand-950 sm:text-5xl lg:text-6xl devanagari:tracking-normal">
            {t.aboutTitle}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            {t.aboutIntro}
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link className={action} to="/sign-up">
              {t.start}
              <ArrowRight size={18} />
            </Link>
            <Link
              className="inline-flex min-h-12 items-center justify-center rounded-[10px] border border-slate-300 bg-white px-6 font-semibold hover:bg-brand-50"
              to="/#dashboard-preview"
            >
              {t.demo}
            </Link>
          </div>
        </div>
      </section>
      <section className="py-12 sm:py-16">
        <div className={wrap}>
          <h2 className={heading}>{t.purpose}</h2>
          <p className="mt-3 max-w-3xl leading-relaxed text-slate-600">{t.purposeText}</p>
          <div className="mt-7 grid gap-4 sm:grid-cols-2">
            {t.values.map(([title, description], i) => {
              const Icon = valueIcons[i];
              return (
                <article key={title} className="rounded-xl border border-slate-200 bg-white p-5">
                  <span className="grid size-12 place-items-center rounded-lg bg-brand-50 text-brand-600">
                    <Icon size={23} aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-lg font-semibold">{title}</h3>
                  <p className="mt-2 text-slate-600">{description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>
      <section className="border-y border-slate-200 bg-slate-50 py-12 sm:py-16">
        <div className={wrap}>
          <h2 className={heading}>{t.shops}</h2>
          <div className="mt-7 grid gap-4 md:grid-cols-3">
            {t.shopTypes.map(([title, description], i) => {
              const Icon = shopIcons[i];
              return (
                <article key={title} className="rounded-xl border border-slate-200 bg-white p-5">
                  <span className="grid size-11 place-items-center rounded-lg bg-brand-100 text-brand-700">
                    <Icon size={22} aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-lg font-semibold">{title}</h3>
                  <p className="mt-2 text-slate-600">{description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>
      <section className={wrap + " py-12 sm:py-16"}>
        <div className="rounded-2xl bg-slate-900 p-6 text-center text-white sm:p-12">
          <h2 className="text-2xl font-bold sm:text-3xl">{t.cta}</h2>
          <Link className={action + " mt-6"} to="/sign-up">
            {t.start}
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>
      <LandingFooter />
    </div>
  );
}
