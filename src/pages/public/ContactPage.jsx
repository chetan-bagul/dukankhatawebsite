// Present the public contact options.

import { Link } from "react-router-dom";
import { Mail, BookOpen, ChevronDown, ArrowRight, LifeBuoy } from "lucide-react";
import { useLocale } from "../../i18n/locale";
import { publicMessages } from "../../i18n/publicMessages";
import { LandingFooter } from "../../components/landing/LandingSections";
const wrap = "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8";
export default function ContactPage() {
  const { language } = useLocale();
  const t = publicMessages[language] ?? publicMessages.en;
  const configuredEmail = import.meta.env.VITE_CONTACT_EMAIL?.trim() ?? "";
  const email = /^[^\s@?;]+@[^\s@?;]+\.[^\s@?;]+$/.test(configuredEmail) ? configuredEmail : "";
  return (
    <div className="bg-white text-slate-900 motion-safe:animate-page-enter">
      <section className="bg-linear-to-b from-brand-50 to-white py-12 text-center sm:py-20">
        <div className={wrap}>
          <span className="mx-auto mb-4 grid size-12 place-items-center rounded-xl bg-brand-100 text-brand-700">
            <LifeBuoy size={24} aria-hidden="true" />
          </span>
          <p className="text-sm font-semibold text-brand-600">{t.contact}</p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight text-brand-950 sm:text-5xl devanagari:tracking-normal">
            {t.contactTitle}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            {t.contactIntro}
          </p>
        </div>
      </section>
      <section className={wrap + " pb-12 sm:pb-16"}>
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.3fr)]">
          <div className="space-y-4">
            <section className="rounded-xl border border-slate-200 bg-white p-5">
              <h2 className="text-xl font-semibold">{t.help}</h2>
              <p className="mt-2 leading-relaxed text-slate-600">{t.helpText}</p>
              <div className="mt-5 rounded-lg border border-brand-100 bg-brand-50 p-4">
                <div className="flex items-center gap-2 font-semibold text-brand-700">
                  <Mail size={20} aria-hidden="true" />
                  {t.email}
                </div>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  {email ? t.emailConfigured : t.emailUnavailable}
                </p>
                {email && (
                  <>
                    <a
                      className="mt-3 block break-all font-semibold text-brand-700 hover:underline"
                      href={"mailto:" + email}
                    >
                      {email}
                    </a>
                    <a
                      className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand-600 px-4 font-semibold text-white"
                      href={"mailto:" + email}
                    >
                      {t.emailAction}
                      <ArrowRight size={16} />
                    </a>
                  </>
                )}
              </div>
            </section>
            <section className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-3">
                <BookOpen size={23} className="text-brand-600" />
                <h2 className="text-xl font-semibold">{t.resources}</h2>
              </div>
              <p className="mt-3 leading-relaxed text-slate-600">{t.resourcesText}</p>
              <Link
                className="mt-4 inline-flex min-h-11 items-center gap-2 font-semibold text-brand-600 hover:underline"
                to="/#dashboard-preview"
              >
                {t.demo}
                <ArrowRight size={17} />
              </Link>
            </section>
          </div>
          <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
            <h2 className="text-xl font-semibold">{t.faq}</h2>
            <div className="mt-4 divide-y divide-slate-200">
              {t.questions.map(([q, a]) => (
                <details key={q} className="group py-4">
                  <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 font-medium focus-visible:outline-2 focus-visible:outline-brand-600 [&::-webkit-details-marker]:hidden">
                    {q}
                    <ChevronDown
                      size={18}
                      className="shrink-0 text-brand-600 group-open:rotate-180 motion-safe:transition-transform"
                    />
                  </summary>
                  <p className="mt-2 leading-relaxed text-slate-600">{a}</p>
                </details>
              ))}
            </div>
          </section>
        </div>
        <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-xl border border-brand-100 bg-brand-50 p-5 sm:flex-row sm:items-center">
          <h2 className="text-lg font-semibold text-brand-950">{t.account}</h2>
          <Link
            to="/sign-in"
            className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-[10px] bg-[#F5B82E] px-5 py-2 font-semibold text-slate-950 hover:bg-[#E5A517]"
          >
            {t.signIn}
          </Link>
        </div>
      </section>
      <LandingFooter />
    </div>
  );
}
